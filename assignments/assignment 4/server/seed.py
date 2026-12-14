"""
seed.py - (re)load the product catalogue into MongoDB from seed_products.json.

The server already seeds an empty database on start, so this is only needed to reset the products:
    python seed.py
Users and orders are not touched.
"""

import database

if __name__ == "__main__":
    database.client.admin.command("ping")
    count = database.seed_products(force=True)
    print(f"Loaded {count} products into '{database.MONGODB_DB}.products'.")
