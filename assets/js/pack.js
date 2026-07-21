"use strict";


/*
======================================================
TheLiveROOM Vault

Remix Pack Product Page

======================================================
*/



const PACK_SONGS_FILE =
    "assets/data/songs.json";



let packSongs = [];

let packData = {};






document.addEventListener(
    "DOMContentLoaded",
    loadPackPage
);








async function loadPackPage(){


    const params =
        new URLSearchParams(
            window.location.search
        );



    const collection =
        params.get(
            "collection"
        );



    const pack =
        params.get(
            "pack"
        );



    if(!collection || !pack){


        showError(
            "Pack not found."
        );

        return;

    }







    packData = {

        collection,

        pack

    };




    const response =
        await fetch(
            PACK_SONGS_FILE
        );



    const data =
    await response.json();



let songs = [];



if(Array.isArray(data)){


    songs = data;


}

else if(Array.isArray(data.songs)){


    songs = data.songs;


}

else if(Array.isArray(data.tracks)){


    songs = data.tracks;


}

else if(Array.isArray(data.items)){


    songs = data.items;


}

else {


    console.error(
        "Unknown songs.json structure:",
        data
    );


    return;


}






packSongs = songs.filter(song => {



    const songPack =

        song.packName ||

        song.pack ||

        "";



    return (

        songPack === pack

        ||

        songPack.includes(pack)

        ||

        pack.includes(songPack)

    );


});





    renderPack();




}









function renderPack(){



    document.getElementById(
        "packTitle"
    )

    .textContent =

        packData.pack;





    document.getElementById(
        "packInfo"
    )

    .textContent =

        `${packData.collection} • ${packSongs.length} tracks`;







    const list =
        document.getElementById(
            "trackList"
        );



    list.innerHTML = "";





    packSongs.forEach(

        (song,index)=>{


            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "list-group-item";



            item.textContent =

                `${index + 1}. ${song.title}`;



            list.appendChild(
                item
            );


        }


    );






    const price =
        document.getElementById(
            "packPrice"
        );



    price.textContent =
        "₱60";






    document

    .getElementById(
        "addPackButton"
    )

    .onclick =

        function(){


            addPackToCart();


        };




}









function addPackToCart(){



    const packItem = {


        type:
        "PACK",



        title:
        packData.pack,



        collection:
        packData.collection,



        pack:
        packData.pack,



        price:
        60,



        downloadType:
        "ZIP",



        qty:
        1



    };





    if(
        window.addToCart
    ){


        window.addToCart(
            packItem
        );



    }



}









function showError(message){


    document.getElementById(
        "packTitle"
    )

    .textContent =
        message;


}