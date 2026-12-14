"""
database.py - MongoDB connection, collections, indexes and first-run seeding.

Collections in the "lama_store" database:
    products  - the 25 catalogue items (seeded from seed_products.json on first start)
    users     - registered accounts (password stored only as a bcrypt hash)
    orders    - orders placed by logged-in users
"""

import json
import logging
import os
from pathlib import Path

from pymongo import ASCENDING, DESCENDING, MongoClient
from pymongo.errors import PyMongoError

log = logging.getLogger("lama.db")

MONGODB_URI = os.environ.get("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB = os.environ.get("MONGODB_DB", "lama_store")
SEED_FILE = Path(__file__).resolve().parent / "seed_products.json"

client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=3000, tz_aware=True)
db = client[MONGODB_DB]

products = db["products"]
users = db["users"]
orders = db["orders"]


def seed_products(force: bool = False) -> int:
    """Load seed_products.json into the products collection.

    Runs only when the collection is empty, unless force=True (used by seed.py).
    Returns how many products were inserted.
    """
    if not force and products.estimated_document_count() > 0:
        return 0

    items = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    if force:
        products.delete_many({})
    if items:
        products.insert_many(items)
    log.info("Seeded %d products into %s.products", len(items), MONGODB_DB)
    return len(items)


def init_db() -> None:
    """Check the connection, create indexes and seed products. Called once at server start."""
    try:
        client.admin.command("ping")
    except PyMongoError as err:
        raise RuntimeError(
            f"Cannot reach MongoDB at {MONGODB_URI}. Start MongoDB (e.g. 'sudo systemctl start mongod') "
            "or set MONGODB_URI."
        ) from err

    products.create_index([("id", ASCENDING)], unique=True)
    users.create_index([("email", ASCENDING)], unique=True)
    orders.create_index([("userId", ASCENDING), ("createdAt", DESCENDING)])
    orders.create_index([("orderNumber", ASCENDING)], unique=True)

    seed_products()
    log.info("Connected to MongoDB database '%s'", MONGODB_DB)
