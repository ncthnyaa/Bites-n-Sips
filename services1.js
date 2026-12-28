
/* =========================================
   BITES N' SIPS
   SERVICES JAVASCRIPT
========================================= */


/* =========================================
   1. CAFE PROMOTION POPUP
========================================= */

const promoPopup = document.getElementById("promoPopup");
const closePromo = document.getElementById("closePromo");
const promoOrderBtn = document.getElementById("promoOrderBtn");

// Show promotion popup after 800 milliseconds
window.addEventListener("load", () => {

    setTimeout(() => {

        if (promoPopup) {
            promoPopup.classList.add("show");
        }

    }, 800);

});


// Close promotion popup
if (closePromo) {

    closePromo.addEventListener("click", () => {

        promoPopup.classList.remove("show");

    });

}


// Close popup when clicking outside the box
if (promoPopup) {

    promoPopup.addEventListener("click", (event) => {

        if (event.target === promoPopup) {

            promoPopup.classList.remove("show");

        }

    });

}


// Explore Our Menu button
if (promoOrderBtn) {

    promoOrderBtn.addEventListener("click", () => {

        promoPopup.classList.remove("show");

        // Activate Dine-In tab
        const dineTab = document.querySelector(
            '.tab-btn[data-tab="dinein"]'
        );

        if (dineTab) {
            dineTab.click();
        }

        // Scroll to service section
        document.getElementById("services").scrollIntoView({
            behavior: "smooth"
        });

    });

}


/* =========================================
   2. SERVICE TAB SWITCHING
========================================= */

const tabButtons = document.querySelectorAll(".tab-btn");
const servicePanels = document.querySelectorAll(".service-panel");

tabButtons.forEach(button => {

    button.addEventListener("click", () => {

        const target = button.dataset.tab;

        tabButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        servicePanels.forEach(panel => {
            panel.classList.remove("active");
        });

        button.classList.add("active");

        document.getElementById(target).classList.add("active");

    });

});


/* =========================================
   3. SHOPPING CART
========================================= */

let dineCart = [];
let takeCart = [];

// Takeaway order number (maximum 50)
let takeawayOrderNumber = 1;


/* FORMAT PRICE */

function formatPrice(price) {

    return "RM " + price.toFixed(2);

}


/* =========================================
   4. ADD TO CART
========================================= */

document.querySelectorAll(".add-cart-btn").forEach(button => {

    button.addEventListener("click", () => {

        const name = button.dataset.name;
        const price = Number(button.dataset.price);
        const mode = button.dataset.mode;

        const cart = mode === "dinein" ? dineCart : takeCart;

        const existingItem = cart.find(item => item.name === name);

        if (existingItem) {

            existingItem.quantity++;

        } else {

            cart.push({
                name: name,
                price: price,
                quantity: 1
            });

        }

        updateCart(mode);


        // BUTTON FEEDBACK

        const originalText = button.textContent;

        button.textContent = "✓";
        button.classList.add("added");

        setTimeout(() => {

            button.textContent = originalText;
            button.classList.remove("added");

        }, 700);

    });

});


/* =========================================
   5. UPDATE CART DISPLAY
========================================= */

function updateCart(mode) {

    const cart = mode === "dinein" ? dineCart : takeCart;

    const cartContainer = document.getElementById(
        mode === "dinein" ? "dineCartItems" : "takeCartItems"
    );

    const countElement = document.getElementById(
        mode === "dinein" ? "dineCount" : "takeCount"
    );

    const subtotalElement = document.getElementById(
        mode === "dinein" ? "dineSubtotal" : "takeSubtotal"
    );

    const totalElement = document.getElementById(
        mode === "dinein" ? "dineTotal" : "takeTotal"
    );


    // EMPTY CART

    if (cart.length === 0) {

        cartContainer.innerHTML = `
            <div class="empty-cart">
                <span>♡</span>
                <p>Your cart is waiting.</p>
                <small>Add something delicious!</small>
            </div>
        `;

    } else {

        cartContainer.innerHTML = "";

        cart.forEach((item, index) => {

            const cartItem = document.createElement("div");

            cartItem.className = "cart-item";


            // ITEM INFORMATION

            const info = document.createElement("div");

            info.className = "cart-item-info";

            const itemName = document.createElement("h4");

            itemName.textContent = item.name;

            const itemPrice = document.createElement("p");

            itemPrice.textContent = formatPrice(item.price) + " each";


            // QUANTITY CONTROLS

            const controls = document.createElement("div");

            controls.className = "quantity-controls";


            // DECREASE BUTTON

            const decrease = document.createElement("button");

            decrease.textContent = "-";
            decrease.type = "button";

            decrease.addEventListener("click", () => {

                changeQuantity(mode, index, -1);

            });


            // QUANTITY

            const quantity = document.createElement("span");

            quantity.textContent = item.quantity;


            // INCREASE BUTTON

            const increase = document.createElement("button");

            increase.textContent = "+";
            increase.type = "button";

            increase.addEventListener("click", () => {

                changeQuantity(mode, index, 1);

            });


            // REMOVE BUTTON

            const remove = document.createElement("button");

            remove.textContent = "Remove";
            remove.className = "remove-item";
            remove.type = "button";

            remove.addEventListener("click", () => {

                removeItem(mode, index);

            });


            controls.append(
                decrease,
                quantity,
                increase,
                remove
            );

            info.append(
                itemName,
                itemPrice,
                controls
            );


            // ITEM TOTAL

            const price = document.createElement("strong");

            price.className = "cart-item-price";

            price.textContent = formatPrice(
                item.price * item.quantity
            );


            cartItem.append(info, price);

            cartContainer.appendChild(cartItem);

        });

    }


    // TOTAL QUANTITY

    const totalQuantity = cart.reduce((sum, item) => {

        return sum + item.quantity;

    }, 0);


    // TOTAL PRICE

    const totalPrice = cart.reduce((sum, item) => {

        return sum + (item.price * item.quantity);

    }, 0);


    countElement.textContent = totalQuantity;

    subtotalElement.textContent = formatPrice(totalPrice);

    totalElement.textContent = formatPrice(totalPrice);

}


/* =========================================
   6. CHANGE QUANTITY
========================================= */

function changeQuantity(mode, index, amount) {

    const cart = mode === "dinein" ? dineCart : takeCart;

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {

        cart.splice(index, 1);

    }

    updateCart(mode);

}


/* =========================================
   7. REMOVE ITEM
========================================= */

function removeItem(mode, index) {

    const cart = mode === "dinein" ? dineCart : takeCart;

    cart.splice(index, 1);

    updateCart(mode);

}


/* =========================================
   8. DINE-IN CHECKOUT
========================================= */

document.getElementById("dineCheckout").addEventListener("click", () => {

    const table = document.getElementById("dineTable").value;


    // CHECK TABLE

    if (!table) {

        alert("Please select your table before placing your order.");

        document.getElementById("dineTable").focus();

        return;

    }


    // CHECK EMPTY CART

    if (dineCart.length === 0) {

        alert("Your cart is empty. Please add some items first.");

        return;

    }


    // CALCULATE TOTAL

    const total = dineCart.reduce((sum, item) => {

        return sum + (item.price * item.quantity);

    }, 0);


    // ORDER DETAILS

    const orderDetails = dineCart.map(item => {

        return `${item.name} x ${item.quantity}`;

    }).join("\n");


    // CONFIRM ORDER

    alert(
        "YOUR DINE-IN ORDER\n\n" +
        "Table: " + table + "\n\n" +
        orderDetails + "\n\n" +
        "Total: " + formatPrice(total) + "\n\n" +
        "Your order has been placed!\n" +
        "Please pay at the counter after your meal.\n\n" +
        "Thank you for choosing Bites n' Sips! ♡"
    );


    // CLEAR CART

    dineCart = [];

    updateCart("dinein");

    document.getElementById("dineTable").value = "";

});


/* =========================================
   9. TAKEAWAY CHECKOUT
   ORDER LIMIT: 50
========================================= */

document.getElementById("takeCheckout").addEventListener("click", () => {


    // CHECK EMPTY CART

    if (takeCart.length === 0) {

        alert("Your cart is empty. Please add some items first.");

        return;

    }


    // CHECK MAXIMUM ORDER LIMIT

    if (takeawayOrderNumber > 50) {

        alert(
            "SORRY! ♡\n\n" +
            "We have reached our maximum of 50 takeaway orders for today.\n" +
            "Please try again tomorrow."
        );

        return;

    }


    // CALCULATE TOTAL QUANTITY

    const totalQuantity = takeCart.reduce((sum, item) => {

        return sum + item.quantity;

    }, 0);


    // CALCULATE TOTAL PRICE

    const total = takeCart.reduce((sum, item) => {

        return sum + (item.price * item.quantity);

    }, 0);


    // GENERATE ORDER NUMBER

    const orderNumber = takeawayOrderNumber;

    takeawayOrderNumber++;


    // CALCULATE WAITING TIME

    const waitingTime = 10 + (totalQuantity * 5);

    const minimumTime = waitingTime;

    const maximumTime = waitingTime + 5;


    // DISPLAY ORDER NUMBER

    document.getElementById("displayOrderNumber").textContent =
        String(orderNumber).padStart(3, "0");


    // DISPLAY ORDER ITEMS

    const modalItems = document.getElementById("modalOrderItems");

    modalItems.innerHTML = "";

    takeCart.forEach(item => {

        const itemRow = document.createElement("div");

        itemRow.className = "modal-item";


        const itemName = document.createElement("span");

        itemName.textContent = item.name + " x " + item.quantity;


        const itemPrice = document.createElement("strong");

        itemPrice.textContent = formatPrice(
            item.price * item.quantity
        );


        itemRow.append(itemName, itemPrice);

        modalItems.appendChild(itemRow);

    });


    // DISPLAY TOTAL PRICE

    document.getElementById("modalOrderTotal").textContent =
        formatPrice(total);


    // DISPLAY WAITING TIME

    document.getElementById("displayWaitingTime").textContent =
        minimumTime + " - " + maximumTime + " minutes";


    // SHOW ORDER CONFIRMATION MODAL

    document.getElementById("orderModal").classList.add("show");


    // CLEAR CART

    takeCart = [];

    updateCart("takeaway");

});


/* =========================================
   10. CLOSE ORDER MODAL
========================================= */

function closeOrderModal() {

    document.getElementById("orderModal").classList.remove("show");

}


// CLOSE BUTTON

document.getElementById("closeOrderModal").addEventListener("click", () => {

    window.location.href = "index.html";

});


// CONTINUE EXPLORING BUTTON

document.getElementById("doneOrderModal").addEventListener("click", () => {

    window.location.href = "index.html";

});


// CLICK OUTSIDE MODAL

document.getElementById("orderModal").addEventListener("click", (event) => {

    if (event.target.id === "orderModal") {

        closeOrderModal();

    }

});


/* =========================================
   11. TABLE RESERVATION
========================================= */

const reservationDate = document.getElementById("reservationDate");


// PREVENT SELECTING PAST DATES

const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

reservationDate.min = localToday;


// RESERVATION FORM

document.getElementById("reservationForm").addEventListener("submit", function(event) {

    event.preventDefault();


    const name = document.getElementById("customerName").value;

    const date = reservationDate.value;

    const time = document.getElementById("reservationTime").value;

    const guests = document.getElementById("guests").value;

    const table = document.getElementById("reserveTable").value;

    const phone = document.getElementById("reservationPhone").value;


    // RESERVATION CONFIRMATION

    alert(
        "RESERVATION CONFIRMATION ♡\n\n" +
        "Thank you, " + name + "!\n\n" +
        "Date: " + date + "\n" +
        "Time: " + time + "\n" +
        "Guests: " + guests + "\n" +
        "Table: " + table + "\n" +
        "Phone: " + phone + "\n\n" +
        "Your reservation request has been received!\n" +
        "We look forward to welcoming you."
    );


    this.reset();

});


/* =========================================
   12. FOOTER YEAR
========================================= */

document.getElementById("year").textContent =
    new Date().getFullYear();


/* =========================================
   13. INITIAL CART DISPLAY
========================================= */

updateCart("dinein");

updateCart("takeaway");
