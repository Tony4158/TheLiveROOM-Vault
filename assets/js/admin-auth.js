"use strict";

/**
 * TheLiveROOM Vault prototype admin gate.
 *
 * This prevents casual navigation to admin pages while the project is still
 * static. It is NOT production authentication and will be replaced by
 * Supabase Auth in the backend phase.
 */

const ADMIN_SESSION_KEY = "vaultAdminSession";
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "vault2026";
const ADMIN_SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const ALLOWED_ADMIN_PAGES = new Set([
    "admin.html",
    "admin-orders.html"
]);

protectAdminPageImmediately();

document.addEventListener("DOMContentLoaded", initializeAdminAuth);

function initializeAdminAuth() {
    const loginForm = document.getElementById("adminLoginForm");
    const logoutButtons = document.querySelectorAll("[data-admin-logout]");

    if (loginForm) {
        loginForm.addEventListener("submit", loginAdmin);

        loginForm.querySelectorAll("input").forEach(input => {
            input.addEventListener("input", hideLoginError);
        });
    }

    logoutButtons.forEach(button => {
        button.addEventListener("click", logoutAdmin);
    });

    if (
        document.documentElement.dataset.adminProtected === "true" &&
        checkAdminSession()
    ) {
        document.documentElement.classList.remove("admin-auth-pending");
    }
}

function protectAdminPageImmediately() {
    if (document.documentElement.dataset.adminProtected !== "true") {
        return;
    }

    if (checkAdminSession()) {
        document.documentElement.classList.remove("admin-auth-pending");
        return;
    }

    const currentPage = getCurrentPageName();
    const returnPage = ALLOWED_ADMIN_PAGES.has(currentPage)
        ? currentPage
        : "admin-orders.html";

    window.location.replace(
        `admin-login.html?return=${encodeURIComponent(returnPage)}`
    );
}

function loginAdmin(event) {
    event.preventDefault();

    const usernameInput = document.getElementById("adminUsername");
    const passwordInput = document.getElementById("adminPassword");

    const username = String(usernameInput?.value || "").trim();
    const password = String(passwordInput?.value || "");

    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
        showLoginError();
        return;
    }

    const now = Date.now();

    localStorage.setItem(
        ADMIN_SESSION_KEY,
        JSON.stringify({
            loggedIn: true,
            loginTime: new Date(now).toISOString(),
            expiresAt: now + ADMIN_SESSION_DURATION_MS
        })
    );

    window.location.replace(getRequestedAdminPage());
}

function checkAdminSession() {
    try {
        const rawSession = localStorage.getItem(ADMIN_SESSION_KEY);

        if (!rawSession) {
            return false;
        }

        const session = JSON.parse(rawSession);
        const expiresAt = Number(session?.expiresAt || 0);
        const isValid =
            session?.loggedIn === true &&
            Number.isFinite(expiresAt) &&
            expiresAt > Date.now();

        if (!isValid) {
            localStorage.removeItem(ADMIN_SESSION_KEY);
        }

        return isValid;
    } catch (error) {
        console.error("Unable to validate the admin session:", error);
        localStorage.removeItem(ADMIN_SESSION_KEY);
        return false;
    }
}

function logoutAdmin() {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    window.location.replace("admin-login.html");
}

function getRequestedAdminPage() {
    const requestedPage = new URLSearchParams(window.location.search).get("return");

    return ALLOWED_ADMIN_PAGES.has(requestedPage)
        ? requestedPage
        : "admin-orders.html";
}

function getCurrentPageName() {
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    return pathParts.at(-1) || "index.html";
}

function showLoginError() {
    document.getElementById("loginError")?.classList.remove("d-none");
}

function hideLoginError() {
    document.getElementById("loginError")?.classList.add("d-none");
}

window.checkAdminSession = checkAdminSession;
window.logoutAdmin = logoutAdmin;
