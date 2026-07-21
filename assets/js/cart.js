"use strict";


const CART_STORAGE_KEY = "vaultCart";

let cart = loadCart();



function loadCart() {

    try {

        const savedCart =
            JSON.parse(
                localStorage.getItem(
                    CART_STORAGE_KEY
                )
            );


        if (!Array.isArray(savedCart)) {

            return [];

        }


        /*
         * Normalize old cart records and remove duplicates.
         */

        const uniqueItems =
            new Map();


        savedCart.forEach(item => {

            const normalizedItem =
                normalizeCartItem(
                    item
                );


            if (!normalizedItem) {

                return;

            }


            if (
                !uniqueItems.has(
                    normalizedItem.cartKey
                )
            ) {

                uniqueItems.set(

                    normalizedItem.cartKey,

                    normalizedItem

                );

            }

        });


        return Array.from(
            uniqueItems.values()
        );

    } catch (error) {

        console.error(
            "Unable to read the saved cart:",
            error
        );


        return [];

    }

}



function normalizeCartItem(song) {

    if (
        !song ||
        typeof song !== "object"
    ) {

        return null;

    }


    const filename =
        cleanValue(
            song.filename
        );


    const title =
        cleanValue(
            song.title
        ) || filename || "Untitled";


    const extension =

        cleanValue(
            song.extension
        )

        ||

        cleanValue(
            song.format
        )

        ||

        "mp3";


    const normalizedSong = {

        cartKey:
    createCartKey(
        song
    ),

        id:
            cleanValue(song.id),

        artist:
            cleanValue(song.artist) || "Unknown",

        title,

        version:
            cleanValue(song.version),

        collection:
            cleanValue(song.collection),

        pack:
            cleanValue(song.pack),

        packName:
            cleanValue(song.packName),

        folderPath:
            cleanValue(song.folderPath),

        filename,

        extension:
            extension
                .replace(/^\./, "")
                .toLowerCase(),

        price:
            getSongPrice(song),

        qty: 1

    };


    return normalizedSong;

}



function createCartKey(song) {

    const collection =
        cleanValue(
            song.collection
        );


    const pack =
        cleanValue(
            song.pack
        );


    const filename =
        cleanValue(
            song.filename
        );


    /*
     * Collection + Pack + Filename is the primary identity.
     */

    let identity =

        [
            collection,
            pack,
            filename
        ]
        .join("::");


    /*
     * Fallback for records without a filename.
     */

    if (!filename) {

        identity =

            [

                collection,

                pack,

                song.artist,

                song.title,

                song.version,

                song.extension,

                song.format

            ]

            .map(cleanValue)

            .join("::");

    }


    return normalizeKey(
        identity
    );

}



function normalizeKey(value) {

    return cleanValue(value)

        .normalize("NFKC")

        .toLowerCase()

        .replace(/\s+/g, " ")

        .trim();

}



function getSongPrice(song) {

    const suppliedPrice =
        Number(
            song.price
        );


    if (
        Number.isFinite(suppliedPrice) &&
        suppliedPrice > 0
    ) {

        return suppliedPrice;

    }


    const extension =

        cleanValue(
            song.extension
        )

        ||

        cleanValue(
            song.format
        );


    if (
        extension
            .replace(/^\./, "")
            .toLowerCase() === "flac"
    ) {

        return 50;

    }


    return 30;

}



function saveCart() {

    localStorage.setItem(

        CART_STORAGE_KEY,

        JSON.stringify(cart)

    );

}



function updateCartBadge() {

    const cartBadges =
        document.querySelectorAll(

            [
                "[data-cart-count]",
                ".cart-count",
                'a[href="cart.html"] .badge'
            ].join(",")

        );


    cartBadges.forEach(badge => {

        badge.textContent =
            cart.length.toLocaleString();

    });

}



function addToCart(song) {


    let item;



    /*
       Check Remix Services rules
    */

    if (
        typeof prepareCartItem === "function"
    ) {


        item =
            prepareCartItem(song);


    }
    else {


        item =
            normalizeCartItem(song);


    }

    if (!item) {

        alert(
            "This track could not be added to the cart."
        );

        return false;

    }


    const alreadyInCart =
        cart.some(cartItem =>

            cartItem.cartKey ===
            item.cartKey

        );


    if (alreadyInCart) {

        alert(
            `${item.title} is already in your cart.`
        );

        return false;

    }


    cart.push(
        item
    );


    saveCart();

    updateCartBadge();

    renderCart();


    if(item.type === "PACK") {


    alert(
        `${item.title} pack added to cart!`
    );


}
else {


    alert(
        `${item.title} added to cart!`
    );


}


    return true;

}



function removeCartItem(cartKey) {

    cart =
        cart.filter(item =>

            item.cartKey !== cartKey

        );


    saveCart();

    updateCartBadge();

    renderCart();

}



function clearCart() {

    if (cart.length === 0) {

        return;

    }


    const confirmed =
        window.confirm(
            "Remove all tracks from your cart?"
        );


    if (!confirmed) {

        return;

    }


    cart = [];


    saveCart();

    updateCartBadge();

    renderCart();

}



function renderCart() {

    const cartBody =
        document.getElementById(
            "cartBody"
        );


    if (!cartBody) {

        return;

    }


    cartBody.replaceChildren();


    let grandTotal =
        0;


    if (cart.length === 0) {

        const row =
            document.createElement(
                "tr"
            );


        const cell =
            document.createElement(
                "td"
            );


        cell.colSpan =
            6;


        cell.className =
            "text-center py-5 text-muted";


        cell.textContent =
            "Your cart is empty.";


        row.appendChild(
            cell
        );


        cartBody.appendChild(
            row
        );

    } else {

        const fragment =
            document.createDocumentFragment();


        cart.forEach(item => {

            grandTotal +=
                item.price;


            fragment.appendChild(

                createCartRow(
                    item
                )

            );

        });


        cartBody.appendChild(
            fragment
        );

    }


    setText(

        "grandTotal",

        formatCurrency(
            grandTotal
        )

    );


    setText(

        "cartItemCount",

        `${cart.length.toLocaleString()} ${
            cart.length === 1
                ? "track"
                : "tracks"
        }`

    );


    updateCartControls();

}



function createCartRow(item) {

    const row =
        document.createElement(
            "tr"
        );


    const songCell =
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
        item.title;


    songCell.appendChild(
        title
    );


    if (
        item.version &&
        item.version.toLowerCase() !== "original"
    ) {

        const version =
            document.createElement(
                "small"
            );


        version.className =
            "text-muted d-block";


        version.textContent =
            item.version;


        songCell.appendChild(
            version
        );

    }


    appendCell(
        row,
        songCell
    );


    appendTextCell(
        row,
        item.artist
    );


    const locationCell =
        document.createElement(
            "td"
        );


    const collection =
        document.createElement(
            "div"
        );


    collection.textContent =
        item.collection || "-";


    locationCell.appendChild(
        collection
    );


    if (item.pack) {

        const pack =
            document.createElement(
                "small"
            );


        pack.className =
            "text-muted d-block";


        pack.textContent =
            item.pack;


        locationCell.appendChild(
            pack
        );

    }


    appendCell(
        row,
        locationCell
    );


    appendTextCell(

        row,

        item.extension
            .replace(/^\./, "")
            .toUpperCase()

    );


    appendTextCell(

        row,

        formatCurrency(
            item.price
        ),

        "text-warning fw-semibold"

    );


    const actionCell =
        document.createElement(
            "td"
        );


    const removeButton =
        document.createElement(
            "button"
        );


    removeButton.type =
        "button";


    removeButton.className =
        "btn btn-sm btn-danger";


    removeButton.textContent =
        "Remove";


    removeButton.addEventListener(
        "click",
        function () {

            removeCartItem(
                item.cartKey
            );

        }
    );


    actionCell.appendChild(
        removeButton
    );


    row.appendChild(
        actionCell
    );


    return row;

}



function appendTextCell(
    row,
    value,
    className = ""
) {

    const cell =
        document.createElement(
            "td"
        );


    cell.textContent =
        value;


    if (className) {

        cell.className =
            className;

    }


    row.appendChild(
        cell
    );

}



function appendCell(
    row,
    cell
) {

    row.appendChild(
        cell
    );

}



function updateCartControls() {

    const checkoutButton =
        document.getElementById(
            "checkoutButton"
        );


    const clearCartButton =
        document.getElementById(
            "clearCartButton"
        );


    const cartIsEmpty =
        cart.length === 0;


    if (checkoutButton) {

        checkoutButton.classList.toggle(
            "disabled",
            cartIsEmpty
        );


        checkoutButton.setAttribute(

            "aria-disabled",

            cartIsEmpty
                ? "true"
                : "false"

        );


        checkoutButton.tabIndex =
            cartIsEmpty
                ? -1
                : 0;

    }


    if (clearCartButton) {

        clearCartButton.disabled =
            cartIsEmpty;

    }

}



function preventEmptyCheckout(event) {

    if (cart.length === 0) {

        event.preventDefault();


        alert(
            "Your cart is empty."
        );

    }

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



/*
 * Make addToCart available to browse.js.
 */

window.addToCart =
    addToCart;


/*
 * Backward compatibility for old code.
 */

window.removeItem =
    removeCartItem;


window.removeCartItem =
    removeCartItem;


window.clearCart =
    clearCart;



document.addEventListener(
    "DOMContentLoaded",
    function () {

        updateCartBadge();

        renderCart();


        const clearCartButton =
            document.getElementById(
                "clearCartButton"
            );


        if (clearCartButton) {

            clearCartButton.addEventListener(
                "click",
                clearCart
            );

        }


        const checkoutButton =
            document.getElementById(
                "checkoutButton"
            );


        if (checkoutButton) {

            checkoutButton.addEventListener(
                "click",
                preventEmptyCheckout
            );

        }

    }
);



window.addEventListener(
    "storage",
    function (event) {

        if (
            event.key ===
            CART_STORAGE_KEY
        ) {

            cart =
                loadCart();


            updateCartBadge();

            renderCart();

        }

    }
);