/**
 * js/account.js - login.html and register.html (Assignment 4)
 *
 *  register.html: checks the fields with regular expressions, then POST /api/auth/register
 *  login.html:    logged out -> log-in form, POST /api/auth/login
 *                 logged in  -> name, email, Log out, and the user's orders from GET /api/orders
 *
 * After a successful register / log in the token is saved (js/auth.js) and the user goes to the
 * page in ?next= (e.g. checkout.html), or to the account page.
 */
(function (root) {
    "use strict";

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
    const NAME_PATTERN = /^[A-Za-z][A-Za-z .'-]{2,49}$/;
    const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,72}$/; // 8-72 chars, a letter and a number

    // Only allow going back to one of our own pages (never to another site)
    function nextPage(fallback) {
        const next = new URLSearchParams(window.location.search).get("next");
        return next && /^[a-z-]+\.html$/.test(next) ? next : fallback;
    }

    function showFieldError(id, message) {
        const input = document.getElementById(id);
        input.classList.toggle("is-invalid", Boolean(message));
        input.setAttribute("aria-invalid", message ? "true" : "false");
        document.getElementById(`${id}-error`).textContent = message || "";
        return !message;
    }

    function showBoxError(box, message) {
        box.hidden = !message;
        box.textContent = message || "";
        if (message) box.focus();
    }

    function setBusy(button, busy, label) {
        button.disabled = busy;
        button.textContent = busy ? "Please wait…" : label;
    }

    document.addEventListener("DOMContentLoaded", function () {
        const auth = root.LAMA_Auth;
        if (!auth) return;

        // Keep ?next= on the links between the two pages
        const next = new URLSearchParams(window.location.search).get("next");
        ["toRegister", "toLogin"].forEach(id => {
            const link = document.getElementById(id);
            if (link && next) link.setAttribute("href", link.getAttribute("href") + "?next=" + encodeURIComponent(next));
        });

        initRegister(auth);
        initLogin(auth);
    });

    // ---------------------------------------------------------------------
    // register.html
    // ---------------------------------------------------------------------
    function initRegister(auth) {
        const form = document.getElementById("registerForm");
        if (!form) return;

        if (auth.isLoggedIn()) {
            window.location.replace("login.html"); // already logged in: show the account page
            return;
        }

        const errorBox = document.getElementById("registerError");
        const button = form.querySelector('button[type="submit"]');

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            showBoxError(errorBox, "");

            const name = document.getElementById("regName").value.trim();
            const email = document.getElementById("regEmail").value.trim();
            const password = document.getElementById("regPassword").value;
            const confirm = document.getElementById("regConfirm").value;

            const checks = [
                showFieldError("regName", NAME_PATTERN.test(name) ? "" :
                    "Use 3 to 50 letters (spaces, dots, apostrophes and hyphens are allowed)."),
                showFieldError("regEmail", EMAIL_PATTERN.test(email) ? "" : "Enter a valid email, e.g. name@example.com."),
                showFieldError("regPassword", PASSWORD_PATTERN.test(password) ? "" :
                    "Use at least 8 characters with at least one letter and one number."),
                showFieldError("regConfirm", confirm && confirm === password ? "" : "The passwords do not match.")
            ];
            const firstBad = ["regName", "regEmail", "regPassword", "regConfirm"][checks.indexOf(false)];
            if (firstBad) {
                document.getElementById(firstBad).focus();
                return;
            }

            setBusy(button, true, "Create account");
            const result = await auth.api("/api/auth/register", {
                method: "POST",
                body: { name: name, email: email, password: password }
            });
            setBusy(button, false, "Create account");

            if (result.status === 201) {
                auth.save(result.data.token, result.data.user);
                window.location.href = nextPage("login.html");
            } else if (result.status === 409) {
                showFieldError("regEmail", "An account with this email already exists. Try logging in.");
                document.getElementById("regEmail").focus();
            } else {
                showBoxError(errorBox, auth.errorMessage(result, "Sorry, the account could not be created."));
            }
        });
    }

    // ---------------------------------------------------------------------
    // login.html (log in, or the account page when logged in)
    // ---------------------------------------------------------------------
    function initLogin(auth) {
        const form = document.getElementById("loginForm");
        if (!form) return;

        const loginSection = document.getElementById("loginSection");
        const accountSection = document.getElementById("accountSection");
        const errorBox = document.getElementById("loginError");
        const button = form.querySelector('button[type="submit"]');

        function showPage() {
            const user = auth.getUser();
            loginSection.hidden = Boolean(user);
            accountSection.hidden = !user;
            document.getElementById("accountCrumb").textContent = user ? "My account" : "Log in";
            document.title = (user ? "My account" : "Log in") + " – Lama Retail";
            if (user) {
                document.getElementById("accountName").textContent = user.name;
                document.getElementById("accountEmail").textContent = user.email;
                loadOrders(auth);
            }
        }

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            showBoxError(errorBox, "");

            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;
            const emailOk = showFieldError("loginEmail", EMAIL_PATTERN.test(email) ? "" : "Enter a valid email, e.g. name@example.com.");
            const passwordOk = showFieldError("loginPassword", password ? "" : "Please enter your password.");
            if (!emailOk || !passwordOk) {
                document.getElementById(emailOk ? "loginPassword" : "loginEmail").focus();
                return;
            }

            setBusy(button, true, "Log in");
            const result = await auth.api("/api/auth/login", { method: "POST", body: { email: email, password: password } });
            setBusy(button, false, "Log in");

            if (result.ok) {
                auth.save(result.data.token, result.data.user);
                const target = nextPage(null);
                if (target) window.location.href = target;
                else showPage();
            } else {
                showBoxError(errorBox, auth.errorMessage(result, "Sorry, you could not be logged in."));
                document.getElementById("loginPassword").value = "";
            }
        });

        document.getElementById("logoutBtn").addEventListener("click", () => {
            auth.logout();
            showPage();
        });

        showPage();
    }

    async function loadOrders(auth) {
        const status = document.getElementById("ordersStatus");
        const list = document.getElementById("ordersList");
        const money = root.LAMA_DATA.formatPrice;

        list.replaceChildren();
        status.textContent = "Loading your orders…";
        const result = await auth.api("/api/orders", { auth: true });

        if (result.status === 401) {
            window.location.reload(); // token expired: auth.js logged out, show the log-in form
            return;
        }
        if (!result.ok) {
            status.textContent = auth.errorMessage(result, "Your orders could not be loaded.");
            return;
        }

        const orders = result.data;
        status.textContent = orders.length === 0
            ? "You have not placed any orders yet."
            : `${orders.length} order${orders.length === 1 ? "" : "s"}`;

        list.replaceChildren(...orders.map(order => {
            const li = document.createElement("li");
            li.className = "order-card";

            const head = document.createElement("div");
            head.className = "order-card__head";
            const number = document.createElement("strong");
            number.textContent = "#" + order.orderNumber;
            const date = document.createElement("span");
            date.textContent = new Date(order.createdAt).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" });
            const total = document.createElement("strong");
            total.textContent = money(order.total);
            head.append(number, date, total);

            const items = document.createElement("ul");
            items.className = "order-card__items";
            items.append(...order.items.map(item => {
                const row = document.createElement("li");
                row.textContent = `${item.name} (${item.size}) × ${item.quantity} – ${money(item.lineTotal)}`;
                return row;
            }));

            li.append(head, items);
            return li;
        }));
    }

})(window);
