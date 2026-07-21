"use strict";


/*
    TheLiveROOM Vault
    Download Rules Engine

    Rules:

    Remix services = Pack download only

    Everything else = Individual download
*/



function isRemixService(song){


    if(!song){

        return false;

    }



    const path = (

        song.folderPath

        ||

        ""

    )

    .toLowerCase();




    return (

        path.includes(
            "remix services"
        )

        ||

        path.includes(
            "remix service"
        )

    );


}







function getDownloadMode(song){



    if(
        isRemixService(song)
    ){

        return {

            purchaseMode:
            "PACK",


            downloadType:
            "ZIP"

        };

    }





    return {

        purchaseMode:
        "INDIVIDUAL",


        downloadType:
        "FILE"

    };


}







function getParentPack(song){



    if(!song){

        return null;

    }





    return {


        collection:
            song.collection
            ||
            "",



        pack:
            song.packName
            ||
            song.pack
            ||
            "",



        folderPath:
            song.folderPath
            ||
            ""

    };


}







function prepareCartItem(song){



    const rule =
        getDownloadMode(song);




    /*
       Remix Services
       */

    if(

        rule.purchaseMode ===
        "PACK"

    ){



        const pack =
            getParentPack(song);




        return {


            type:
            "PACK",


            title:
            pack.pack,


            collection:
            pack.collection,


            folderPath:
            pack.folderPath,


            sourceSong:
            song.title,


            downloadType:
            "ZIP"


        };


    }






    /*
       Normal Individual Files
    */


    return {


        type:
        "TRACK",


        title:
        song.title,


        artist:
        song.artist || "",


        collection:
        song.collection || "",


        pack:
        song.pack || "",


        filename:
        song.filename || "",


        downloadType:
        "FILE"


    };


}