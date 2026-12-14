"""
orders.py - orders, only for logged-in users.

    POST /api/orders   -> 201 the new order   (400 bad cart / unknown product / bad size, 401 not logged in)
    GET  /api/orders   -> 200 the user's own orders, newest first (401 not logged in)

The browser only sends product ids, sizes and quantities. Names and prices are read from the
products collection, so a changed price in the browser cannot change what the order costs.
"""

import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status

import database
from auth import get_current_user
from schemas import OrderIn

router = APIRouter(prefix="/api/orders", tags=["orders"])

FREE_SHIPPING_FROM = 2500
SHIPPING_FEE = 250


def public_order(order: dict) -> dict:
    data = {key: value for key, value in order.items() if key not in ("_id", "userId")}
    data["id"] = str(order["_id"])
    data["createdAt"] = order["createdAt"].isoformat()
    return data


@router.post("", status_code=status.HTTP_201_CREATED)
def create_order(body: OrderIn, user: dict = Depends(get_current_user)):
    ids = list({item.productId for item in body.items})
    found = {p["id"]: p for p in database.products.find({"id": {"$in": ids}}, {"_id": 0})}

    lines = []
    for item in body.items:
        product = found.get(item.productId)
        if product is None:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, detail=f"Unknown product '{item.productId}'")
        if item.size not in product["sizes"]:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                detail=f"Size '{item.size}' is not available for {product['name']}",
            )
        lines.append({
            "productId": product["id"],
            "name": product["name"],
            "color": product["color"],
            "size": item.size,
            "price": product["price"],
            "quantity": item.quantity,
            "lineTotal": product["price"] * item.quantity,
        })

    subtotal = sum(line["lineTotal"] for line in lines)
    shipping = 0 if subtotal >= FREE_SHIPPING_FROM else SHIPPING_FEE

    order = {
        "orderNumber": "LAMA-" + secrets.token_hex(4).upper(),
        "userId": user["_id"],
        "items": lines,
        "subtotal": subtotal,
        "shipping": shipping,
        "total": subtotal + shipping,
        "shippingAddress": body.shipping.model_dump(),
        "status": "placed",
        "createdAt": datetime.now(timezone.utc),
    }
    result = database.orders.insert_one(order)
    order["_id"] = result.inserted_id
    return public_order(order)


@router.get("")
def my_orders(user: dict = Depends(get_current_user)):
    cursor = database.orders.find({"userId": user["_id"]}).sort("createdAt", -1).limit(50)
    return [public_order(order) for order in cursor]
