"use strict";

/**
 * TheLiveROOM Vault
 * Admin V3 Controller
 * Version 3.1
 */

(function initializeAdminV3Module(window) {

    const PREVIEW_LIMIT =
        100;


    let currentLibrary =
        null;


    if (
        document.readyState ===
        "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            {
                once:
                    true
            }
        );

    } else {

        initialize();

    }


    function initialize() {

        const buildButton =
            document.getElementById(
                "buildLibraryBtn"
            );


        const downloadButton =
            document.getElementById(
                "downloadLibraryBtn"
            );


        const searchInput =
            document.getElementById(
                "librarySearch"
            );


        if (!buildButton) {

            console.error(
                "Admin V3 could not find #buildLibraryBtn."
            );

            return;

        }


        buildButton.addEventListener(
            "click",
            buildLibrary
        );


        if (downloadButton) {

            downloadButton.addEventListener(
                "click",
                downloadLibrary
            );

        }


        if (searchInput) {

            searchInput.addEventListener(
                "input",
                filterLibraryPreview
            );

        }


        window.addEventListener(
            "catalogReady",
            handleCatalogReady
        );


        /*
         * Allows manual testing in Chrome Console:
         *
         * buildVaultLibrary()
         */

        window.buildVaultLibrary =
            buildLibrary;


        setLibraryStatus(
            "Library Builder is ready. Import Audio DB.html, then click Build Library.",
            "dark"
        );


        console.log(
            "Admin V3 initialized successfully."
        );

    }


    function handleCatalogReady(event) {

        const source =
            event?.detail?.catalog ||
            event?.detail ||
            window.catalog;


        const songs =
            extractSongs(source);


        setLibraryStatus(
            `${songs.length.toLocaleString()} imported tracks are ready. Click Build Library.`,
            "info"
        );

    }


    async function buildLibrary(event) {

        if (event) {

            event.preventDefault();

        }


        const buildButton =
            document.getElementById(
                "buildLibraryBtn"
            );


        setBuildBusy(
            buildButton,
            true
        );


        setLibraryStatus(
            "Reading the current song catalog...",
            "info"
        );


        try {

            /*
             * This is the important corrected check.
             */

            if (
                typeof window.VaultLibraryBuilder !==
                "function"
            ) {

                throw new Error(
                    "VaultLibraryBuilder is unavailable. Confirm that libraryBuilder.js contains the supplied code and loads before adminV3.js."
                );

            }


            const source =
                await getCatalogSource();


            const songs =
                extractSongs(source);


            if (
                songs.length === 0
            ) {

                throw new Error(
                    "No tracks were found. Import Audio DB.html before building the library."
                );

            }


            setLibraryStatus(
                `Scanning ${songs.length.toLocaleString()} tracks and rebuilding the folder hierarchy...`,
                "info"
            );


            await allowInterfacePaint();


            /*
             * Important correction:
             * use window.VaultLibraryBuilder.
             */

            const builder =
                new window.VaultLibraryBuilder(
                    source
                );


            currentLibrary =
                builder.build();


            if (
                !currentLibrary ||
                !Array.isArray(
                    currentLibrary.packs
                )
            ) {

                throw new Error(
                    "The Library Builder returned an invalid library database."
                );

            }


            window.vaultLibrary =
                currentLibrary;


            updateLibraryStatistics(
                currentLibrary.statistics
            );


            renderPreview(
                currentLibrary.packs
            );


            const downloadButton =
                document.getElementById(
                    "downloadLibraryBtn"
                );


            const searchInput =
                document.getElementById(
                    "librarySearch"
                );


            if (downloadButton) {

                downloadButton.disabled =
                    false;

            }


            if (searchInput) {

                searchInput.disabled =
                    false;

                searchInput.value =
                    "";

            }


            const statistics =
                currentLibrary.statistics ||
                {};


            setLibraryStatus(
                [
                    "Library successfully built.",
                    `${Number(statistics.collections || 0).toLocaleString()} collections,`,
                    `${Number(statistics.folderNodes || 0).toLocaleString()} folder nodes,`,
                    `${Number(statistics.packs || 0).toLocaleString()} packs,`,
                    `${Number(statistics.tracks || 0).toLocaleString()} tracks.`
                ]
                .join(" "),
                "success"
            );


            window.dispatchEvent(

                new CustomEvent(
                    "libraryReady",
                    {
                        detail:
                            currentLibrary
                    }
                )

            );


            console.log(
                "Library successfully generated:",
                currentLibrary
            );

        } catch (error) {

            console.error(
                "Library build failed:",
                error
            );


            setLibraryStatus(
                error?.message ||
                "The library could not be built.",
                "danger"
            );

        } finally {

            setBuildBusy(
                buildButton,
                false
            );

        }

    }


    async function getCatalogSource() {

        /*
         * First use the catalog generated by the current import.
         */

        const importedSongs =
            window.catalog?.songs;


        if (
            Array.isArray(importedSongs) &&
            importedSongs.length > 0
        ) {

            console.log(
                "Library source: window.catalog"
            );


            return window.catalog;

        }


        /*
         * Otherwise use the saved songs.json file.
         */

        console.log(
            "No imported catalog is active. Loading assets/data/songs.json."
        );


        let response;


        try {

            response =
                await fetch(
                    "assets/data/songs.json",
                    {
                        cache:
                            "no-store"
                    }
                );

        } catch (error) {

            throw new Error(
                "assets/data/songs.json could not be loaded. Run the website through Live Server instead of opening admin.html directly."
            );

        }


        if (!response.ok) {

            throw new Error(
                `assets/data/songs.json could not be loaded. Server returned ${response.status}.`
            );

        }


        let data;


        try {

            data =
                await response.json();

        } catch (error) {

            throw new Error(
                "assets/data/songs.json is not valid JSON."
            );

        }


        const songs =
            extractSongs(data);


        if (
            songs.length === 0
        ) {

            throw new Error(
                "The existing songs.json file contains no tracks."
            );

        }


        console.log(
            `Library source: assets/data/songs.json with ${songs.length.toLocaleString()} tracks.`
        );


        return data;

    }


    function extractSongs(source) {

        if (
            Array.isArray(source)
        ) {

            return source;

        }


        if (
            Array.isArray(
                source?.songs
            )
        ) {

            return source.songs;

        }


        if (
            typeof source?.export ===
            "function"
        ) {

            const exported =
                source.export();


            if (
                Array.isArray(exported)
            ) {

                return exported;

            }


            if (
                Array.isArray(
                    exported?.songs
                )
            ) {

                return exported.songs;

            }

        }


        return [];

    }


    function filterLibraryPreview() {

        if (!currentLibrary) {

            return;

        }


        const searchInput =
            document.getElementById(
                "librarySearch"
            );


        const query =
            String(
                searchInput?.value ||
                ""
            )
            .trim()
            .toLowerCase();


        const filteredPacks =

            query === ""

                ? currentLibrary.packs

                : currentLibrary.packs.filter(
                    pack => {

                        return [

                            pack.collection,
                            pack.series,
                            pack.pack,
                            pack.relativePath,
                            pack.folderPath

                        ]
                        .some(value =>

                            String(
                                value ||
                                ""
                            )
                            .toLowerCase()
                            .includes(query)

                        );

                    }
                );


        renderPreview(
            filteredPacks
        );

    }


    function renderPreview(packs) {

        const emptyMessage =
            document.getElementById(
                "libraryPreviewEmpty"
            );


        const table =
            document.getElementById(
                "libraryPreviewTable"
            );


        const tableBody =
            document.getElementById(
                "libraryPreviewBody"
            );


        const note =
            document.getElementById(
                "libraryPreviewNote"
            );


        if (!tableBody) {

            console.warn(
                "Admin V3 could not find #libraryPreviewBody."
            );

            return;

        }


        tableBody.replaceChildren();


        if (
            !Array.isArray(packs) ||
            packs.length === 0
        ) {

            if (table) {

                table.classList.add(
                    "d-none"
                );

            }


            if (emptyMessage) {

                emptyMessage.classList.remove(
                    "d-none"
                );

                emptyMessage.textContent =
                    "No packs match the current search.";

            }


            if (note) {

                note.classList.add(
                    "d-none"
                );

            }


            return;

        }


        if (emptyMessage) {

            emptyMessage.classList.add(
                "d-none"
            );

        }


        if (table) {

            table.classList.remove(
                "d-none"
            );

        }


        const fragment =
            document.createDocumentFragment();


        packs
            .slice(
                0,
                PREVIEW_LIMIT
            )
            .forEach(pack => {

                const row =
                    document.createElement(
                        "tr"
                    );


                addCell(
                    row,
                    pack.collection
                );


                addCell(
                    row,
                    pack.series ||
                    "—"
                );


                addCell(
                    row,
                    pack.pack
                );


                addCell(
                    row,
                    Number(
                        pack.trackCount ||
                        0
                    )
                    .toLocaleString()
                );


                const formats =
                    Array.isArray(
                        pack.formats
                    )
                        ? pack.formats
                        : [];


                addCell(
                    row,
                    formats.length > 0

                        ? formats.join(
                            ", "
                        )

                        : "—"
                );


                addCell(
                    row,
                    pack.downloads?.zip?.enabled

                        ? "ZIP assigned"

                        : "Not assigned"
                );


                fragment.appendChild(
                    row
                );

            });


        tableBody.appendChild(
            fragment
        );


        if (note) {

            note.classList.remove(
                "d-none"
            );


            note.textContent =

                packs.length > PREVIEW_LIMIT

                    ? `Showing the first ${PREVIEW_LIMIT.toLocaleString()} of ${packs.length.toLocaleString()} matching packs. Use search to narrow the results.`

                    : `Showing ${packs.length.toLocaleString()} detected pack${packs.length === 1 ? "" : "s"}.`;

        }

    }


    function addCell(
        row,
        value
    ) {

        const cell =
            document.createElement(
                "td"
            );


        cell.textContent =
            String(
                value ??
                ""
            );


        row.appendChild(
            cell
        );

    }


    function updateLibraryStatistics(
        statistics
    ) {

        const values =
            statistics ||
            {};


        setNumber(
            "libraryCollectionCount",
            values.collections
        );


        setNumber(
            "libraryFolderCount",
            values.folderNodes ??
            values.folders
        );


        setNumber(
            "libraryPackCount",
            values.packs
        );


        setNumber(
            "libraryTrackCount",
            values.tracks
        );

    }


    function downloadLibrary() {

        if (!currentLibrary) {

            setLibraryStatus(
                "Build the library before downloading library.json.",
                "warning"
            );

            return;

        }


        const json =
            JSON.stringify(
                currentLibrary,
                null,
                2
            );


        const blob =
            new Blob(
                [json],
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
            "library.json";


        document.body.appendChild(
            link
        );


        link.click();


        link.remove();


        window.setTimeout(
            () => {

                URL.revokeObjectURL(
                    url
                );

            },
            0
        );

    }


    function setLibraryStatus(
        message,
        type
    ) {

        const status =
            document.getElementById(
                "libraryStatus"
            );


        if (!status) {

            console.log(
                "Library status:",
                message
            );

            return;

        }


        status.className =
            `alert alert-${type || "dark"} border-0 mt-3 mb-0`;


        status.textContent =
            message;

    }


    function setBuildBusy(
        button,
        busy
    ) {

        if (!button) {

            return;

        }


        button.disabled =
            busy;


        button.textContent =

            busy

                ? "Building Library..."

                : "Build Library";

    }


    function setNumber(
        elementId,
        value
    ) {

        const element =
            document.getElementById(
                elementId
            );


        if (element) {

            element.textContent =
                Number(
                    value ||
                    0
                )
                .toLocaleString();

        }

    }


    function allowInterfacePaint() {

        return new Promise(resolve => {

            window.requestAnimationFrame(
                () => {

                    window.setTimeout(
                        resolve,
                        0
                    );

                }
            );

        });

    }

})(window);