// Lab 4 - fetch GET /api/products and render the list
// Muhammad Hammad Sarwar - FA24-BCS-068

const API_URL = "/api/products";

const statusEl = document.getElementById("status");
const listEl = document.getElementById("product-list");

const formatPrice = (n) => "Rs. " + n.toLocaleString("en-PK");

function createCard(product) {
    const li = document.createElement("li");
    li.className = "product-card";

    const category = document.createElement("span");
    category.className = "category";
    category.textContent = product.category;

    const name = document.createElement("h2");
    name.textContent = product.name;

    const details = document.createElement("p");
    details.className = "details";
    details.textContent = `${product.color} · ${formatPrice(product.price)}`;

    li.append(category, name, details);
    return li;
}

async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`Server answered ${response.status}`);
        }

        const products = await response.json();
        listEl.replaceChildren(...products.map(createCard));
        statusEl.textContent = `${products.length} products loaded from ${API_URL} (HTTP ${response.status}).`;
    } catch (err) {
        console.error("Could not load products:", err);
        statusEl.textContent = "Could not load products. Is the server running? (uvicorn main:app --port 8000)";
        statusEl.classList.add("error");
    }
}

loadProducts();
