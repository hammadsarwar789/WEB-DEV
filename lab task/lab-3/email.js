// Lab 3 - Drill 3: real-time email validation with a regular expression
// Muhammad Hammad Sarwar - FA24-BCS-068

// One or more characters that are not spaces or "@",
// then "@", then a domain name, then "." and a 2+ letter ending (e.g. .com, .pk).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

const emailInput = document.getElementById("email");
const icon = document.getElementById("status-icon");
const message = document.getElementById("email-message");

function showState(state, text) {
    emailInput.classList.toggle("valid", state === "ok");
    emailInput.classList.toggle("invalid", state === "error");
    message.className = "message" + (state ? " " + state : "");
    message.textContent = text;
    icon.textContent = state === "ok" ? "✓" : state === "error" ? "✗" : "";
    icon.style.color = state === "ok" ? "#16a34a" : "#dc2626";
    emailInput.setAttribute("aria-invalid", state === "error" ? "true" : "false");
}

function checkEmail() {
    const value = emailInput.value.trim();

    if (value === "") {
        showState("", ""); // nothing typed yet: no message
    } else if (EMAIL_PATTERN.test(value)) {
        showState("ok", "✓ Looks good – that is a valid email address.");
    } else {
        showState("error", "✗ Please enter a valid email, like name@example.com.");
    }
}

// Check on every keystroke, so the message changes in real time.
emailInput.addEventListener("input", checkEmail);
