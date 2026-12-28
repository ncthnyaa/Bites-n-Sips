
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

window.addEventListener("load", () => {

    setTimeout(() => {

        if (promoPopup) {
            promoPopup.classList.add("show");
        }

    }, 800);

});


// CLOSE PROMOTION POPUP

if (closePromo) {

    closePromo.addEventListener("click", () => {
        promoPopup.classList.remove("show");
    });

}


// CLICK OUTSIDE PROMOTION POPUP

if (promoPopup) {

    promoPopup.addEventListener("click", (event) => {

        if (event.target === promoPopup) {
            promoPopup.classList.remove("show");
        }

    });

}


// EXPLORE OUR MENU

if (promoOrderBtn) {

    promoOrderBtn.addEventListener("click", () => {

        promoPopup.classList.remove("show");

        const dineTab = document.querySelector(
            '.tab-btn[data-tab="dinein"]'
        );

        if (dineTab) {
            dineTab.click();
        }

        const servicesSection = document.getElementById("services");

        if (servicesSection) {
            servicesSection.scrollIntoView({
                behavior: "smooth"
            });
        }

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

        const targetPanel = document.getElementById(target);

        if (targetPanel) {
            targetPanel.classList.add("active");
        }

    });

});


/* =========================================
   3. SHOPPING CART
========================================= */

let dineCart = [];
let takeCart = [];

let takeawayOrderNumber = 1;
let dineInOrderNumber = 1;
let reservationNumber = 1;


/* FORMAT PRICE */

function formatPrice(price) {
    return "RM " + price.toFixed(2);
}


/* =========================================
   4. SHARED CONFIRMATION MODAL
========================================= */

function showConfirmationModal(details) {

    const modal = document.getElementById("orderModal");

    if (!modal) {
        alert("Confirmation modal could not be found.");
        return;
    }

    // MODAL TEXT ELEMENTS

    const brand = modal.querySelector(".modal-brand");
    const title = modal.querySelector("h2");
    const subtitle = modal.querySelector(".modal-subtitle");

    const numberLabel = modal.querySelector(".order-number-box span");
    const numberDisplay = document.getElementById("displayOrderNumber");
    const numberNote = modal.querySelector(".order-number-box small");

    const detailsHeading = modal.querySelector(".modal-order-details h3");
    const modalItems = document.getElementById("modalOrderItems");

    const totalRow = modal.querySelector(".modal-total");
    const totalDisplay = document.getElementById("modalOrderTotal");

    const waitingLabel = modal.querySelector(".waiting-box span");
    const waitingDisplay = document.getElementById("displayWaitingTime");

    const footer = modal.querySelector(".modal-footer");
    const doneButton = document.getElementById("doneOrderModal");


    // UPDATE MODAL CONTENT

    if (brand) brand.textContent = details.brand;
    if (title) title.textContent = details.title;
    if (subtitle) subtitle.textContent = details.subtitle;

    if (numberLabel) numberLabel.textContent = details.numberLabel;
    if (numberDisplay) numberDisplay.textContent = details.number;

    if (numberNote) numberNote.textContent = details.numberNote;

    if (detailsHeading) {
        detailsHeading.textContent = details.detailsHeading;
    }


    // DISPLAY ITEMS OR RESERVATION INFORMATION

    modalItems.innerHTML = "";

    details.items.forEach(item => {

        const itemRow = document.createElement("div");
        itemRow.className = "modal-item";

        const itemName = document.createElement("span");
        itemName.textContent = item.name;

        const itemValue = document.createElement("strong");
        itemValue.textContent = item.value;

        itemRow.append(itemName, itemValue);

        modalItems.appendChild(itemRow);

    });


    // TOTAL PRICE

    if (totalRow) {
        totalRow.style.display = details.showTotal ? "flex" : "none";
    }

    if (totalDisplay && details.total !== undefined) {
        totalDisplay.textContent = formatPrice(details.total);
    }


    // WAITING TIME / PAYMENT / RESERVATION STATUS

    if (waitingLabel) {
        waitingLabel.textContent = details.waitingLabel;
    }

    if (waitingDisplay) {
        waitingDisplay.textContent = details.waitingText;
    }


    // FOOTER MESSAGE

    if (footer) {
        footer.textContent = details.footer;
    }


    // BUTTON TEXT

    if (doneButton) {
        doneButton.textContent = "CONTINUE";
    }


    // SHOW MODAL

    modal.classList.add("show");

}


/* =========================================
   5. ADD TO CART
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
   6. UPDATE CART DISPLAY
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

    if (!cartContainer || !countElement || !subtotalElement || !totalElement) {
        return;
    }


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

            const info = document.createElement("div");
            info.className = "cart-item-info";

            const itemName = document.createElement("h4");
            itemName.textContent = item.name;

            const itemPrice = document.createElement("p");
            itemPrice.textContent = formatPrice(item.price) + " each";


            // QUANTITY CONTROLS

            const controls = document.createElement("div");
            controls.className = "quantity-controls";


            // DECREASE

            const decrease = document.createElement("button");
            decrease.textContent = "-";
            decrease.type = "button";

            decrease.addEventListener("click", () => {
                changeQuantity(mode, index, -1);
            });


            // QUANTITY

            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;


            // INCREASE

            const increase = document.createElement("button");
            increase.textContent = "+";
            increase.type = "button";

            increase.addEventListener("click", () => {
                changeQuantity(mode, index, 1);
            });


            // REMOVE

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
   7. CHANGE QUANTITY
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
   8. REMOVE ITEM
========================================= */

function removeItem(mode, index) {

    const cart = mode === "dinein" ? dineCart : takeCart;

    cart.splice(index, 1);

    updateCart(mode);

}


/* =========================================
   9. DINE-IN CHECKOUT
========================================= */

const dineCheckout = document.getElementById("dineCheckout");

if (dineCheckout) {

    dineCheckout.addEventListener("click", () => {

        const tableElement = document.getElementById("dineTable");
        const table = tableElement.value;


        // CHECK TABLE

        if (!table) {

            alert("Please select your table before placing your order.");

            tableElement.focus();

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


        // GENERATE ORDER NUMBER

        const orderNumber = "DIN-" +
            String(dineInOrderNumber).padStart(3, "0");

        dineInOrderNumber++;


        // PREPARE ORDER ITEMS

        const orderItems = dineCart.map(item => {

            return {
                name: item.name + " x " + item.quantity,
                value: formatPrice(item.price * item.quantity)
            };

        });


        // ADD TABLE INFORMATION

        orderItems.unshift({
            name: "Table",
            value: table
        });


        // SHOW CONFIRMATION POPUP

        showConfirmationModal({

            brand: "BITES N' SIPS",
            title: "Your Order Is Confirmed!",
            subtitle: "Thank you for dining with us.",

            numberLabel: "DINE-IN ORDER NUMBER",
            number: orderNumber,
            numberNote: "ORDER RECEIVED",

            detailsHeading: "Your Order Details",

            items: orderItems,

            total: total,
            showTotal: true,

            waitingLabel: "PAYMENT INFORMATION",
            waitingText: "Please pay at the counter after your meal.",

            footer: "Enjoy your lovely meal with us! ♡"

        });


        // CLEAR CART

        dineCart = [];

        updateCart("dinein");

        tableElement.value = "";

    });

}


/* =========================================
   10. TAKEAWAY CHECKOUT
   ORDER LIMIT: 50
========================================= */

const takeCheckout = document.getElementById("takeCheckout");

if (takeCheckout) {

    takeCheckout.addEventListener("click", () => {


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

        const orderNumber = String(takeawayOrderNumber).padStart(3, "0");

        takeawayOrderNumber++;


        // CALCULATE WAITING TIME

        const waitingTime = 10 + (totalQuantity * 5);

        const minimumTime = waitingTime;
        const maximumTime = waitingTime + 5;


        // PREPARE ORDER ITEMS

        const orderItems = takeCart.map(item => {

            return {
                name: item.name + " x " + item.quantity,
                value: formatPrice(item.price * item.quantity)
            };

        });


        // SHOW CONFIRMATION POPUP

        showConfirmationModal({

            brand: "BITES N' SIPS",
            title: "Your Order Is Confirmed!",
            subtitle: "Thank you for choosing our takeaway service.",

            numberLabel: "YOUR ORDER NUMBER",
            number: orderNumber,
            numberNote: "TAKEAWAY ORDER",

            detailsHeading: "Your Order Details",

            items: orderItems,

            total: total,
            showTotal: true,

            waitingLabel: "ESTIMATED WAITING TIME",
            waitingText: minimumTime + " - " + maximumTime + " minutes",

            footer: "Your delicious treats will be ready soon! ♡"

        });


        // CLEAR CART

        takeCart = [];

        updateCart("takeaway");

    });

}


/* =========================================
   11. CLOSE ORDER MODAL
========================================= */

function closeOrderModal() {

    const modal = document.getElementById("orderModal");

    if (modal) {
        modal.classList.remove("show");
    }

}


// CLOSE BUTTON

const closeModalButton = document.getElementById("closeOrderModal");

if (closeModalButton) {

    closeModalButton.addEventListener("click", () => {
        closeOrderModal();
    });

}


// CONTINUE BUTTON

const doneOrderButton = document.getElementById("doneOrderModal");

if (doneOrderButton) {

    doneOrderButton.addEventListener("click", () => {
        window.location.href = "index.html";
    });

}


// CLICK OUTSIDE MODAL

const orderModal = document.getElementById("orderModal");

if (orderModal) {

    orderModal.addEventListener("click", (event) => {

        if (event.target === orderModal) {
            closeOrderModal();
        }

    });

}


/* =========================================
   12. TABLE RESERVATION
========================================= */

const reservationDate = document.getElementById("reservationDate");


// PREVENT SELECTING PAST DATES

if (reservationDate) {

    const today = new Date();

    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    reservationDate.min = localToday;

}


// RESERVATION FORM

const reservationForm = document.getElementById("reservationForm");

if (reservationForm) {

    reservationForm.addEventListener("submit", function(event) {

        event.preventDefault();


        // GET CUSTOMER INFORMATION

        const name = document.getElementById("customerName").value.trim();

        const date = reservationDate.value;

        const time = document.getElementById("reservationTime").value;

        const guests = document.getElementById("guests").value;

        const table = document.getElementById("reserveTable").value;

        const phone = document.getElementById("reservationPhone").value.trim();


        // GENERATE RESERVATION NUMBER

        const referenceNumber = "RSV-" +
            String(reservationNumber).padStart(3, "0");

        reservationNumber++;


        // FORMAT DATE

        const formattedDate = new Date(
            date + "T00:00:00"
        ).toLocaleDateString("en-MY", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });


        // PREPARE RESERVATION DETAILS

        const reservationDetails = [

            {
                name: "Customer",
                value: name
            },

            {
                name: "Date",
                value: formattedDate
            },

            {
                name: "Time",
                value: time
            },

            {
                name: "Guests",
                value: guests
            },

            {
                name: "Table",
                value: table
            },

            {
                name: "Phone",
                value: phone
            }

        ];


        // SHOW RESERVATION CONFIRMATION POPUP

        showConfirmationModal({

            brand: "BITES N' SIPS",
            title: "Reservation Received!",
            subtitle: "Thank you for choosing to spend your time with us.",

            numberLabel: "RESERVATION REFERENCE",
            number: referenceNumber,
            numberNote: "RESERVATION REQUEST",

            detailsHeading: "Your Reservation Details",

            items: reservationDetails,

            showTotal: false,

            waitingLabel: "RESERVATION STATUS",
            waitingText: "Your reservation request has been received.",

            footer: "We look forward to welcoming you! ♡"

        });


        // RESET RESERVATION FORM

        this.reset();

    });

}


/* =========================================
   13. FOOTER YEAR
========================================= */

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


/* =========================================
   14. INITIAL CART DISPLAY
========================================= */

updateCart("dinein");

updateCart("takeaway");
