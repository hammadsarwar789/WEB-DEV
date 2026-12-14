// Lab 3 - Drill 2: live search over a hardcoded list of 10 products
// Muhammad Hammad Sarwar - FA24-BCS-068

const products = [
    "Wireless Headphones",
    "Smart Watch",
    "Leather Wallet",
    "Running Shoes",
    "Bluetooth Speaker",
    "Cotton T-Shirt",
    "Denim Jacket",
    "Sports Water Bottle",
    "Laptop Backpack",
    "Analog Wrist Watch",
];

const searchInput = document.getElementById("search");
const list = document.getElementById("product-list");
const countText = document.getElementById("result-count");
const noResults = document.getElementById("no-results");

// Build one <li>, wrapping the matching part in <mark>.
// textContent / createTextNode are used so typed text is never treated as HTML.
function createItem(name, query) {
    const li = document.createElement("li");
    const start = query ? name.toLowerCase().indexOf(query) : -1;

    if (start === -1) {
        li.textContent = name;
        return li;
    }

    const mark = document.createElement("mark");
    mark.textContent = name.slice(start, start + query.length);
    li.append(
        document.createTextNode(name.slice(0, start)),
        mark,
        document.createTextNode(name.slice(start + query.length))
    );
    return li;
}

function renderList() {
    const query = searchInput.value.trim().toLowerCase();
    const matches = products.filter((name) => name.toLowerCase().includes(query));

    list.replaceChildren(...matches.map((name) => createItem(name, query)));
    noResults.hidden = matches.length > 0;
    countText.textContent = `Showing ${matches.length} of ${products.length} products`;
}

// "input" fires on every keystroke (and when the search box is cleared),
// so the list updates live with no page reload.
searchInput.addEventListener("input", renderList);

renderList();
