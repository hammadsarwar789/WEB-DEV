// Lab 3 - Drill 1: quantity stepper
// Muhammad Hammad Sarwar - FA24-BCS-068

const MIN_QUANTITY = 1;

const decreaseBtn = document.getElementById("decrease");
const increaseBtn = document.getElementById("increase");
const quantityOutput = document.getElementById("quantity");

let quantity = MIN_QUANTITY;

// Show the current number and disable "−" when we are at the minimum.
function render() {
    quantityOutput.textContent = quantity;
    decreaseBtn.disabled = quantity <= MIN_QUANTITY;
}

increaseBtn.addEventListener("click", () => {
    quantity += 1;
    render();
});

decreaseBtn.addEventListener("click", () => {
    // Math.max keeps the value at 1 even if the button is somehow clicked at 1.
    quantity = Math.max(MIN_QUANTITY, quantity - 1);
    render();
});

render();
