"""
schemas.py - shapes of the JSON the API accepts (request bodies), checked by Pydantic.

Anything that does not match is rejected with 400 Bad Request (see main.py).
The patterns are the same regular expressions the frontend uses at checkout (Assignment 3).
"""

from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

EMAIL_PATTERN = r"^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$"
NAME_PATTERN = r"^[A-Za-z][A-Za-z .'-]{2,49}$"
PHONE_PATTERN = r"^(?:\+92|0)3\d{2}-?\d{7}$"
# (the frontend regex also requires a letter with a look-ahead; Pydantic's regex engine has no look-ahead,
#  so that part is the address_has_letter check below)
ADDRESS_PATTERN = r"^[A-Za-z0-9\s,.#/-]{10,150}$"
CITY_PATTERN = r"^[A-Za-z][A-Za-z ]{1,39}$"

# Readable messages for the 400 response when a field does not match its pattern
PATTERN_MESSAGES = {
    "name": "Use 3 to 50 letters (spaces, dots, apostrophes and hyphens are allowed)",
    "fullName": "Use 3 to 50 letters (spaces, dots, apostrophes and hyphens are allowed)",
    "email": "Enter a valid email address, e.g. name@example.com",
    "phone": "Enter a Pakistani mobile number, e.g. 0311-1234567 or +923111234567",
    "address": "Enter the full address (10 to 150 characters: house, street, area)",
    "city": "Choose a city",
}

Email = Annotated[str, StringConstraints(strip_whitespace=True, to_lower=True, max_length=254, pattern=EMAIL_PATTERN)]
Name = Annotated[str, StringConstraints(strip_whitespace=True, pattern=NAME_PATTERN)]


class Strict(BaseModel):
    # unknown fields are an error, so typos in a request are noticed
    model_config = ConfigDict(extra="forbid")


class RegisterIn(Strict):
    name: Name
    email: Email
    password: str = Field(min_length=8, max_length=72)  # bcrypt only uses the first 72 bytes

    @field_validator("password")
    @classmethod
    def password_strength(cls, value: str) -> str:
        if not any(c.isalpha() for c in value) or not any(c.isdigit() for c in value):
            raise ValueError("Password must contain at least one letter and one number")
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password is too long")
        return value


class LoginIn(Strict):
    email: Email
    password: str = Field(min_length=1, max_length=200)


class OrderItemIn(Strict):
    productId: str = Field(min_length=1, max_length=60)
    size: str = Field(min_length=1, max_length=20)
    quantity: int = Field(ge=1, le=10)


class ShippingIn(Strict):
    fullName: Name
    email: Email
    phone: Annotated[str, StringConstraints(strip_whitespace=True, pattern=PHONE_PATTERN)]
    address: Annotated[str, StringConstraints(strip_whitespace=True, pattern=ADDRESS_PATTERN)]
    city: Annotated[str, StringConstraints(strip_whitespace=True, pattern=CITY_PATTERN)]

    @field_validator("address")
    @classmethod
    def address_has_letter(cls, value: str) -> str:
        if not any(c.isalpha() for c in value):
            raise ValueError("Address must contain letters, not only numbers")
        return value


class OrderIn(Strict):
    # Only ids, sizes and quantities come from the browser; prices are looked up in the database
    items: list[OrderItemIn] = Field(min_length=1, max_length=50)
    shipping: ShippingIn
