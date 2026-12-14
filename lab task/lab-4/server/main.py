"""
Lab 4 - Your First API Endpoint
Muhammad Hammad Sarwar - FA24-BCS-068

A minimal FastAPI server with exactly one API route:

    GET /api/products  ->  200 OK, a JSON array of 6 hardcoded products

It also serves the fetching page in ../public at http://localhost:8000/ so the page and the API
share one origin (no CORS setup needed).

Run (from this folder):
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000
"""

from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI(title="Lab 4 - Products API")

# Hardcoded data for this lab (Assignment 4 moves products into a real database)
PRODUCTS = [
    {"id": 1, "name": "Tipped Edge Sweater", "price": 9950, "color": "Beige", "category": "Sweaters"},
    {"id": 2, "name": "Daily Bomber", "price": 12950, "color": "Green", "category": "Jackets"},
    {"id": 3, "name": "Como Pleated Pants", "price": 10950, "color": "Brown", "category": "Bottoms"},
    {"id": 4, "name": "Suede Chukka Boots", "price": 11950, "color": "Taupe", "category": "Shoes"},
    {"id": 5, "name": "Brunch Shoulder Bag", "price": 11950, "color": "Black", "category": "Bags"},
    {"id": 6, "name": "Everyday Gilet", "price": 11950, "color": "Black", "category": "Jackets"},
]


@app.get("/api/products", status_code=200)
def list_products():
    """Return every product as JSON with status 200."""
    return PRODUCTS


# Everything else: the HTML page that calls the API (registered last so /api/* wins)
PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"
app.mount("/", StaticFiles(directory=PUBLIC_DIR, html=True), name="public")
