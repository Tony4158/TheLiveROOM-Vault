"use strict";

// Protect admin dashboard

if (
    typeof checkAdminSession === "function"
    &&
    !checkAdminSession()
) {

    window.location.href =
        "admin-login.html";

}

const ORDER_STORAGE_KEY =
    "vaultOrders";


let allOrders = [];

let filteredOrders = [];





document.addEventListener(
    "DOMContentLoaded",
    initializeAdminOrders
);





function initializeAdminOrders() {


    loadOrders();


    setupFilters();


    renderDashboard();


}






function loadOrders() {


    try {


        const savedOrders =
            JSON.parse(

                localStorage.getItem(
                    ORDER_STORAGE_KEY
                )

            );


        allOrders =
            Array.isArray(savedOrders)

                ? savedOrders

                : [];



    } catch(error){


        console.error(
            "Unable to load orders:",
            error
        );


        allOrders = [];


    }


}







function setupFilters(){



    const search =
        document.getElementById(
            "orderSearch"
        );



    const status =
        document.getElementById(
            "statusFilter"
        );



    const payment =
        document.getElementById(
            "paymentFilter"
        );



    const exportButton =
        document.getElementById(
            "exportOrders"
        );





    if(search){


        search.addEventListener(
            "input",
            renderDashboard
        );


    }





    if(status){


        status.addEventListener(
            "change",
            renderDashboard
        );


    }





    if(payment){


        payment.addEventListener(
            "change",
            renderDashboard
        );


    }





    if(exportButton){


        exportButton.addEventListener(
            "click",
            exportCSV
        );


    }


}









function renderDashboard(){


    filteredOrders =
        filterOrders();



    renderStatistics();



    renderOrdersTable();


}









function filterOrders(){


    const search =
        getValue(
            "orderSearch"
        )
        .toLowerCase();



    const status =
        getValue(
            "statusFilter"
        );



    const payment =
        getValue(
            "paymentFilter"
        );





    return allOrders.filter(order => {



        const customer =
            order.customer || {};



        const searchable = [

            order.orderNumber,

            customer.fullName,

            customer.firstName,

            customer.lastName,

            customer.email,

            customer.phone

        ]

        .join(" ")

        .toLowerCase();





        const matchesSearch =

            !search

            ||

            searchable.includes(search);





        const matchesStatus =

            status === "all"

            ||

            order.status === status;





        const matchesPayment =

            payment === "all"

            ||

            order.paymentMethod === payment;





        return (

            matchesSearch

            &&

            matchesStatus

            &&

            matchesPayment

        );


    });


}








function renderStatistics(){



    const totalOrders =
        allOrders.length;



    const totalSales =
        allOrders.reduce(

            (total, order) => {

                return total +

                Number(
                    order.total || 0
                );

            },

            0

        );




    const tracks =
        allOrders.reduce(

            (total, order)=>{


                return total +

                Number(
                    order.trackCount || 0
                );


            },

            0

        );




    const pending =
        allOrders.filter(

            order =>

            order.status ===
            "Pending Payment"

        )
        .length;





    setText(
        "totalOrders",
        totalOrders
    );



    setText(
        "totalSales",
        formatCurrency(totalSales)
    );



    setText(
        "totalTracks",
        tracks
    );



    setText(
        "pendingPayments",
        pending
    );


}









function renderOrdersTable(){


    const table =
        document.getElementById(
            "ordersTable"
        );



    if(!table){

        return;

    }




    table.replaceChildren();





    if(filteredOrders.length === 0){



        const row =
            document.createElement(
                "tr"
            );



        row.innerHTML = `

        <td colspan="8"
        class="text-center py-5">

        No orders found

        </td>

        `;



        table.appendChild(row);


        return;


    }






    filteredOrders.forEach(
        (order,index)=>{


        table.appendChild(

            createOrderRow(
                order,
                index
            )

        );


    });




}









function createOrderRow(
    order,
    index
){



    const row =
        document.createElement(
            "tr"
        );





    const customer =
        order.customer || {};





    row.innerHTML = `


<td>

<strong>

${escapeHTML(order.orderNumber)}

</strong>


</td>



<td>

${escapeHTML(customer.fullName || "-")}

<br>

<small>

${escapeHTML(customer.email || "")}

</small>

</td>




<td>

${formatDate(order.createdAt)}

</td>



<td>

${order.trackCount || 0}

</td>



<td>

${formatCurrency(order.total)}

</td>




<td>

${escapeHTML(order.paymentMethod || "-")}

</td>





<td>

<select

class="form-select form-select-sm status-control"

data-index="${index}">


${statusOptions(order.status)}


</select>


</td>





<td>


<button

class="btn btn-sm btn-outline-warning mb-1"

onclick="openReceipt('${order.orderNumber}')">

View

</button>



<button

class="btn btn-sm btn-outline-danger"

onclick="deleteOrder('${order.orderNumber}')">

Delete

</button>



</td>



`;





    const select =
        row.querySelector(
            ".status-control"
        );



    if(select){


        select.addEventListener(

            "change",

            function(){


                updateOrderStatus(

                    order.orderNumber,

                    this.value

                );


            }

        );


    }




    return row;


}









function statusOptions(current){


    const statuses = [


        "Pending Payment",

        "Paid",

        "Preparing Files",

        "Completed",

        "Cancelled"


    ];




    return statuses.map(status=>{


        return `

<option

${status === current ? "selected":""}>

${status}

</option>

`;



    }).join("");



}









function updateOrderStatus(
    orderNumber,
    newStatus
){



    const order =
        allOrders.find(

            item =>

            item.orderNumber === orderNumber

        );




    if(!order){

        return;

    }



    order.status =
        newStatus;



    saveOrders();



    renderDashboard();



}









function deleteOrder(
    orderNumber
){



    const confirmed =
        confirm(

            "Delete this order?"

        );



    if(!confirmed){

        return;

    }



    allOrders =
        allOrders.filter(

            order =>

            order.orderNumber !== orderNumber

        );




    saveOrders();



    renderDashboard();


}









function saveOrders(){



    localStorage.setItem(

        ORDER_STORAGE_KEY,

        JSON.stringify(
            allOrders
        )

    );


}









function openReceipt(
    orderNumber
){



    window.open(

        `order-confirmation.html?order=${encodeURIComponent(orderNumber)}`,

        "_blank"

    );


}









function exportCSV(){



    if(allOrders.length === 0){


        alert(
            "No orders to export."
        );


        return;


    }




    const rows = [


        [

            "Order Number",

            "Customer",

            "Email",

            "Payment",

            "Status",

            "Tracks",

            "Total",

            "Date"

        ]

    ];





    allOrders.forEach(order=>{


        const customer =
            order.customer || {};



        rows.push([


            order.orderNumber,

            customer.fullName,

            customer.email,

            order.paymentMethod,

            order.status,

            order.trackCount,

            order.total,

            order.createdAt


        ]);



    });






    const csv =
        rows.map(row =>


            row.map(

                item =>

                `"${String(item || "")
                .replace(/"/g,'""')}"`

            )

            .join(",")


        )

        .join("\n");






    const blob =
        new Blob(

            [csv],

            {
                type:
                "text/csv"
            }

        );





    const url =
        URL.createObjectURL(
            blob
        );





    const link =
        document.createElement(
            "a"
        );



    link.href =
        url;



    link.download =
        "theliveroom-orders.csv";



    link.click();



    URL.revokeObjectURL(
        url
    );



}









function formatCurrency(value){



    return new Intl.NumberFormat(

        "en-PH",

        {

            style:"currency",

            currency:"PHP",

            maximumFractionDigits:0

        }

    )

    .format(

        Number(value || 0)

    );


}









function formatDate(value){


    const date =
        new Date(value);



    if(isNaN(date)){

        return "-";

    }



    return date.toLocaleDateString(
        "en-PH"
    );


}









function getValue(id){


    const element =
        document.getElementById(
            id
        );



    return element

        ?

        element.value

        :

        "";


}









function setText(
    id,
    value
){


    const element =
        document.getElementById(
            id
        );



    if(element){

        element.textContent =
            value;

    }


}









function escapeHTML(value){


    return String(value || "")

    .replace(
        /[&<>"']/g,
        char =>

        ({

            "&":"&amp;",

            "<":"&lt;",

            ">":"&gt;",

            '"':"&quot;",

            "'":"&#039;"

        })[char]

    );


}