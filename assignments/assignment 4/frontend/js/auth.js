/**
 * js/auth.js - Login state and API calls (Assignment 4)
 *
 *  - After register / login the server returns { token, user }. They are kept in localStorage,
 *    so the user stays logged in across pages until they log out or the token expires.
 *  - api() is a small wrapper around fetch() for the JSON API. With { auth: true } it sends
 *    "Authorization: Bearer <token>"; a 401 answer means the token is no longer valid, so the
 *    saved login is cleared.
 *  - The account icon in the header links to login.html and says who is logged in.
 */
(function (root) {
    "use strict";

    const STORAGE_KEY = "lama_auth";

    function read() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
            return saved && typeof saved.token === "string" && saved.user ? saved : null;
        } catch (err) {
            return null;
        }
    }

    function save(token, user) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: token, user: user }));
        updateHeader();
    }

    function logout() {
        localStorage.removeItem(STORAGE_KEY);
        updateHeader();
    }

    const getToken = () => (read() || {}).token || null;
    const getUser = () => (read() || {}).user || null;
    const isLoggedIn = () => getToken() !== null;

    /**
     * Calls the API and returns { ok, status, data }. Never throws for HTTP errors;
     * a network failure (server not running) comes back as status 0.
     */
    async function api(path, options) {
        const opts = options || {};
        const headers = { Accept: "application/json" };
        if (opts.body !== undefined) headers["Content-Type"] = "application/json";
        if (opts.auth && getToken()) headers.Authorization = "Bearer " + getToken();

        let response;
        try {
            response = await fetch(path, {
                method: opts.method || "GET",
                headers: headers,
                body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
            });
        } catch (err) {
            return { ok: false, status: 0, data: { detail: "Cannot reach the server. Is it running?" } };
        }

        let data = null;
        try {
            data = await response.json();
        } catch (err) {
            data = null;
        }

        if (response.status === 401 && opts.auth) logout(); // expired or invalid token
        return { ok: response.ok, status: response.status, data: data };
    }

    // The detail message the API sends with an error, or a fallback
    function errorMessage(result, fallback) {
        return (result.data && typeof result.data.detail === "string" && result.data.detail) || fallback;
    }

    function updateHeader() {
        const link = document.querySelector(".header-auth-link");
        if (!link) return;
        const user = getUser();
        link.href = "login.html";
        link.setAttribute("aria-label", user ? `My account (logged in as ${user.name})` : "Log in or create an account");
        link.title = user ? `Logged in as ${user.name}` : "Log in";
        link.classList.toggle("is-logged-in", Boolean(user));
    }

    document.addEventListener("DOMContentLoaded", updateHeader);

    // Logged in or out in another tab
    window.addEventListener("storage", (e) => {
        if (e.key === STORAGE_KEY) updateHeader();
    });

    root.LAMA_Auth = {
        api: api,
        errorMessage: errorMessage,
        save: save,
        logout: logout,
        getToken: getToken,
        getUser: getUser,
        isLoggedIn: isLoggedIn
    };

})(window);
