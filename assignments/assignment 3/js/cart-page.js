/**
 * js/cart-page.js - cart.html (Assignment 3)
 *
 * Lists everything in the cart, lets the user change a quantity (- / + or by typing) or remove an
 * item, and shows a running total. The list is rebuilt with map() every time the cart changes;
 * the totals come from reduce() in js/cart.js and removing uses filter().
 */
(function (root) {
    "use strict";

    const FALLBACK_IMAGE = "https://placehold.co/150x200?text=Item";

    document.addEventListener("DOMContentLoaded", function () {
        const cart = root.LAMA_Cart;
        const list = document.getElementById("cartPageItems");
        if (!cart || !list) return; // not on cart.html

        const content = document.getElementById("cartPageContent");
        const empty = document.getElementById("cartPageEmpty");
        const countText = document.getElementById("cartPageCount");
        const clearBtn = document.getElementById("cartClearBtn");
        const money = cart.formatPrice;

        function setText(id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        }

        function el(tag, className, text) {
            const node = document.createElement(tag);
            if (className) node.className = className;
            if (text !== undefined) node.textContent = text;
            return node;
        }

        // One cart line: photo | name + colour/size | price | quantity | line total | remove
        function createLine(item) {
            const key = `${item.id}|${item.size}`;
            const li = el("li", "cart-line");
            li.dataset.key = key;

            const img = el("img", "cart-line__img");
            img.src = item.image || FALLBACK_IMAGE;
            img.alt = "";
            img.width = 90;
            img.height = 120;
            img.onerror = function () {
                this.onerror = null;
                this.src = FALLBACK_IMAGE;
            };

            const info = el("div", "cart-line__info");
            const name = el("a", "cart-line__name", item.name);
            name.href = `product.html?id=${encodeURIComponent(item.id)}`;
            info.append(name, el("div", "cart-line__variant", `${item.color || "Standard"} / ${item.size}`));

            const price = el("div", "cart-line__price");
            price.append(el("span", "cart-line__label", "Price "), document.createTextNode(money(item.price)));

            // Quantity: [-] [number] [+], 1 to 10
            const qty = el("div", "input-group input-group-sm cart-line__qty");
            const minus = el("button", "btn btn-outline-dark", "−");
            minus.type = "button";
            minus.dataset.action = "minus";
            minus.setAttribute("aria-label", `Decrease quantity of ${item.name}, size ${item.size}`);
            minus.addEventListener("click", () => cart.updateQuantity(item.id, item.size, -1));

            const input = el("input", "form-control text-center");
            input.type = "number";
            input.min = "1";
            input.max = String(cart.MAX_QTY_PER_ITEM);
            input.value = item.quantity;
            input.inputMode = "numeric";
            input.dataset.action = "input";
            input.setAttribute("aria-label", `Quantity of ${item.name}, size ${item.size}`);
            input.addEventListener("change", () => {
                const n = parseInt(input.value, 10);
                // empty or not a number: put the old value back instead of removing the item
                if (Number.isNaN(n)) input.value = item.quantity;
                else cart.setQuantity(item.id, item.size, n);
            });

            const plus = el("button", "btn btn-outline-dark", "+");
            plus.type = "button";
            plus.dataset.action = "plus";
            plus.disabled = item.quantity >= cart.MAX_QTY_PER_ITEM;
            plus.setAttribute("aria-label", `Increase quantity of ${item.name}, size ${item.size}`);
            plus.addEventListener("click", () => cart.updateQuantity(item.id, item.size, 1));

            qty.append(minus, input, plus);

            const total = el("div", "cart-line__total");
            total.append(el("span", "cart-line__label", "Total "), document.createTextNode(money(item.lineTotal)));

            const remove = el("button", "cart-line__remove", "×");
            remove.type = "button";
            remove.dataset.action = "remove";
            remove.setAttribute("aria-label", `Remove ${item.name}, size ${item.size}, from cart`);
            remove.addEventListener("click", () => cart.removeFromCart(item.id, item.size));

            li.append(img, info, price, qty, total, remove);
            return li;
        }

        function render() {
            // Remember which control had focus so it can be focused again after the list is rebuilt
            const active = document.activeElement;
            const activeLine = active && active.closest ? active.closest(".cart-line") : null;
            const focusKey = activeLine ? activeLine.dataset.key : null;
            const focusAction = active && active.dataset ? active.dataset.action : null;

            const items = cart.getItems();
            const summary = cart.getSummary();

            content.hidden = items.length === 0;
            empty.hidden = items.length > 0;
            countText.textContent = items.length === 0
                ? ""
                : `${summary.count} item${summary.count === 1 ? "" : "s"} in your cart`;

            list.replaceChildren(...items.map(createLine));

            setText("summaryCount", summary.count);
            setText("summarySubtotal", money(summary.subtotal));
            setText("summaryShipping", summary.shipping === 0 ? "Free" : money(summary.shipping));
            setText("summaryTotal", money(summary.total));

            if (focusKey) {
                const line = Array.from(list.children).find(li => li.dataset.key === focusKey);
                const target = line && line.querySelector(`[data-action="${focusAction}"]:not(:disabled)`);
                if (target) target.focus();
                else if (line) line.querySelector("input").focus();
                else clearBtn.focus(); // the line was removed
            }
        }

        clearBtn.addEventListener("click", () => {
            if (window.confirm("Remove every item from your cart?")) cart.clearCart();
        });

        window.addEventListener("cart:changed", render);
        render();
    });

})(window);
