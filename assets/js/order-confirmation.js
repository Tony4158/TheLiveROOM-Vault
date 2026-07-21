"use strict";


const CONFIRMATION_CART_KEY =
    "vaultCart";

const ORDER_HISTORY_KEY =
    "vaultOrders";

const LAST_ORDER_KEY =
    "vaultLastOrder";



document.addEventListener(
    "DOMContentLoaded",
    initializeOrderConfirmation
);



function initializeOrderConfirmation() {

    updateCartBadge();


    const order =
        findRequestedOrder();


    if (!order) {

        showNoOrderPanel();

        return;

    }


    renderOrder(
        order
    );


    const printButton =
        document.getElementById(
            "printReceiptButton"
        );


    if (printButton) {

        printButton.addEventListener(
            "click",
            function () {

                window.print();

            }
        );

    }

}



function findRequestedOrder() {

    const requestedNumber =
        cleanValue(

            new URLSearchParams(
                window.location.search
            ).get("order")

        );


    const history =
        loadOrderHistory();


    if (requestedNumber) {

        const matchingOrder =
            history.find(order =>

                cleanValue(
                    order.orderNumber
                ) === requestedNumber

            );


        if (matchingOrder) {

            return matchingOrder;

        }

    }


    const lastOrder =
        loadLastOrder();


    if (
        lastOrder
        &&
        (
            !requestedNumber

            ||

            cleanValue(
                lastOrder.orderNumber
            ) === requestedNumber
        )
    ) {

        return lastOrder;

    }


    return null;

}



function loadOrderHistory() {

    try {

        const orders =
            JSON.parse(

                localStorage.getItem(
                    ORDER_HISTORY_KEY
                )

            );


        return Array.isArray(orders)
            ? orders
            : [];

    } catch (error) {

        console.error(
            "Unable to read order history:",
            error
        );


        return [];

    }

}



function loadLastOrder() {

    try {

        const order =
            JSON.parse(

                localStorage.getItem(
                    LAST_ORDER_KEY
                )

            );


        return (
            order &&
            typeof order === "object"
        )
            ? order
            : null;

    } catch (error) {

        console.error(
            "Unable to read the last order:",
            error
        );


        return null;

    }

}



function showNoOrderPanel() {

    const noOrderPanel =
        document.getElementById(
            "noOrderPanel"
        );


    const confirmationContent =
        document.getElementById(
            "confirmationContent"
        );


    if (noOrderPanel) {

        noOrderPanel.classList.remove(
            "d-none"
        );

    }


    if (confirmationContent) {

        confirmationContent.classList.add(
            "d-none"
        );

    }

}



function renderOrder(order) {

    const confirmationContent =
        document.getElementById(
            "confirmationContent"
        );


    if (confirmationContent) {

        confirmationContent.classList.remove(
            "d-none"
        );

    }


    const customer =
        order.customer &&
        typeof order.customer === "object"

            ? order.customer
            : {};


    const items =
        Array.isArray(order.items)

            ? order.items
            : [];


    const trackCount =
        getOrderTrackCount(
            order,
            items
        );


    const total =
        getOrderTotal(
            order,
            items
        );


    document.title =
        `${cleanValue(order.orderNumber) || "Order"} | TheLiveROOM Vault`;


    setText(
        "orderStatus",
        cleanValue(order.status)
        || "Pending Payment"
    );


    setText(
        "orderNumber",
        cleanValue(order.orderNumber)
        || "—"
    );


    setText(
        "orderDate",
        formatOrderDate(
            order.createdAt
        )
    );


    setText(

        "customerName",

        cleanValue(customer.fullName)

        ||

        `${cleanValue(customer.firstName)} ${cleanValue(customer.lastName)}`.trim()

        ||

        "—"

    );


    setText(
        "paymentMethod",
        cleanValue(order.paymentMethod)
        || "—"
    );


    setText(
        "receiptTrackCount",
        trackCount.toLocaleString()
    );


    setText(
        "summaryTrackCount",
        trackCount.toLocaleString()
    );


    setText(
        "customerEmail",
        cleanValue(customer.email)
        || "—"
    );


    setText(
        "customerPhone",
        cleanValue(customer.phone)
        || "—"
    );


    setText(
        "receiptTotal",
        formatCurrency(total)
    );


    renderDjName(
        customer.djName
    );


    renderOrderNotes(
        order.notes
    );


    renderReceiptItems(
        items
    );

}



function renderReceiptItems(items) {

    const receiptItems =
        document.getElementById(
            "receiptItems"
        );


    if (!receiptItems) {

        return;

    }


    receiptItems.replaceChildren();


    if (items.length === 0) {

        const row =
            document.createElement(
                "tr"
            );


        const cell =
            document.createElement(
                "td"
            );


        cell.colSpan =
            4;


        cell.className =
            "text-center py-4 text-muted";


        cell.textContent =
            "No tracks were stored with this order.";


        row.appendChild(
            cell
        );


        receiptItems.appendChild(
            row
        );


        return;

    }


    const fragment =
        document.createDocumentFragment();


    items.forEach(item => {

        fragment.appendChild(

            createReceiptRow(
                item
            )

        );

    });


    receiptItems.appendChild(
        fragment
    );

}



function createReceiptRow(item) {

    const row =
        document.createElement(
            "tr"
        );


    const trackCell =
        document.createElement(
            "td"
        );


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
        "text-muted";


    artist.textContent =
        cleanValue(item.artist)
        || "Unknown Artist";


    trackCell.appendChild(
        title
    );


    trackCell.appendChild(
        artist
    );


    row.appendChild(
        trackCell
    );


    const locationCell =
        document.createElement(
            "td"
        );


    locationCell.textContent =

        [

            cleanValue(item.collection),

            cleanValue(item.pack)

        ]

        .filter(Boolean)

        .join(" / ")

        ||

        "—";


    row.appendChild(
        locationCell
    );


    const formatCell =
        document.createElement(
            "td"
        );


    formatCell.textContent =
        getItemFormat(item);


    row.appendChild(
        formatCell
    );


    const priceCell =
        document.createElement(
            "td"
        );


    priceCell.className =
        "text-end fw-semibold";


    priceCell.textContent =
        formatCurrency(

            getItemPrice(item)
            *
            getItemQuantity(item)

        );


    row.appendChild(
        priceCell
    );


    return row;

}



function renderDjName(value) {

    const row =
        document.getElementById(
            "djNameRow"
        );


    const name =
        cleanValue(value);


    if (!row) {

        return;

    }


    if (!name) {

        row.classList.add(
            "d-none"
        );


        return;

    }


    row.classList.remove(
        "d-none"
    );


    setText(
        "customerDjName",
        name
    );

}



function renderOrderNotes(value) {

    const section =
        document.getElementById(
            "orderNotesSection"
        );


    const notes =
        cleanValue(value);


    if (!section) {

        return;

    }


    if (!notes) {

        section.classList.add(
            "d-none"
        );


        return;

    }


    section.classList.remove(
        "d-none"
    );


    setText(
        "orderNotes",
        notes
    );

}



function getOrderTrackCount(
    order,
    items
) {

    const suppliedCount =
        Number(
            order.trackCount
        );


    if (
        Number.isFinite(suppliedCount)
        &&
        suppliedCount >= 0
    ) {

        return suppliedCount;

    }


    return items.reduce(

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



function getOrderTotal(
    order,
    items
) {

    const suppliedTotal =
        Number(
            order.total
        );


    if (
        Number.isFinite(suppliedTotal)
        &&
        suppliedTotal >= 0
    ) {

        return suppliedTotal;

    }


    return items.reduce(

        (
            total,
            item
        ) => {

            return total +

                (
                    getItemPrice(item)
                    *
                    getItemQuantity(item)
                );

        },

        0

    );

}



function getItemPrice(item) {

    const price =
        Number(
            item.price
        );


    if (
        Number.isFinite(price)
        &&
        price > 0
    ) {

        return price;

    }


    return getItemFormat(item) === "FLAC"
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



function getItemFormat(item) {

    const format =

        cleanValue(item.extension)

        ||

        cleanValue(item.format)

        ||

        "MP3";


    return format
        .replace(/^\./, "")
        .toUpperCase();

}



function formatOrderDate(value) {

    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "—";

    }


    return new Intl.DateTimeFormat(

        "en-PH",

        {
            dateStyle: "long",
            timeStyle: "short"
        }

    ).format(date);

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



function updateCartBadge() {

    let cart =
        [];


    try {

        const savedCart =
            JSON.parse(

                localStorage.getItem(
                    CONFIRMATION_CART_KEY
                )

            );


        if (Array.isArray(savedCart)) {

            cart =
                savedCart;

        }

    } catch (error) {

        console.error(
            "Unable to read cart count:",
            error
        );

    }


    const count =
        cart.reduce(

            (
                total,
                item
            ) => {

                return total +
                    getItemQuantity(item);

            },

            0

        );


    document
        .querySelectorAll(
            "[data-cart-count]"
        )
        .forEach(badge => {

            badge.textContent =
                count.toLocaleString();

        });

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