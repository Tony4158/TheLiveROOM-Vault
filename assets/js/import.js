async function importCatalog() {

    const file = document.getElementById("htmlFile").files[0];


    if (!file) {

        alert("Please select your Snap2HTML file");

        return;

    }


    const html = await file.text();


    const parser = new DOMParser();

    const doc = parser.parseFromString(
        html,
        "text/html"
    );


    let songs = [];

    let id = 1;


    function scan(element, folders = []) {


        Array.from(element.children).forEach(child => {


            if(child.classList.contains("folder")) {


                let name = child.textContent
                    .replace("📁","")
                    .trim();


                let nextFolders = [
                    ...folders,
                    name
                ];


                let children = child.nextElementSibling;


                if(children) {

                    scan(
                        children,
                        nextFolders
                    );

                }


            }


            if(child.classList.contains("file")) {


                let filename =
                    child.textContent
                    .replace("🎵","")
                    .trim();



                let size =
                    child.querySelector(".size")?.textContent || "";



                let clean =
                    filename
                    .replace(".mp3","")
                    .replace(".MP3","");



                clean =
                    clean.replace(
                        /^\d+\s*-\s*/,
                        ""
                    );



                let parts =
                    clean.split(" - ");



                let artist =
                    parts.shift() || "";



                let title =
                    parts.join(" - ");

console.log(folders);

                songs.push({

                    id:id++,

                    artist:artist,

                    title:title,

                    filename:filename,

                    collection: folders[1] || "",

pack: folders[2] || "",

                    size:size,

                    format:"MP3",

                    price:30

                });


            }


        });


    }


    scan(doc.getElementById("tree"));


    const jsonData =
        JSON.stringify(
            songs,
            null,
            4
        );


    document.getElementById(
        "results"
    ).textContent = jsonData;



    const downloadBtn =
        document.getElementById(
            "downloadBtn"
        );


    downloadBtn.style.display =
        "inline-block";


    downloadBtn.onclick = function(){


        const blob =
            new Blob(
                [jsonData],
                {
                    type:
                    "application/json"
                }
            );


        const url =
            URL.createObjectURL(blob);


        const link =
            document.createElement("a");


        link.href=url;


        link.download =
            "songs.json";


        link.click();


    };


}