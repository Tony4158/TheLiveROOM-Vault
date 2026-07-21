"use strict";

/**
 * TheLiveROOM Vault
 * Import Controller
 * Admin V3
 */

(function () {

    const fileInput =
        document.getElementById("snapFile");

    const importBtn =
        document.getElementById("importBtn");

    const downloadBtn =
        document.getElementById("downloadBtn");

    const progressBar =
        document.getElementById("progressBar");

    const progressLabel =
        document.getElementById("progressLabel");

    const importStatus =
        document.getElementById("importStatus");

    const folderCount =
        document.getElementById("folderCount");

    const songCount =
        document.getElementById("songCount");

    const collectionCount =
        document.getElementById("collectionCount");

    const artistCount =
        document.getElementById("artistCount");


    window.catalog =
        new Catalog();

    window.decodedFolders =
        [];


    if (importBtn) {

        importBtn.addEventListener(
            "click",
            importCatalog
        );

    }


    if (downloadBtn) {

        downloadBtn.addEventListener(
            "click",
            downloadCatalog
        );

    }


    async function importCatalog() {

        const file =
            fileInput?.files?.[0];


        if (!file) {

            setStatus(
                "Please select your Audio DB.html file.",
                "warning"
            );

            return;

        }


        if (
            !file.name
                .toLowerCase()
                .endsWith(".html")
        ) {

            setStatus(
                "The selected file must be an HTML file.",
                "danger"
            );

            return;

        }


        setBusy(true);


        try {

            updateProgress(
                10,
                "Reading Audio DB.html"
            );


            const html =
                await file.text();


            updateProgress(
                30,
                "Decoding folder database"
            );


            const decoder =
                new SnapDecoder(html);


            const folders =
                decoder.getFolderBlocks();


            window.decodedFolders =
                folders;


            setNumber(
                folderCount,
                folders.length
            );


            updateProgress(
                50,
                "Building song catalog"
            );


            /*
             * Reset catalog every time an import begins.
             * This prevents duplicated songs after importing twice.
             */

            window.catalog =
                new Catalog();


            const builder =
                new CatalogBuilder(
                    window.catalog
                );


            window.catalog =
                builder.build(
                    folders
                );


            updateProgress(
                80,
                "Calculating statistics"
            );


            const database =
                new Database(
                    window.catalog
                );


            const statistics =
                database.statistics();


            setNumber(
                songCount,
                statistics.songs
            );


            setNumber(
                collectionCount,
                statistics.collections
            );


            setNumber(
                artistCount,
                statistics.artists
            );


            updateProgress(
                100,
                "Catalog ready"
            );


            if (downloadBtn) {

                downloadBtn.disabled =
                    false;

            }


            setStatus(
                `${statistics.songs.toLocaleString()} tracks were imported from ${folders.length.toLocaleString()} folders. You may now download songs.json or build the library.`,
                "success"
            );


            window.dispatchEvent(

                new CustomEvent(
                    "catalogReady",
                    {
                        detail: {
                            catalog:
                                window.catalog,

                            folders:
                                window.decodedFolders
                        }
                    }
                )

            );


            console.log(
                "Catalog ready:",
                window.catalog
            );

        } catch (error) {

            console.error(
                "Catalog import failed:",
                error
            );


            updateProgress(
                0,
                "Import failed"
            );


            setStatus(
                error.message ||
                "The Audio DB file could not be imported.",
                "danger"
            );

        } finally {

            setBusy(false);

        }

    }


    function downloadCatalog() {

        const songs =
            Array.isArray(
                window.catalog?.songs
            )
                ? window.catalog.songs
                : [];


        if (songs.length === 0) {

            setStatus(
                "Import the Audio DB before downloading songs.json.",
                "warning"
            );

            return;

        }


        const data =

            typeof window.catalog.export === "function"

                ? window.catalog.export()

                : {
                    version:
                        "3.0",

                    generated:
                        new Date().toISOString(),

                    totalSongs:
                        songs.length,

                    songs
                };


        downloadJSON(
            data,
            "songs.json"
        );

    }


    function downloadJSON(
        data,
        filename
    ) {

        const blob =
            new Blob(
                [
                    JSON.stringify(
                        data,
                        null,
                        2
                    )
                ],
                {
                    type:
                        "application/json"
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
            filename;


        document.body.appendChild(
            link
        );


        link.click();

        link.remove();


        setTimeout(
            () => {

                URL.revokeObjectURL(
                    url
                );

            },
            0
        );

    }


    function updateProgress(
        value,
        label
    ) {

        const percentage =
            Math.max(
                0,
                Math.min(
                    100,
                    Number(value) || 0
                )
            );


        if (progressBar) {

            progressBar.style.width =
                `${percentage}%`;

            progressBar.textContent =
                `${percentage}%`;

            progressBar.setAttribute(
                "aria-valuenow",
                String(percentage)
            );

        }


        if (progressLabel) {

            progressLabel.textContent =
                label;

        }

    }


    function setBusy(isBusy) {

        if (importBtn) {

            importBtn.disabled =
                isBusy;

            importBtn.textContent =
                isBusy
                    ? "Importing..."
                    : "Import Catalog";

        }


        if (fileInput) {

            fileInput.disabled =
                isBusy;

        }

    }


    function setStatus(
        message,
        type
    ) {

        if (!importStatus) {

            return;

        }


        importStatus.className =
            `alert alert-${type} border-0 mt-3 mb-0`;

        importStatus.textContent =
            message;

    }


    function setNumber(
        element,
        value
    ) {

        if (!element) {

            return;

        }


        element.textContent =
            Number(value || 0)
                .toLocaleString();

    }

})();