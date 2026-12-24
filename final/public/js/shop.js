/**
 * js/shop.js - small browser-side helpers for the server-rendered pages:
 *   1. mini cart under the cart icon     4. product page photo thumbnails
 *   2. product row arrows (carousels)    5. quantity stepper [-] [1] [+]
 *   3. card photo dots on touch screens  6. sort <select> submits on change, rows fade in
 * Everything works without JavaScript too (links and forms); this only makes it nicer.
 */
(function () {
    "use strict";

    document.addEventListener("DOMContentLoaded", function () {
        // 1. Mini cart: the cart icon is a link to /cart; with JS it opens the panel instead
        const cartIcon = document.getElementById("cartTriggerBtn");
        const panel = document.getElementById("miniCart");
        if (cartIcon && panel) {
            const close = function () {
                panel.hidden = true;
                cartIcon.setAttribute("aria-expanded", "false");
            };
            cartIcon.addEventListener("click", function (e) {
                e.preventDefault();
                const open = panel.hidden;
                panel.hidden = !open;
                cartIcon.setAttribute("aria-expanded", String(open));
            });
            document.addEventListener("keydown", function (e) {
                if (e.key === "Escape") close();
            });
            document.addEventListener("click", function (e) {
                if (!panel.contains(e.target) && !cartIcon.contains(e.target)) close();
            });
        }

        // 2. Row arrows: scroll one card at a time, disable at the ends
        document.querySelectorAll(".carousel-wrapper").forEach(function (wrap) {
            const track = wrap.querySelector(".carousel-track");
            const prev = wrap.querySelector(".carousel-nav-prev");
            const next = wrap.querySelector(".carousel-nav-next");
            if (!track || !prev || !next) return;

            const step = function () {
                const col = track.firstElementChild;
                return col ? col.getBoundingClientRect().width : track.clientWidth;
            };
            const update = function () {
                const max = track.scrollWidth - track.clientWidth;
                prev.disabled = track.scrollLeft <= 5;
                next.disabled = track.scrollLeft >= max - 5;
            };
            prev.addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: "smooth" }); });
            next.addEventListener("click", function () { track.scrollBy({ left: step(), behavior: "smooth" }); });
            track.addEventListener("scroll", update, { passive: true });
            window.addEventListener("resize", update);
            requestAnimationFrame(update);
        });

        // 3. Card photo dots follow the swipe on touch screens
        document.querySelectorAll(".product-image-box").forEach(function (box) {
            const track = box.querySelector(".product-image-track");
            const dots = box.querySelectorAll(".product-image-dot");
            if (!track || dots.length === 0) return;
            track.addEventListener("scroll", function () {
                const index = Math.round(track.scrollLeft / track.clientWidth);
                dots.forEach(function (dot, i) { dot.classList.toggle("active", i === index); });
            }, { passive: true });
        });

        // 4. Product page: a thumbnail swaps the big photo
        const mainImage = document.getElementById("productMainImage");
        document.querySelectorAll(".gallery-thumb").forEach(function (thumb, i, all) {
            thumb.addEventListener("click", function () {
                if (!mainImage) return;
                mainImage.src = thumb.dataset.src;
                mainImage.alt = thumb.dataset.alt;
                all.forEach(function (t) { t.setAttribute("aria-current", String(t === thumb)); });
            });
        });

        // 5. Quantity stepper: keeps the number between min and max
        document.querySelectorAll("[data-stepper]").forEach(function (group) {
            const input = group.querySelector("input");
            const clamp = function (n) {
                const min = Number(input.min) || 1;
                const max = Number(input.max) || 10;
                return Math.min(Math.max(n, min), max);
            };
            group.querySelectorAll("[data-step]").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    input.value = clamp((parseInt(input.value, 10) || 1) + Number(btn.dataset.step));
                });
            });
            input.addEventListener("change", function () {
                input.value = clamp(parseInt(input.value, 10) || 1);
            });
        });

        // Admin: forms with data-confirm ask before they are sent (Delete)
        document.querySelectorAll("form[data-confirm]").forEach(function (form) {
            form.addEventListener("submit", function (e) {
                if (!window.confirm(form.dataset.confirm)) e.preventDefault();
            });
        });

        // 6a. Sort drop-down on the shop page submits straight away
        document.querySelectorAll("select[data-autosubmit]").forEach(function (select) {
            select.addEventListener("change", function () { select.form.submit(); });
        });

        // 6b. Homepage rows fade in as they scroll into view
        const sections = document.querySelectorAll(".catalog-row-section");
        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(function (entries, obs) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        obs.unobserve(entry.target);
                    }
                });
            }, { rootMargin: "0px 0px -50px 0px", threshold: 0.1 });
            sections.forEach(function (s) { observer.observe(s); });
        } else {
            sections.forEach(function (s) { s.classList.add("is-visible"); });
        }
    });
})();
