"""
products.py - product catalogue routes (data comes from MongoDB).

    GET /api/products        -> 200 list of all products
    GET /api/products/{id}   -> 200 one product, or 404 if there is no product with that id
"""

from fastapi import APIRouter, HTTPException, status

import database

router = APIRouter(prefix="/api/products", tags=["products"])

# Never send MongoDB's internal _id; the product's own "id" (e.g. "prod-new-1") is its public key
PUBLIC_FIELDS = {"_id": 0}


@router.get("")
def list_products():
    return list(database.products.find({}, PUBLIC_FIELDS).sort("_id", 1))


@router.get("/{product_id}")
def get_product(product_id: str):
    product = database.products.find_one({"id": product_id}, PUBLIC_FIELDS)
    if product is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=f"No product with id '{product_id}'")
    return product
