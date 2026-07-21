"use strict";


/*
======================================================
TheLiveROOM Vault
Browse Engine

Part 1:
- Load catalog
- Search
- Filters
- Collection sidebar
- Pack sidebar
- State management

======================================================
*/


const SONGS_FILE =
    "assets/data/songs.json";



let allSongs = [];

let filteredSongs = [];



let visibleCount = 50;



let currentCollection = "";

let currentPack = "";

let currentSearch = "";






document.addEventListener(
    "DOMContentLoaded",
    initBrowse
);







async function initBrowse(){


    await loadSongs();


    updateStatistics();


    buildCollectionFilters();


    setupEvents();


    applyFilters();


}








async function loadSongs(){


    try{


        const response =
            await fetch(
                SONGS_FILE
            );



        if(!response.ok){


            throw new Error(
                "Songs file not found"
            );


        }




        const data =
    await response.json();


if(Array.isArray(data)){

    allSongs = data;

}

else if(Array.isArray(data.songs)){

    allSongs = data.songs;

}

else if(Array.isArray(data.tracks)){

    allSongs = data.tracks;

}

else {

    console.error(
        "Unknown songs.json structure",
        data
    );

    allSongs = [];

}




        console.log(
            "Songs loaded:",
            allSongs.length
        );



    }

    catch(error){


        console.error(
            error
        );


        showError(
            "Unable to load music catalog."
        );


    }


}









function updateStatistics(){



    const songCount =
        document.getElementById(
            "songCount"
        );



    const artistCount =
        document.getElementById(
            "artistCount"
        );



    const packCount =
        document.getElementById(
            "packCount"
        );





    if(songCount){

        songCount.textContent =
    Number(allSongs.length || 0)
    .toLocaleString();

    }




    if(artistCount){


        const artists =
            new Set(

                allSongs.map(
                    song =>
                    song.artist
                )

            );


        artistCount.textContent =
    Number(artists.size || 0)
    .toLocaleString();


    }





    if(packCount){


        const packs =
            new Set(

                allSongs.map(

                    song =>

                    song.packName ||

                    song.pack

                )

            );


        packCount.textContent =
    Number(packs.size || 0)
    .toLocaleString();


    }


}









function setupEvents(){



    const search =
        document.getElementById(
            "searchBox"
        );



    const collection =
        document.getElementById(
            "collectionFilter"
        );



    const pack =
        document.getElementById(
            "packFilter"
        );



    const loadMore =
        document.getElementById(
            "loadMore"
        );





    if(search){


        search.addEventListener(

            "input",

            function(){


                currentSearch =
                    this.value
                    .toLowerCase();


                visibleCount = 50;


                applyFilters();


            }

        );


    }







    if(collection){


        collection.addEventListener(

            "change",

            function(){


                currentCollection =
                    this.value;


                currentPack =
                    "";


                updatePackFilter();


                visibleCount = 50;


                applyFilters();


            }

        );


    }








    if(pack){


        pack.addEventListener(

            "change",

            function(){


                currentPack =
                    this.value;


                visibleCount = 50;


                applyFilters();


            }

        );


    }







    if(loadMore){


        loadMore.addEventListener(

            "click",

            function(){


                visibleCount += 50;


                renderSongs();


            }

        );


    }






    const clear =
        document.getElementById(
            "clearFilters"
        );



    if(clear){


        clear.addEventListener(

            "click",

            function(){


                currentSearch = "";

                currentCollection = "";

                currentPack = "";


                if(search)
                    search.value = "";


                if(collection)
                    collection.value = "";


                if(pack){

                    pack.value = "";

                    pack.disabled = true;

                }


                visibleCount = 50;


                applyFilters();


            }

        );


    }


}








function applyFilters(){



    filteredSongs =

        allSongs.filter(

            song => {



                const text =

                    [

                    song.title,

                    song.artist,

                    song.collection,

                    song.pack,

                    song.packName,

                    song.folderPath

                    ]

                    .join(" ")

                    .toLowerCase();






                const searchMatch =

                    !currentSearch

                    ||

                    text.includes(
                        currentSearch
                    );







                const collectionMatch =

                    !currentCollection

                    ||

                    song.collection ===
                    currentCollection;








                const packMatch =

                    !currentPack

                    ||

                    (

                    song.packName ===
                    currentPack

                    ||

                    song.pack ===
                    currentPack

                    );







                return (

                    searchMatch

                    &&

                    collectionMatch

                    &&

                    packMatch

                );



            }

        );





    visibleCount =

        Math.min(
            visibleCount,
            filteredSongs.length
        );




    renderSongs();



    updateSummary();


}
/*
======================================================
TheLiveROOM Vault
Browse Engine

Part 2:
- Render catalog
- Remix Services UI rules
- Sidebar
- Helpers

======================================================
*/






function renderSongs(){


    const table =
        document.getElementById(
            "musicLibrary"
        );



    if(!table){

        return;

    }



    table.innerHTML = "";




    const songs =

        filteredSongs.slice(
            0,
            visibleCount
        );





    if(songs.length === 0){


        table.innerHTML = `

        <tr>

        <td colspan="7"
        class="text-center py-5 text-muted">

        No songs found.

        </td>

        </tr>

        `;


        updateLoadMore();


        return;


    }






    songs.forEach(song=>{


        table.appendChild(

            createSongRow(song)

        );


    });




    updateLoadMore();



}









function createSongRow(song){



    const row =
        document.createElement(
            "tr"
        );




    addCell(
        row,
        song.artist || "-"
    );



    addCell(
        row,
        song.title ||
        song.filename ||
        "-"
    );



    addCell(
        row,
        song.collection || "-"
    );



    addCell(
        row,
        song.packName ||
        song.pack ||
        "-"
    );



    addCell(

        row,

        (
            song.extension ||

            song.format ||

            "mp3"

        )

        .replace(
            /^\./,
            ""
        )

        .toUpperCase()

    );



    addCell(

        row,

        formatCurrency(

            song.price ||

            getDefaultPrice(song)

        )

    );







    const action =
        document.createElement(
            "td"
        );





    /*
    ====================================
    REMIX SERVICES RULE
    ====================================
    */



    const packOnly =

        typeof isRemixService ===
        "function"

        &&

        isRemixService(song);








    if(packOnly){



        const notice =
            document.createElement(
                "div"
            );



        notice.className =
            "small text-warning mb-2";



        notice.innerHTML = `


        <strong>

        ⚠ Pack Download Only

        </strong>


        <br>


        <span class="text-muted">

        This track is included in a Remix Service pack.
        Individual tracks are not available separately.

        </span>


        `;



        action.appendChild(
            notice
        );







        const button =
            document.createElement(
                "button"
            );



        button.className =
            "btn btn-outline-warning btn-sm";



        button.textContent =
            "View Pack";





        button.onclick =
function(){


    const collection =

        encodeURIComponent(
            song.collection
        );


    const pack =

        encodeURIComponent(
            song.packName ||
            song.pack
        );



    window.location.href =

    `pack.html?collection=${collection}&pack=${pack}`;


};



        action.appendChild(
            button
        );



    }





    else {



        const button =
            document.createElement(
                "button"
            );



        button.className =
            "btn btn-warning btn-sm";



        button.textContent =
            "🛒 Add";





        button.onclick =
            function(){



                if(
                    window.addToCart
                ){


                    window.addToCart(
                        song
                    );


                }


            };




        action.appendChild(
            button
        );



    }






    row.appendChild(
        action
    );



    return row;


}









function showPackMessage(song){



    const pack =

        song.packName ||

        song.pack ||

        "Remix Service Pack";



    alert(

        `${pack}\n\nThis Remix Service is available only as a complete pack.`

    );


}









function buildCollectionFilters(){



    const dropdown =
        document.getElementById(
            "collectionFilter"
        );



    const sidebar =
        document.getElementById(
            "collectionSidebar"
        );





    const collections =
        new Set();




    allSongs.forEach(song=>{


        if(song.collection){

            collections.add(
                song.collection
            );

        }


    });






    if(dropdown){


        collections

        .forEach(collection=>{


            const option =
                document.createElement(
                    "option"
                );


            option.value =
                collection;


            option.textContent =
                collection;


            dropdown.appendChild(
                option
            );


        });


    }






    if(sidebar){


        sidebar.innerHTML = "";



        [...collections]

        .sort()

        .forEach(collection=>{


            const item =
                document.createElement(
                    "button"
                );


            item.className =
                "list-group-item list-group-item-action";



            item.textContent =
                collection;



            item.onclick =
                function(){



                    currentCollection =
                        collection;



                    currentPack =
                        "";



                    updatePackFilter();



                    applyFilters();



                };




            sidebar.appendChild(
                item
            );



        });



    }


}









function updatePackFilter(){



    const dropdown =
        document.getElementById(
            "packFilter"
        );



    const sidebar =
        document.getElementById(
            "packSidebar"
        );



    if(!dropdown){

        return;

    }




    dropdown.innerHTML = "";





    const packs =
        new Set();





    allSongs.forEach(song=>{


        if(

            currentCollection

            &&

            song.collection !==
            currentCollection

        ){

            return;

        }




        if(song.packName){


            packs.add(
                song.packName
            );


        }

        else if(song.pack){


            packs.add(
                song.pack
            );


        }



    });







    dropdown.disabled =
        packs.size === 0;




    packs.forEach(pack=>{


        const option =
            document.createElement(
                "option"
            );


        option.value =
            pack;


        option.textContent =
            pack;


        dropdown.appendChild(
            option
        );


    });






    if(sidebar){


        sidebar.innerHTML = "";



        packs.forEach(pack=>{


            const item =
                document.createElement(
                    "button"
                );



            item.className =
                "list-group-item list-group-item-action";



            item.textContent =
                pack;



            item.onclick =
                function(){


                    currentPack =
                        pack;


                    applyFilters();


                };



            sidebar.appendChild(
                item
            );



        });



    }


}









function updateSummary(){



    const summary =
        document.getElementById(
            "resultsSummary"
        );



    if(summary){


        summary.textContent =

        `${filteredSongs.length.toLocaleString()} tracks found`;


    }


}








function updateLoadMore(){



    const button =
        document.getElementById(
            "loadMore"
        );



    if(!button){

        return;

    }



    button.hidden =

        visibleCount >= filteredSongs.length;



}









function addCell(
    row,
    value
){



    const cell =
        document.createElement(
            "td"
        );



    cell.textContent =
        value;



    row.appendChild(
        cell
    );



}









function getDefaultPrice(song){



    if(

        isRemixService

        &&

        isRemixService(song)

    ){

        return 60;

    }



    return 30;


}









function formatCurrency(value){



    return (

        "₱"

        +

        Number(value || 0)

        .toFixed(0)

    );


}








function showError(message){


    const table =
        document.getElementById(
            "musicLibrary"
        );


    if(table){


        table.innerHTML = `

        <tr>

        <td colspan="7"
        class="text-center text-danger">

        ${message}

        </td>

        </tr>

        `;


    }


}