"use strict";


const ADMIN_SESSION_KEY =
    "vaultAdminSession";



const ADMIN_USERNAME =
    "admin";


const ADMIN_PASSWORD =
    "vault2026";





document.addEventListener(

    "DOMContentLoaded",

    initializeAdminLogin

);





function initializeAdminLogin(){



    const form =
        document.getElementById(
            "adminLoginForm"
        );



    if(!form){

        return;

    }





    form.addEventListener(

        "submit",

        loginAdmin

    );


}









function loginAdmin(event){


    event.preventDefault();




    const username =
        document.getElementById(
            "adminUsername"
        )
        .value
        .trim();




    const password =
        document.getElementById(
            "adminPassword"
        )
        .value
        .trim();







    if(

        username === ADMIN_USERNAME

        &&

        password === ADMIN_PASSWORD

    ){



        localStorage.setItem(

            ADMIN_SESSION_KEY,

            JSON.stringify({

                loggedIn:true,

                loginTime:
                new Date().toISOString()

            })

        );





        window.location.href =
            "admin-orders.html";




        return;


    }





    const error =
        document.getElementById(
            "loginError"
        );



    if(error){


        error.classList.remove(
            "d-none"
        );


    }



}









function checkAdminSession(){



    try {



        const session =
            JSON.parse(

                localStorage.getItem(
                    ADMIN_SESSION_KEY
                )

            );




        return (

            session

            &&

            session.loggedIn === true

        );



    } catch(error){


        return false;


    }


}









function logoutAdmin(){



    localStorage.removeItem(

        ADMIN_SESSION_KEY

    );



    window.location.href =
        "admin-login.html";


}