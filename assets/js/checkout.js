"use strict";


const CHECKOUT_CART_KEY =
    "vaultCart";

const ORDER_HISTORY_KEY =
    "vaultOrders";

const LAST_ORDER_KEY =
    "vaultLastOrder";


let checkoutCart =
    loadCheckoutCart();

let orderIsSubmitting =
    false;



document.addEventListener(
    "DOMContentLoaded",
    initializeCheckout
);



function initializeCheckout() {

    updateCheckoutBadge();


    if (checkoutCart.length === 0) {

        showEmptyCheckout();

        return;

    }


    renderCheckoutSummary();


    const checkoutForm =
        document.getElementById(
            "checkoutForm"
        );


    if (checkoutForm) {

        checkoutForm.addEventListener(
            "submit",
            submitCheckout
        );

    }

}



function loadCheckoutCart() {

    try {

        const savedCart =
            JSON.parse(

                localStorage.getItem(
                    CHECKOUT_CART_KEY
                )

            );


        return Array.isArray(savedCart)
            ? savedCart
            : [];

    } catch (error) {

        console.error(
            "Unable to read the checkout cart:",
            error
        );


        return [];

    }

}



function showEmptyCheckout() {

    const emptyCheckout =
        document.getElementById(
            "emptyCheckout"
        );


    const checkoutContent =
        document.getElementById(
            "checkoutContent"
        );


    if (emptyCheckout) {

        emptyCheckout.classList.remove(
            "d-none"
        );

    }


    if (checkoutContent) {

        checkoutContent.classList.add(
            "d-none"
        );

    }

}



function renderCheckoutSummary() {

    const checkoutItems =
        document.getElementById(
            "checkoutItems"
        );


    if (!checkoutItems) {

        return;

    }


    checkoutItems.replaceChildren();


    const fragment =
        document.createDocumentFragment();


    let total =
        0;


    checkoutCart.forEach(item => {

        const quantity =
            getItemQuantity(item);

        const price =
            getItemPrice(item);


        total +=
            price * quantity;


        fragment.appendChild(

            createSummaryItem(
                item,
                quantity,
                price
            )

        );

    });


    checkoutItems.appendChild(
        fragment
    );


    setText(
        "checkoutTrackCount",
        getTotalQuantity().toLocaleString()
    );


    setText(
        "checkoutTotal",
        formatCurrency(total)
    );

}



function createSummaryItem(
    item,
    quantity,
    price
) {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "d-flex justify-content-between gap-3 border-bottom border-secondary pb-3 mb-3";


    const details =
        document.createElement(
            "div"
        );


    details.className =
        "flex-grow-1";


    const title =
        document.createElement(
            "div"
        );


    title.className =
        "fw-semibold";


    title.textContent =

        cleanValue(item.title)

        ||

        cleanValue(item.filename)

        ||

        "Untitled";


    const artist =
        document.createElement(
            "small"
        );


    artist.className =
        "text-muted d-block";


    artist.textContent =
        cleanValue(item.artist)
        || "Unknown Artist";


    details.appendChild(
        title
    );


    details.appendChild(
        artist
    );


    if (item.pack) {

        const pack =
            document.createElement(
                "small"
            );


        pack.className =
            "text-muted d-block";


        pack.textContent =
            cleanValue(item.pack);


        details.appendChild(
            pack
        );

    }


    const priceArea =
        document.createElement(
            "div"
        );


    priceArea.className =
        "text-end";


    const itemTotal =
        document.createElement(
            "div"
        );


    itemTotal.className =
        "text-warning fw-semibold";


    itemTotal.textContent =
        formatCurrency(
            price * quantity
        );


    priceArea.appendChild(
        itemTotal
    );


    if (quantity > 1) {

        const quantityText =
            document.createElement(
                "small"
            );


        quantityText.className =
            "text-muted d-block";


        quantityText.textContent =
            `Qty: ${quantity}`;


        priceArea.appendChild(
            quantityText
        );

    }


    wrapper.appendChild(
        details
    );


    wrapper.appendChild(
        priceArea
    );


    return wrapper;

}



function submitCheckout(event) {

    event.preventDefault();


    if (orderIsSubmitting) {

        return;

    }


    const form =
        event.currentTarget;


    hideCheckoutError();


    if (!form.checkValidity()) {

        form.classList.add(
            "was-validated"
        );


        showCheckoutError(
            "Please complete all required fields."
        );


        return;

    }


    if (checkoutCart.length === 0) {

        showCheckoutError(
            "Your cart is empty."
        );


        return;

    }


    orderIsSubmitting =
        true;


    setPlaceOrderState(
        true
    );


    try {

        const order =
            createOrder();


        saveOrder(
            order
        );


        localStorage.removeItem(
            CHECKOUT_CART_KEY
        );


        checkoutCart =
            [];


        updateCheckoutBadge();


        const confirmationUrl =
            new URL(

                "order-confirmation.html",

                window.location.href

            );


        confirmationUrl.searchParams.set(

            "order",

            order.orderNumber

        );


        window.location.assign(
            confirmationUrl.toString()
        );

    } catch (error) {

        console.error(
            "Unable to place order:",
            error
        );


        orderIsSubmitting =
            false;


        setPlaceOrderState(
            false
        );


        showCheckoutError(
            "The order could not be saved. Please try again."
        );

    }

}



function createOrder() {

    const firstName =
        getInputValue(
            "firstName"
        );


    const lastName =
        getInputValue(
            "lastName"
        );


    const total =
        checkoutCart.reduce(

            (
                sum,
                item
            ) => {

                return sum +

                    (
                        getItemPrice(item)
                        *
                        getItemQuantity(item)
                    );

            },

            0

        );


    return {

        orderNumber:
            createOrderNumber(),

        createdAt:
            new Date().toISOString(),

        customer: {

            firstName,

            lastName,

            fullName:
                `${firstName} ${lastName}`.trim(),

            email:
                getInputValue("email"),

            phone:
                getInputValue("phone"),

            djName:
                getInputValue("djName")

        },

        paymentMethod:
            getInputValue(
                "paymentMethod"
            ),

        notes:
            getInputValue(
                "notes"
            ),

        items:
            checkoutCart.map(item => ({
                ...item
            })),

        trackCount:
            getTotalQuantity(),

        total,

        status:
            "Pending Payment"

    };

}



function createOrderNumber() {

    const date =
        new Date();


    const year =
        date
            .getFullYear()
            .toString()
            .slice(-2);


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    const timeCode =
        String(
            date.getTime()
        ).slice(-6);


    const randomCode =
        Math.random()
            .toString(36)
            .slice(2, 6)
            .toUpperCase();


    return `TLR-${year}${month}${day}-${timeCode}${randomCode}`;

}



function saveOrder(order) {

    let orderHistory =
        [];


    try {

        const savedOrders =
            JSON.parse(

                localStorage.getItem(
                    ORDER_HISTORY_KEY
                )

            );


        if (Array.isArray(savedOrders)) {

            orderHistory =
                savedOrders;

        }

    } catch (error) {

        console.error(
            "Unable to read order history:",
            error
        );

    }


    orderHistory.push(
        order
    );


    localStorage.setItem(

        ORDER_HISTORY_KEY,

        JSON.stringify(
            orderHistory
        )

    );


    localStorage.setItem(

        LAST_ORDER_KEY,

        JSON.stringify(
            order
        )

    );

}



function setPlaceOrderState(
    isSubmitting
) {

    const button =
        document.getElementById(
            "placeOrderButton"
        );


    if (!button) {

        return;

    }


    button.disabled =
        isSubmitting;


    button.textContent =
        isSubmitting
            ? "Placing Order..."
            : "Place Order";

}



function getItemPrice(item) {

    const price =
        Number(
            item.price
        );


    if (
        Number.isFinite(price) &&
        price > 0
    ) {

        return price;

    }


    const format =

        cleanValue(item.extension)

        ||

        cleanValue(item.format);


    return format
        .replace(/^\./, "")
        .toLowerCase() === "flac"

            ? 50
            : 30;

}



function getItemQuantity(item) {

    const quantity =
        Number(
            item.qty
        );


    return (
        Number.isFinite(quantity)
        &&
        quantity > 0
    )
        ? quantity
        : 1;

}



function getTotalQuantity() {

    return checkoutCart.reduce(

        (
            total,
            item
        ) => {

            return total +
                getItemQuantity(item);

        },

        0

    );

}



function updateCheckoutBadge() {

    const count =
        getTotalQuantity();


    document
        .querySelectorAll(

            [
                "[data-cart-count]",
                ".cart-count",
                'a[href="cart.html"] .badge'
            ].join(",")

        )
        .forEach(badge => {

            badge.textContent =
                count.toLocaleString();

        });

}



function showCheckoutError(message) {

    const errorBox =
        document.getElementById(
            "checkoutError"
        );


    if (!errorBox) {

        return;

    }


    errorBox.textContent =
        message;


    errorBox.classList.remove(
        "d-none"
    );

}



function hideCheckoutError() {

    const errorBox =
        document.getElementById(
            "checkoutError"
        );


    if (!errorBox) {

        return;

    }


    errorBox.textContent =
        "";


    errorBox.classList.add(
        "d-none"
    );

}



function getInputValue(id) {

    const input =
        document.getElementById(
            id
        );


    return input
        ? cleanValue(input.value)
        : "";

}



function formatCurrency(value) {

    const amount =
        Number(value);


    return new Intl.NumberFormat(

        "en-PH",

        {
            style: "currency",
            currency: "PHP",
            maximumFractionDigits: 0
        }

    ).format(

        Number.isFinite(amount)
            ? amount
            : 0

    );

}



function cleanValue(value) {

    return value == null
        ? ""
        : String(value).trim();

}



function setText(
    id,
    value
) {

    const element =
        document.getElementById(
            id
        );


    if (element) {

        element.textContent =
            value;

    }

}