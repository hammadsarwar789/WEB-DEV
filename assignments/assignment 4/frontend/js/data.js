/**
 * js/data.js - Navigation taxonomy, product loading from the REST API, price formatting & shared UI helpers
 */
(function (root) {
    "use strict";

    // 1. Navigation Taxonomy Tree
    const NAV = [
        {
            id: "woman",
            label: "WOMAN",
            href: "#",
            columns: [
                {
                    heading: "WOMAN",
                    items: [
                        { label: "New In", href: "#" },
                        { label: "Fall Winter '26", href: "#" },
                        { label: "Tops & Blouses", href: "#" },
                        { label: "T-Shirts", href: "#" },
                        { label: "Dresses & Skirts", href: "#" },
                        { label: "Sweaters & Cardigans", href: "#" },
                        { label: "Jackets & Coats", href: "#" },
                        { label: "Blazers", href: "#" },
                        { label: "Bottoms", href: "#" },
                        { label: "Jeans", href: "#" },
                        { label: "Bodysuits", href: "#" },
                        { label: "Camisoles & Bandeaus", href: "#" },
                        { label: "Bras", href: "#" },
                        { label: "Briefs", href: "#" }
                    ]
                }
            ]
        },
        {
            id: "man",
            label: "MAN",
            href: "#",
            columns: [
                {
                    heading: "MAN",
                    items: [
                        { label: "New In", href: "#" },
                        { label: "Fall Winter '26", href: "#" },
                        { label: "Shirts", href: "#" },
                        { label: "T-Shirts", href: "#" },
                        { label: "Polo", href: "#" },
                        { label: "Sweaters & Cardigans", href: "#" },
                        { label: "Jackets & Coats", href: "#" },
                        { label: "Hoodies & Sweatshirts", href: "#" },
                        { label: "Blazers", href: "#" },
                        { label: "Tank Tops", href: "#" },
                        { label: "Bottoms", href: "#" },
                        { label: "Shorts", href: "#" },
                        { label: "Boxers", href: "#" }
                    ]
                }
            ]
        },
        {
            id: "shoes",
            label: "SHOES",
            href: "#",
            columns: [
                {
                    heading: "Woman",
                    items: [
                        { label: "New In", href: "#" },
                        { label: "Pumps", href: "#" },
                        { label: "Mules", href: "#" },
                        { label: "Sneakers", href: "#" },
                        { label: "Loafers", href: "#" },
                        { label: "Heels", href: "#" },
                        { label: "Lama Mama", href: "#" },
                        { label: "Sandals", href: "#" },
                        { label: "Slides", href: "#" }
                    ]
                },
                {
                    heading: "Man",
                    items: [
                        { label: "New In", href: "#" },
                        { label: "Boots", href: "#" },
                        { label: "Loafers", href: "#" },
                        { label: "Sneakers", href: "#" },
                        { label: "Lace-Ups", href: "#" },
                        { label: "Slides", href: "#" }
                    ]
                }
            ]
        },
        {
            id: "accessories",
            label: "ACCESSORIES",
            href: "#",
            columns: [
                {
                    heading: "Woman",
                    items: [
                        { label: "New In", href: "#" },
                        { label: "Handbags", href: "#" },
                        { label: "Belts", href: "#" },
                        { label: "Eyewear", href: "#" },
                        { label: "Socks", href: "#" },
                        { label: "Shoes Accessories", href: "#" }
                    ]
                },
                {
                    heading: "Man",
                    items: [
                        { label: "New In", href: "#" },
                        { label: "Belts", href: "#" },
                        { label: "Handbags", href: "#" },
                        { label: "Headwear", href: "#" },
                        { label: "Eyewear", href: "#" },
                        { label: "Socks", href: "#" },
                        { label: "Shoes Accessories", href: "#" }
                    ]
                }
            ]
        },
        {
            id: "fragrance-living",
            label: "FRAGRANCE & LIVING",
            href: "#",
            columns: [
                {
                    heading: "FRAGRANCE & LIVING",
                    items: [
                        { label: "Perfumes", href: "#" },
                        { label: "Candles", href: "#" },
                        { label: "Self-Care", href: "#" }
                    ]
                }
            ]
        },
        {
            id: "banana-road",
            label: "BANANA ROAD",
            href: "#"
        },
        {
            id: "egift-card",
            label: "E-GIFT CARD",
            href: "#"
        },
        {
            id: "clearance",
            label: "CLEARANCE",
            href: "#",
            columns: [
                {
                    heading: "CLEARANCE",
                    items: [
                        { label: "Woman", href: "#" },
                        { label: "Man", href: "#" }
                    ]
                }
            ]
        }
    ];

    // 2. Product data (Assignment 4): loaded from the backend REST API (FastAPI + MongoDB)
    //    instead of the products.json file used in Assignment 3.
    const API_PRODUCTS = "/api/products";
    let productsPromise = null;

    // GET /api/products - every product (loaded once per page, then reused)
    function loadProducts() {
        if (!productsPromise) {
            productsPromise = fetch(API_PRODUCTS)
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`GET ${API_PRODUCTS} failed (HTTP ${response.status})`);
                    }
                    return response.json();
                })
                .then(list => {
                    if (!Array.isArray(list)) throw new Error(`GET ${API_PRODUCTS} did not return a list`);
                    root.LAMA_DATA.PRODUCTS = list;
                    return list;
                })
                .catch(err => {
                    productsPromise = null; // allow a retry on the next call
                    throw err;
                });
        }
        return productsPromise;
    }

    // GET /api/products/:id - one product, or null when the server answers 404
    function loadProduct(id) {
        return fetch(`${API_PRODUCTS}/${encodeURIComponent(id)}`).then(response => {
            if (response.status === 404) return null;
            if (!response.ok) throw new Error(`GET ${API_PRODUCTS}/${id} failed (HTTP ${response.status})`);
            return response.json();
        });
    }

    // Shows a friendly message in place of the product list when the API cannot be reached.
    function showLoadError(container, err) {
        console.error("[LAMA] Product data failed to load:", err);
        if (!container) return;
        const box = document.createElement("div");
        box.className = "alert alert-warning my-4";
        box.setAttribute("role", "alert");
        box.textContent = "Sorry, the products could not be loaded. Please refresh the page. " +
            "(The backend must be running: see server/README.md.)";
        container.replaceChildren(box);
    }

    /**
     * Formats a number to Pakistani Rupee format (e.g. 9950 -> "Rs.9,950.00")
     * @param {number} n 
     * @returns {string}
     */
    function formatPrice(n) {
        if (typeof n !== "number" || Number.isNaN(n)) return "Rs.0.00";
        return "Rs." + n.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    // 3. Shared UI helpers (used by menu.js, quick-add.js and cart.js)

    // Counts open overlays so closing one does not unlock scrolling while another is still open
    let scrollLocks = 0;

    function lockScroll() {
        scrollLocks += 1;
        document.body.classList.add("scroll-locked");
    }

    function unlockScroll() {
        scrollLocks = Math.max(0, scrollLocks - 1);
        if (scrollLocks === 0) document.body.classList.remove("scroll-locked");
    }

    const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

    function getFocusable(container) {
        return Array.from(container.querySelectorAll(FOCUSABLE)).filter(function (el) {
            return el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
        });
    }

    /**
     * Keeps Tab / Shift+Tab cycling inside container. Call from a keydown listener while it is open.
     * @param {KeyboardEvent} e
     * @param {HTMLElement} container
     */
    function trapFocus(e, container) {
        if (e.key !== "Tab") return;
        const items = getFocusable(container);
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];

        if (!container.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }

    // Export to global namespace
    root.LAMA_DATA = {
        NAV: NAV,
        PRODUCTS: [],            // filled by loadProducts()
        loadProducts: loadProducts,
        loadProduct: loadProduct,
        formatPrice: formatPrice
    };

    root.LAMA_UI = {
        lockScroll: lockScroll,
        unlockScroll: unlockScroll,
        trapFocus: trapFocus,
        showLoadError: showLoadError
    };

})(window);
