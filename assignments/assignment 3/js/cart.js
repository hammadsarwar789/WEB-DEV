/**
 * js/cart.js - The shopping cart (Assignment 3)
 *
 *  - Keeps the cart as an in-memory array of items: { id, name, price, color, size, image, quantity }.
 *  - Saves a copy in localStorage so the same cart is there on index.html, product.html, cart.html
 *    and checkout.html.
 *  - Every change goes through one function (commit) that saves, re-renders the header badge and the
 *    cart drawer, and fires a "cart:changed" event that cart.html and checkout.html listen to.
 *  - Totals use reduce, removing uses filter, rendering uses map (Lecture 12).
 *
 * Other scripts use it through window.LAMA_Cart, or by firing a "cart:add" event.
 */
(function (root) {
    "use strict";

    const STORAGE_KEY = "lama_cart";
    const ITEM_FALLBACK_IMAGE = "https://placehold.co/150x200?text=Item";
    const MAX_QTY_PER_ITEM = 10;

    let cartItems = [];

    // ---------------------------------------------------------------------
    // 1. Data: load / save
    // ---------------------------------------------------------------------

    // A stored item is usable only if the fields the UI does maths with are valid
    function isValidItem(item) {
        return item !== null && typeof item === "object" &&
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.price === "number" && Number.isFinite(item.price) && item.price >= 0 &&
            Number.isInteger(item.quantity) && item.quantity > 0;
    }

    function loadCart() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            cartItems = Array.isArray(parsed) ? parsed.filter(isValidItem) : [];
        } catch (err) {
            console.warn("[LAMA Cart] Stored cart was unreadable, starting with an empty cart:", err);
            cartItems = [];
        }
    }

    function saveCart() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
        } catch (err) {
            // storage blocked in this browser: the cart still works in memory for this page
            console.warn("[LAMA Cart] Could not save the cart:", err);
        }
    }

    // Every change ends here: save, redraw, and tell any page that is listening
    function commit() {
        saveCart();
        renderCartUI();
        window.dispatchEvent(new CustomEvent("cart:changed", { detail: { items: getItems() } }));
    }

    const sameLine = (id, size) => item => item.id === id && item.size === size;
    const clampQty = n => Math.min(MAX_QTY_PER_ITEM, Math.max(1, n));

    // ---------------------------------------------------------------------
    // 2. Cart operations
    // ---------------------------------------------------------------------

    // Add an item (or add to its quantity if the same product + size is already in the cart)
    function addToCart(newItem) {
        const qty = Number.isInteger(newItem.quantity) && newItem.quantity > 0 ? newItem.quantity : 1;
        const existing = cartItems.find(sameLine(newItem.id, newItem.size));

        if (existing) {
            existing.quantity = clampQty(existing.quantity + qty);
        } else {
            cartItems.push({
                id: newItem.id,
                name: newItem.name,
                price: newItem.price,
                color: newItem.color,
                size: newItem.size,
                image: newItem.image,
                quantity: clampQty(qty)
            });
        }
        commit();
    }

    // Set an exact quantity (from the cart page's number box). 0 or less removes the line.
    function setQuantity(id, size, quantity) {
        if (!Number.isFinite(quantity)) return;
        if (quantity <= 0) {
            removeFromCart(id, size);
            return;
        }
        cartItems = cartItems.map(item =>
            sameLine(id, size)(item) ? { ...item, quantity: clampQty(Math.round(quantity)) } : item
        );
        commit();
    }

    // Change the quantity by +1 / -1 (the stepper buttons)
    function updateQuantity(id, size, delta) {
        const item = cartItems.find(sameLine(id, size));
        if (item) setQuantity(id, size, item.quantity + delta);
    }

    function removeFromCart(id, size) {
        cartItems = cartItems.filter(item => !sameLine(id, size)(item));
        commit();
    }

    function clearCart() {
        cartItems = [];
        commit();
    }

    // ---------------------------------------------------------------------
    // 3. Computed values (reduce)
    // ---------------------------------------------------------------------

    const getItems = () => cartItems.map(item => ({ ...item, lineTotal: item.price * item.quantity }));
    const getSubtotal = () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const getTotalCount = () => cartItems.reduce((count, item) => count + item.quantity, 0);

    // Order totals shown on cart.html and checkout.html (free shipping from Rs. 2,500, like the reference site)
    const FREE_SHIPPING_FROM = 2500;
    const SHIPPING_FEE = 250;

    function getSummary() {
        const subtotal = getSubtotal();
        const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
        return { count: getTotalCount(), subtotal: subtotal, shipping: shipping, total: subtotal + shipping };
    }

    // ---------------------------------------------------------------------
    // 4. Header badge + cart drawer
    // ---------------------------------------------------------------------

    let cartDrawer, cartBackdrop, cartCloseBtn, cartItemsContainer, emptyStateEl;
    let subtotalEl, checkoutBtn, baadmayContainer, baadmayAmountEl, baadmayToggleBtn, baadmayDetailsPanel;
    let headerCartBadge, cartTriggerBtn;
    let lastFocused = null;

    function formatPrice(n) {
        return root.LAMA_DATA && root.LAMA_DATA.formatPrice ? root.LAMA_DATA.formatPrice(n) : "Rs." + n;
    }

    function makeButton(className, text, label, onClick) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = className;
        btn.textContent = text;
        btn.setAttribute("aria-label", label);
        btn.addEventListener("click", onClick);
        return btn;
    }

    // One <li> for the drawer
    function createDrawerItem(item) {
        const li = document.createElement("li");
        li.className = "cart-item";

        const img = document.createElement("img");
        img.className = "cart-item-img";
        img.src = item.image || ITEM_FALLBACK_IMAGE;
        img.alt = item.name;
        img.width = 75;
        img.height = 95;
        img.onerror = function () {
            this.onerror = null;
            this.src = ITEM_FALLBACK_IMAGE;
        };

        const details = document.createElement("div");
        details.className = "cart-item-details";

        const title = document.createElement("div");
        title.className = "cart-item-title";
        title.textContent = item.name;

        const variant = document.createElement("div");
        variant.className = "cart-item-variant";
        variant.textContent = `${item.color || "Standard"} / ${item.size}`;

        const price = document.createElement("div");
        price.className = "cart-item-price";
        price.textContent = formatPrice(item.price);

        const stepper = document.createElement("div");
        stepper.className = "cart-stepper";
        const qty = document.createElement("span");
        qty.className = "stepper-qty";
        qty.textContent = item.quantity;
        stepper.append(
            makeButton("stepper-btn", "-", `Decrease quantity of ${item.name}`, () => updateQuantity(item.id, item.size, -1)),
            qty,
            makeButton("stepper-btn", "+", `Increase quantity of ${item.name}`, () => updateQuantity(item.id, item.size, 1))
        );

        const bottomRow = document.createElement("div");
        bottomRow.className = "cart-item-bottom-row";
        bottomRow.append(
            stepper,
            makeButton("cart-remove-btn", "Remove", `Remove ${item.name} (${item.size}) from cart`,
                () => removeFromCart(item.id, item.size))
        );

        details.append(title, variant, price, bottomRow);
        li.append(img, details);
        return li;
    }

    function renderCartUI() {
        const totalCount = getTotalCount();
        const subtotal = getSubtotal();

        // Header badge (DOM manipulation: the number next to the cart icon)
        if (headerCartBadge) {
            headerCartBadge.textContent = totalCount;
            headerCartBadge.setAttribute("data-count", totalCount);
        }
        if (cartTriggerBtn) {
            cartTriggerBtn.setAttribute("aria-label", `View cart, ${totalCount} item${totalCount === 1 ? "" : "s"}`);
        }

        // Drawer (not every page has one)
        if (!cartItemsContainer || !emptyStateEl) return;

        const isEmpty = cartItems.length === 0;
        emptyStateEl.hidden = !isEmpty;
        if (checkoutBtn) checkoutBtn.disabled = isEmpty;
        if (baadmayContainer) baadmayContainer.hidden = isEmpty;

        cartItemsContainer.replaceChildren(...cartItems.map(createDrawerItem));

        if (subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
        if (baadmayAmountEl) baadmayAmountEl.textContent = formatPrice(subtotal / 3);
    }

    function isCartOpen() {
        return Boolean(cartDrawer && cartDrawer.classList.contains("open"));
    }

    function openCart() {
        if (!cartDrawer || !cartBackdrop) {
            // pages without a drawer (cart.html, checkout.html): the icon goes to the cart page
            window.location.href = "cart.html";
            return;
        }
        if (!isCartOpen()) {
            lastFocused = document.activeElement && document.activeElement !== document.body
                ? document.activeElement
                : cartTriggerBtn;
            cartDrawer.classList.add("open");
            cartBackdrop.classList.add("active");
            root.LAMA_UI.lockScroll();
        }
        if (cartCloseBtn) cartCloseBtn.focus();
    }

    function closeCart() {
        if (!isCartOpen()) return;
        cartDrawer.classList.remove("open");
        cartBackdrop.classList.remove("active");
        root.LAMA_UI.unlockScroll();
        if (lastFocused && document.contains(lastFocused)) lastFocused.focus();
        lastFocused = null;
    }

    // Load straight away, so cart.html / checkout.html can read the items in their own DOMContentLoaded
    loadCart();

    document.addEventListener("DOMContentLoaded", function () {
        cartDrawer = document.getElementById("cartDrawer");
        cartBackdrop = document.getElementById("cartDrawerBackdrop");
        cartCloseBtn = document.getElementById("cartDrawerClose");
        cartItemsContainer = document.getElementById("cartItemsList");
        emptyStateEl = document.getElementById("cartEmptyState");
        subtotalEl = document.getElementById("cartSubtotalAmount");
        checkoutBtn = document.getElementById("cartCheckoutBtn");

        baadmayContainer = document.getElementById("baadmayBlock");
        baadmayAmountEl = document.getElementById("baadmayInstallmentAmount");
        baadmayToggleBtn = document.getElementById("baadmayToggleBtn");
        baadmayDetailsPanel = document.getElementById("baadmayDetailsPanel");

        headerCartBadge = document.getElementById("headerCartBadge");
        cartTriggerBtn = document.getElementById("cartTriggerBtn");
        const continueShoppingBtn = document.getElementById("cartContinueShopping");

        if (cartTriggerBtn) cartTriggerBtn.addEventListener("click", openCart);
        if (cartCloseBtn) cartCloseBtn.addEventListener("click", closeCart);
        if (cartBackdrop) cartBackdrop.addEventListener("click", closeCart);
        if (continueShoppingBtn) continueShoppingBtn.addEventListener("click", closeCart);
        if (cartDrawer) cartDrawer.addEventListener("keydown", (e) => root.LAMA_UI.trapFocus(e, cartDrawer));

        // Drawer "Check Out" goes to the checkout page
        if (checkoutBtn) {
            checkoutBtn.addEventListener("click", () => {
                window.location.href = "checkout.html";
            });
        }

        if (baadmayToggleBtn && baadmayDetailsPanel) {
            baadmayToggleBtn.addEventListener("click", () => {
                const isOpen = baadmayDetailsPanel.classList.toggle("open");
                baadmayToggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
            });
        }

        // "Add to Cart" anywhere on the site fires this event (quick-add panel, product page)
        window.addEventListener("cart:add", (e) => {
            if (e.detail) {
                addToCart(e.detail);
                openCart();
            }
        });

        window.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && isCartOpen()) closeCart();
        });

        // Another tab changed the cart: pick up the new copy
        window.addEventListener("storage", (e) => {
            if (e.key === STORAGE_KEY) {
                loadCart();
                renderCartUI();
                window.dispatchEvent(new CustomEvent("cart:changed", { detail: { items: getItems() } }));
            }
        });

        renderCartUI();
    });

    root.LAMA_Cart = {
        getItems: getItems,
        getSubtotal: getSubtotal,
        getTotalCount: getTotalCount,
        getSummary: getSummary,
        addToCart: addToCart,
        setQuantity: setQuantity,
        updateQuantity: updateQuantity,
        removeFromCart: removeFromCart,
        clearCart: clearCart,
        formatPrice: formatPrice,
        MAX_QTY_PER_ITEM: MAX_QTY_PER_ITEM
    };

})(window);
