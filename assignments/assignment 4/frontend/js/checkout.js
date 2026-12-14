/**
 * js/checkout.js - checkout.html (Assignment 3, connected to the backend in Assignment 4)
 *
 * Assignment 4: placing an order needs a logged-in user. The order is sent to POST /api/orders with
 * the login token; the server looks up the prices, saves the order in MongoDB and returns it (201).
 *
 * Client-side validation with regular expressions (Lecture 14):
 *  - every field is checked when the user leaves it, then again on each keystroke once it has been checked;
 *  - on "Place order" every field is checked; if any is wrong the order is blocked, a summary of the
 *    errors is shown and the first wrong field gets the focus.
 * The order summary on the right is built from the cart with map() and the totals come from reduce().
 */
(function (root) {
    "use strict";

    // Each field: the regular expression it must match and the message shown when it does not
    const RULES = {
        fullName: {
            label: "Full name",
            // starts with a letter; then 2-49 letters, spaces, dots, apostrophes or hyphens
            pattern: /^[A-Za-z][A-Za-z .'-]{2,49}$/,
            empty: "Please enter your full name.",
            message: "Use 3 to 50 letters (spaces, dots, apostrophes and hyphens are allowed)."
        },
        email: {
            label: "Email",
            // something@something.ending, no spaces, ending of at least 2 letters
            pattern: /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/,
            empty: "Please enter your email address.",
            message: "Enter a valid email address, e.g. name@example.com."
        },
        phone: {
            label: "Phone",
            // Pakistani mobile: 03XX-XXXXXXX, 03XXXXXXXXX or +923XXXXXXXXX
            pattern: /^(?:\+92|0)3\d{2}-?\d{7}$/,
            empty: "Please enter your phone number.",
            message: "Enter a Pakistani mobile number, e.g. 0311-1234567 or +923111234567."
        },
        address: {
            label: "Address",
            // 10-150 characters, must contain a letter; letters, digits, spaces and , . # / - only
            pattern: /^(?=.*[A-Za-z])[A-Za-z0-9\s,.#/-]{10,150}$/,
            empty: "Please enter your delivery address.",
            message: "Enter your full address (at least 10 characters: house, street, area)."
        },
        city: {
            label: "City",
            pattern: /^[A-Za-z][A-Za-z ]+$/,
            empty: "Please choose your city.",
            message: "Please choose your city."
        }
    };

    document.addEventListener("DOMContentLoaded", function () {
        const cart = root.LAMA_Cart;
        const form = document.getElementById("checkoutForm");
        if (!cart || !form) return; // not on checkout.html

        const money = cart.formatPrice;
        const content = document.getElementById("checkoutContent");
        const empty = document.getElementById("checkoutEmpty");
        const confirmed = document.getElementById("orderConfirmed");
        const errorSummary = document.getElementById("formErrorSummary");
        const loginBox = document.getElementById("checkoutLogin");
        const submitBtn = form.querySelector('button[type="submit"]');
        const auth = root.LAMA_Auth;
        const fieldIds = Object.keys(RULES);
        let orderPlaced = false;

        function setText(id, text) {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        }

        // ---------- Validation ----------

        // Checks one field, shows the result on it, and returns true when it is valid
        function validateField(id) {
            const input = document.getElementById(id);
            const rule = RULES[id];
            const value = input.value.trim();
            const ok = rule.pattern.test(value);
            const message = ok ? "" : (value === "" ? rule.empty : rule.message);

            input.classList.toggle("is-invalid", !ok);
            input.classList.toggle("is-valid", ok);
            input.setAttribute("aria-invalid", ok ? "false" : "true");
            document.getElementById(`${id}-error`).textContent = message;
            return ok;
        }

        fieldIds.forEach(id => {
            const input = document.getElementById(id);
            // first check when the user leaves the field...
            input.addEventListener("blur", () => {
                if (input.value.trim() !== "" || input.classList.contains("is-invalid")) validateField(id);
            });
            // ...after that, re-check on every change so the message disappears as soon as it is fixed
            input.addEventListener("input", () => {
                if (input.classList.contains("is-invalid") || input.classList.contains("is-valid")) {
                    validateField(id);
                }
            });
        });

        form.addEventListener("submit", (e) => {
            e.preventDefault(); // never let the browser submit; JavaScript decides

            if (cart.getItems().length === 0) {
                render();
                return;
            }

            const invalid = fieldIds.filter(id => !validateField(id));

            if (invalid.length > 0) {
                // Block the order and say what is wrong
                errorSummary.hidden = false;
                errorSummary.replaceChildren(
                    document.createTextNode(
                        `Please fix ${invalid.length} field${invalid.length === 1 ? "" : "s"} before placing your order: `
                    ),
                    document.createTextNode(invalid.map(id => RULES[id].label).join(", ") + ".")
                );
                document.getElementById(invalid[0]).focus();
                return;
            }

            errorSummary.hidden = true;
            placeOrder();
        });

        // ---------- Order ----------

        function showFormError(message) {
            errorSummary.hidden = false;
            errorSummary.textContent = message;
            errorSummary.focus();
        }

        async function placeOrder() {
            const value = id => document.getElementById(id).value.trim();
            const body = {
                // only ids, sizes and quantities: the server looks up names and prices itself
                items: cart.getItems().map(item => ({ productId: item.id, size: item.size, quantity: item.quantity })),
                shipping: {
                    fullName: value("fullName"),
                    email: value("email"),
                    phone: value("phone"),
                    address: value("address"),
                    city: value("city")
                }
            };

            submitBtn.disabled = true;
            submitBtn.textContent = "Placing order…";
            const result = await auth.api("/api/orders", { method: "POST", body: body, auth: true });
            submitBtn.disabled = false;
            submitBtn.textContent = "Place order";

            if (result.status === 201) {
                const order = result.data;
                setText("confirmName", order.shippingAddress.fullName);
                setText("confirmNumber", "#" + order.orderNumber);
                setText("confirmTotal", money(order.total));
                setText("confirmAddress", `${order.shippingAddress.address}, ${order.shippingAddress.city}`);
                setText("confirmEmail", order.shippingAddress.email);

                orderPlaced = true;
                cart.clearCart(); // fires cart:changed -> render() shows the confirmation
                confirmed.focus();
            } else if (result.status === 401) {
                render(); // auth.js cleared the expired login: show the "please log in" box
                showFormError(auth.errorMessage(result, "Please log in again to place your order."));
            } else {
                showFormError(auth.errorMessage(result, "Sorry, the order could not be placed. Please try again."));
            }
        }

        // ---------- Page state + order summary ----------

        function createSummaryItem(item) {
            const li = document.createElement("li");
            li.className = "checkout-item";
            const name = document.createElement("span");
            name.textContent = `${item.name} (${item.size}) × ${item.quantity}`;
            const total = document.createElement("span");
            total.textContent = money(item.lineTotal);
            li.append(name, total);
            return li;
        }

        function render() {
            const items = cart.getItems();
            const summary = cart.getSummary();

            const loggedIn = auth.isLoggedIn();

            confirmed.hidden = !orderPlaced;
            content.hidden = orderPlaced || items.length === 0;
            empty.hidden = orderPlaced || items.length > 0;

            // Only a logged-in user can order: otherwise show the log-in box instead of the form
            loginBox.hidden = loggedIn;
            form.hidden = !loggedIn;

            // Fill in the name and email of the logged-in user (only into empty fields)
            const user = auth.getUser();
            if (user) {
                const fullName = document.getElementById("fullName");
                const email = document.getElementById("email");
                if (!fullName.value) fullName.value = user.name;
                if (!email.value) email.value = user.email;
            }

            document.getElementById("checkoutItems").replaceChildren(...items.map(createSummaryItem));
            setText("summarySubtotal", money(summary.subtotal));
            setText("summaryShipping", summary.shipping === 0 ? "Free" : money(summary.shipping));
            setText("summaryTotal", money(summary.total));
        }

        window.addEventListener("cart:changed", render);
        render();
    });

})(window);
