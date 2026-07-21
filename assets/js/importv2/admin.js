console.log("IMPORT ADMIN.JS LOADED");


const fileInput = document.getElementById("snapFile");
const importBtn = document.getElementById("importBtn");

const progressBar = document.getElementById("progressBar");

const folderCount = document.getElementById("folderCount");
const songCount = document.getElementById("songCount");
const collectionCount = document.getElementById("collectionCount");
const artistCount = document.getElementById("artistCount");

const downloadBtn = document.getElementById("downloadBtn");

window.catalog = new Catalog();

importBtn.addEventListener("click", importCatalog);

async function importCatalog(){

    const file = fileInput.files[0];

    if(!file){

        alert("Choose your Audio DB.html");

        return;

    }

    progress(10);

    const html = await file.text();

    progress(40);

    const decoder = new SnapDecoder(html);

    const folders = decoder.getFolderBlocks();

 folderCount.textContent = folders.length;

const builder =
    new CatalogBuilder(catalog);

builder.build(folders);

collectionCount.textContent=

builder.tree.getCollections().length;

songCount.textContent =
    window.catalog.totalSongs();

    const database =
    new Database(catalog);

const stats =
    database.statistics();

artistCount.textContent =
    stats.artists;

collectionCount.textContent =
    stats.collections;

progress(100);

console.log(
    "CATALOG READY:",
    window.catalog
);


window.dispatchEvent(
    new CustomEvent(
        "catalogReady",
        {
            detail: window.catalog
        }
    )
);

downloadBtn.disabled = false;

}

function progress(value){

    progressBar.style.width = value + "%";

    progressBar.innerText = value + "%";

}

downloadBtn.addEventListener("click", downloadJSON);

function downloadJSON(){

    const json =
        JSON.stringify(
            catalog.export(),
            null,
            2
        );

    const blob =
        new Blob(
            [json],
            {
                type:"application/json"
            }
        );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download = "songs.json";

    a.click();

    URL.revokeObjectURL(url);

}