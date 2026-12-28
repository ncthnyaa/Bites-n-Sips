/* =====================================
   BITES N' SIPS
   TRACK YOUR ORDER
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       SETTINGS
    ===================================== */

    const STORAGE_KEY = "bitesNSipsTrackingRecords_v2";

    // Demonstration only: each stage lasts 30 seconds.
    const STAGE_DURATION = 30 * 1000;

    const trackingStages = {

        "dine-in": [
            "Order Received",
            "Preparing",
            "Ready to Be Served",
            "Completed"
        ],

        "takeaway": [
            "Order Received",
            "Preparing",
            "Ready for Collection",
            "Collected"
        ],

        "reservation": [
            "Request Received",
            "Under Review",
            "Confirmed",
            "Completed"
        ]

    };

    const descriptions = {

        "dine-in": [
            "Your dine-in order has been received.",
            "Your food is currently being prepared.",
            "Your food is ready to be served at your table.",
            "Your dine-in order has been completed."
        ],

        "takeaway": [
            "Your takeaway order has been received.",
            "Your food is currently being prepared.",
            "Your takeaway order is ready for collection.",
            "Your takeaway order has been collected."
        ],

        "reservation": [
            "Your reservation request has been received.",
            "Your reservation is currently being reviewed.",
            "Your table reservation has been confirmed.",
            "Your reservation process has been completed."
        ]

    };

    let currentRecord = null;
    let currentType = "dine-in";
    let progressInterval = null;

    /* =====================================
       HTML ELEMENTS
    ===================================== */

    const trackingForm = document.getElementById("trackingForm");
    const trackingType = document.getElementById("trackingType");
    const trackingNumber = document.getElementById("trackingNumber");
    const trackingNumberLabel = document.getElementById("trackingNumberLabel");
    const inputNote = document.getElementById("inputNote");

    const emptyState = document.getElementById("emptyState");
    const receiptContainer = document.getElementById("receiptContainer");

    const receiptTitle = document.getElementById("receiptTitle");
    const receiptSubtitle = document.getElementById("receiptSubtitle");
    const receiptNumberLabel = document.getElementById("receiptNumberLabel");
    const receiptNumber = document.getElementById("receiptNumber");
    const receiptDate = document.getElementById("receiptDate");

    const orderDetails = document.getElementById("orderDetails");
    const bookingDetails = document.getElementById("bookingDetails");

    const serviceTag = document.getElementById("serviceTag");
    const receiptItems = document.getElementById("receiptItems");
    const receiptTotal = document.getElementById("receiptTotal");

    const bookingDate = document.getElementById("bookingDate");
    const bookingTime = document.getElementById("bookingTime");
    const bookingGuests = document.getElementById("bookingGuests");

    const statusDescription = document.getElementById("statusDescription");
    const statusBadge = document.getElementById("statusBadge");
    const progressFill = document.getElementById("progressFill");
    const progressSteps = document.getElementById("progressSteps");

    const timeLabel = document.getElementById("timeLabel");
    const completionLabel = document.getElementById("completionLabel");
    const elapsedTime = document.getElementById("elapsedTime");
    const remainingTime = document.getElementById("remainingTime");

    const popupOverlay = document.getElementById("popupOverlay");
    const popupIcon = document.getElementById("popupIcon");
    const popupTitle = document.getElementById("popupTitle");
    const popupMessage = document.getElementById("popupMessage");
    const popupClose = document.getElementById("popupClose");

    /* =====================================
       FOOTER YEAR
    ===================================== */

    document.getElementById("year").textContent =
        new Date().getFullYear();

    /* =====================================
       DYNAMIC TRACKING TYPE
    ===================================== */

    function updateTrackingInput() {

        currentType = trackingType.value;

        if (currentType === "dine-in") {

            trackingNumberLabel.textContent = "Enter Order Number";
            trackingNumber.placeholder = "Enter Order Number";

            inputNote.textContent =
                "Enter the number assigned to your dine-in order (1–50).";

        } else if (currentType === "takeaway") {

            trackingNumberLabel.textContent = "Enter Order Number";
            trackingNumber.placeholder = "Enter Order Number";

            inputNote.textContent =
                "Enter the number assigned to your takeaway order (1–50).";

        } else {

            trackingNumberLabel.textContent = "Enter Reservation Number";
            trackingNumber.placeholder = "Enter Reservation Number";

            inputNote.textContent =
                "Enter the number assigned to your table reservation (1–50).";

        }

        trackingNumber.value = "";

        currentRecord = null;
        stopProgressTimer();

        receiptContainer.hidden = true;
        emptyState.style.display = "block";
    }

    trackingType.addEventListener("change", updateTrackingInput);

    /* =====================================
       POPUP NOTIFICATION
    ===================================== */

    function showPopup(title, message, icon = "!") {

        popupTitle.textContent = title;
        popupMessage.textContent = message;
        popupIcon.textContent = icon;

        popupOverlay.classList.add("show");
    }

    function closePopup() {

        popupOverlay.classList.remove("show");

    }

    popupClose.addEventListener("click", closePopup);

    popupOverlay.addEventListener("click", function (event) {

        if (event.target === popupOverlay) {
            closePopup();
        }

    });

    /* =====================================
       GET SAVED RECORDS
    ===================================== */

    function getTrackingRecords() {

        try {

            const savedRecords = localStorage.getItem(STORAGE_KEY);

            if (!savedRecords) {

                return {
                    orders: {},
                    bookings: {}
                };

            }

            const records = JSON.parse(savedRecords);

            return {
                orders: records.orders || {},
                bookings: records.bookings || {}
            };

        } catch (error) {

            console.error("Unable to read tracking records:", error);

            return {
                orders: {},
                bookings: {}
            };

        }

    }

    /* =====================================
       FIND THE CORRECT RECORD
    ===================================== */

    function findTrackingRecord(type, number) {

        const records = getTrackingRecords();

        if (type === "reservation") {

            return records.bookings[String(number)] || null;

        }

        const order = records.orders[String(number)];

        if (!order) {
            return null;
        }

        // Match the order's service type.
        const savedServiceType =
            order.serviceType || order.orderType || "";

        // Do not show a record if it belongs to another service.
        if (savedServiceType !== type) {
            return null;
        }

        return order;
    }

    /* =====================================
       FORM SUBMISSION
    ===================================== */

    trackingForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const selectedType = trackingType.value;
        const number = trackingNumber.value.trim();
        const numericNumber = Number(number);

        if (
            number === "" ||
            !Number.isInteger(numericNumber) ||
            numericNumber < 1 ||
            numericNumber > 50
        ) {

            showPopup(
                "Invalid Number",
                "Please enter a valid number between 1 and 50."
            );

            return;
        }

        const record = findTrackingRecord(
            selectedType,
            numericNumber
        );

        if (!record) {

            receiptContainer.hidden = true;
            emptyState.style.display = "block";

            let message;

            if (selectedType === "dine-in") {

                message =
                    "We could not find a dine-in order with this number. Please check your order number and try again.";

            } else if (selectedType === "takeaway") {

                message =
                    "We could not find a takeaway order with this number. Please check your order number and try again.";

            } else {

                message =
                    "We could not find a reservation with this number. Please check your reservation number and try again.";

            }

            showPopup("Number Not Found", message);

            return;
        }

        currentType = selectedType;
        currentRecord = record;

        emptyState.style.display = "none";
        receiptContainer.hidden = false;

        displayReceipt(record, selectedType);

        stopProgressTimer();

        updateStatus();

        progressInterval = setInterval(updateStatus, 1000);

        receiptContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    });

    /* =====================================
       DISPLAY RECEIPT
    ===================================== */

    function displayReceipt(record, type) {

        const isReservation = type === "reservation";

        if (isReservation) {

            receiptTitle.textContent = "Reservation Receipt";

            receiptSubtitle.textContent =
                "Here are your table reservation details.";

            receiptNumberLabel.textContent =
                "RESERVATION NUMBER";

            timeLabel.textContent = "Time Since Reservation";

            completionLabel.textContent = "Reservation Status";

        } else {

            receiptTitle.textContent = "Food Order Receipt";

            receiptNumberLabel.textContent = "ORDER NUMBER";

            timeLabel.textContent = "Time Since Order";

            completionLabel.textContent = "Estimated Completion";

            if (type === "dine-in") {

                receiptSubtitle.textContent =
                    "Here are your dine-in order details.";

            } else {

                receiptSubtitle.textContent =
                    "Here are your takeaway order details.";

            }

        }

        receiptNumber.textContent =
            record.number ?? "—";

        receiptDate.textContent = record.createdAt
            ? formatDate(record.createdAt)
            : "—";

        orderDetails.hidden = isReservation;
        bookingDetails.hidden = !isReservation;

        if (isReservation) {

            displayReservationDetails(record);

        } else {

            serviceTag.textContent =
                type === "dine-in" ? "DINE-IN" : "TAKEAWAY";

            displayOrderItems(record);

        }

    }

    /* =====================================
       FOOD ORDER DETAILS
    ===================================== */

    function displayOrderItems(record) {

        receiptItems.innerHTML = "";

        const items = Array.isArray(record.items)
            ? record.items
            : [];

        if (items.length === 0) {

            const message = document.createElement("p");

            message.textContent = "No item details available.";
            message.className = "receipt-item-name";

            receiptItems.appendChild(message);

            receiptTotal.textContent = formatCurrency(
                record.total ?? record.totalAmount ?? 0
            );

            return;
        }

        let calculatedTotal = 0;

        items.forEach(function (item) {

            const quantity = Number(item.quantity) || 1;
            const price = Number(item.price) || 0;

            const itemTotal = quantity * price;

            calculatedTotal += itemTotal;

            const itemRow = document.createElement("div");
            itemRow.className = "receipt-item";

            const itemNameContainer = document.createElement("div");

            const itemName = document.createElement("span");
            itemName.className = "receipt-item-name";
            itemName.textContent = item.name || "Food Item";

            const itemQuantity = document.createElement("span");
            itemQuantity.className = "receipt-item-quantity";
            itemQuantity.textContent = "Quantity: " + quantity;

            itemNameContainer.appendChild(itemName);
            itemNameContainer.appendChild(itemQuantity);

            const itemPrice = document.createElement("strong");
            itemPrice.className = "receipt-item-price";
            itemPrice.textContent = formatCurrency(itemTotal);

            itemRow.appendChild(itemNameContainer);
            itemRow.appendChild(itemPrice);

            receiptItems.appendChild(itemRow);

        });

        const total = record.total !== undefined
            ? Number(record.total)
            : record.totalAmount !== undefined
                ? Number(record.totalAmount)
                : calculatedTotal;

        receiptTotal.textContent = formatCurrency(total);

    }

    /* =====================================
       RESERVATION DETAILS
    ===================================== */

    function displayReservationDetails(record) {

        bookingDate.textContent =
            record.reservationDate || "—";

        bookingTime.textContent =
            record.reservationTime || "—";

        bookingGuests.textContent =
            record.guests || "—";

    }

    /* =====================================
       GET CURRENT STATUS
    ===================================== */

    function getCurrentStageIndex(record) {

        // Manual status mode for staff-managed updates.
        if (record.autoProgress === false) {

            const manualIndex = Number(record.statusIndex);

            if (Number.isInteger(manualIndex)) {

                return Math.max(0, Math.min(3, manualIndex));

            }

            return 0;
        }

        const createdAt = new Date(record.createdAt).getTime();

        if (!Number.isFinite(createdAt)) {
            return 0;
        }

        const elapsed = Math.max(0, Date.now() - createdAt);

        return Math.min(
            3,
            Math.floor(elapsed / STAGE_DURATION)
        );

    }

    /* =====================================
       UPDATE STATUS
    ===================================== */

    function updateStatus() {

        if (!currentRecord) {
            return;
        }

        const stages = trackingStages[currentType];

        const stageIndex = getCurrentStageIndex(currentRecord);

        statusBadge.textContent = stages[stageIndex];

        statusDescription.textContent =
            descriptions[currentType][stageIndex];

        updateProgressSteps(stages, stageIndex);

        const percentage =
            (stageIndex / (stages.length - 1)) * 100;

        progressFill.style.width = percentage + "%";

        updateTimeInformation(currentRecord, stageIndex);

    }

    /* =====================================
       PROGRESS STEPS
    ===================================== */

    function updateProgressSteps(stages, currentIndex) {

        progressSteps.innerHTML = "";

        stages.forEach(function (stage, index) {

            const step = document.createElement("div");
            step.className = "progress-step";

            if (index < currentIndex) {
                step.classList.add("completed");
            }

            if (index === currentIndex) {
                step.classList.add("current");
            }

            const circle = document.createElement("div");
            circle.className = "step-circle";

            circle.textContent = index < currentIndex
                ? "✓"
                : index + 1;

            const label = document.createElement("span");
            label.className = "step-label";
            label.textContent = stage;

            step.appendChild(circle);
            step.appendChild(label);

            progressSteps.appendChild(step);

        });

    }

    /* =====================================
       ELAPSED TIME AND COMPLETION
    ===================================== */

    function updateTimeInformation(record, stageIndex) {

        const createdAt = new Date(record.createdAt).getTime();

        if (!Number.isFinite(createdAt)) {

            elapsedTime.textContent = "Unavailable";
            remainingTime.textContent = "Unavailable";

            return;
        }

        const elapsed = Math.max(0, Date.now() - createdAt);

        elapsedTime.textContent = formatDuration(elapsed);

        if (record.autoProgress === false) {

            remainingTime.textContent = "Staff update";

            return;
        }

        if (stageIndex >= 3) {

            const completionTime =
                createdAt + (3 * STAGE_DURATION);

            if (currentType === "reservation") {

                remainingTime.textContent = "Completed";

            } else {

                remainingTime.textContent =
                    "Completed at " + formatClock(completionTime);

            }

        } else {

            const completionTime =
                createdAt + (3 * STAGE_DURATION);

            const remaining = Math.max(
                0,
                completionTime - Date.now()
            );

            remainingTime.textContent =
                formatDuration(remaining) + " left";

        }

    }

    /* =====================================
       DATE AND TIME FORMATTING
    ===================================== */

    function formatDate(value) {

        const date = new Date(value);

        if (isNaN(date.getTime())) {
            return String(value);
        }

        return date.toLocaleString("en-MY", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

    }

    function formatClock(value) {

        return new Date(value).toLocaleTimeString("en-MY", {
            hour: "2-digit",
            minute: "2-digit"
        });

    }

    function formatCurrency(value) {

        return "RM " + (Number(value) || 0).toFixed(2);

    }

    function formatDuration(milliseconds) {

        const totalSeconds = Math.floor(milliseconds / 1000);

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours > 0) {

            return hours + "h " + minutes + "m " + seconds + "s";

        }

        if (minutes > 0) {

            return minutes + "m " + seconds + "s";

        }

        return seconds + "s";

    }

    /* =====================================
       STOP TIMER
    ===================================== */

    function stopProgressTimer() {

        if (progressInterval !== null) {

            clearInterval(progressInterval);

            progressInterval = null;

        }

    }

    /* =====================================
       LISTEN FOR RECORD UPDATES
    ===================================== */

    window.addEventListener("storage", function (event) {

        if (event.key !== STORAGE_KEY || !currentRecord) {
            return;
        }

        const number = currentRecord.number;

        const updatedRecord = findTrackingRecord(
            currentType,
            number
        );

        if (updatedRecord) {

            currentRecord = updatedRecord;

            displayReceipt(currentRecord, currentType);
            updateStatus();

        } else {

            stopProgressTimer();

            currentRecord = null;
            receiptContainer.hidden = true;
            emptyState.style.display = "block";

            showPopup(
                "Record Unavailable",
                "This tracking record is no longer available."
            );

        }

    });

    /* =====================================
       INITIAL PAGE SETUP
    ===================================== */

    updateTrackingInput();

});