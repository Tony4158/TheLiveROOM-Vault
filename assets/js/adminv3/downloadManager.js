"use strict";

/**
 * TheLiveROOM Vault
 * Download Manager
 * Version 1.0
 *
 * Only edited pack settings are stored in localStorage.
 * The complete library remains in memory and can be exported
 * as an updated library.json file.
 */

(function initializeDownloadManagerModule(window) {

    const STORAGE_KEY =
        "theliveroom-vault-download-overrides-v1";

    const LIST_LIMIT =
        300;


    let elements =
        {};

    let workingLibrary =
        null;

    let originalLibrary =
        null;

    let selectedPackId =
        "";

    let filteredPacks =
        [];

    let overrides =
        loadOverrides();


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

        cacheElements();

        bindEvents();

        setControlsEnabled(
            false
        );


        window.addEventListener(
            "libraryReady",
            event => {

                const library =
                    event?.detail;


                if (library) {

                    setLibrary(
                        library,
                        "newly built library"
                    );

                }

            }
        );


        setManagerStatus(
            "Download Manager is ready. Build a library or load assets/data/library.json.",
            "dark"
        );


        /*
         * Automatically attempt to load the published library.
         * A missing file is ignored during the first silent attempt.
         */

        loadPublishedLibrary(
            true
        );


        console.log(
            "Download Manager initialized successfully."
        );

    }


    function cacheElements() {

        elements.managerStatus =
            document.getElementById(
                "downloadManagerStatus"
            );

        elements.loadPublishedButton =
            document.getElementById(
                "loadPublishedLibraryBtn"
            );

        elements.fileInput =
            document.getElementById(
                "libraryFileInput"
            );

        elements.exportButton =
            document.getElementById(
                "exportManagedLibraryBtn"
            );

        elements.clearChangesButton =
            document.getElementById(
                "clearDownloadChangesBtn"
            );

        elements.searchInput =
            document.getElementById(
                "dmSearch"
            );

        elements.collectionFilter =
            document.getElementById(
                "dmCollectionFilter"
            );

        elements.statusFilter =
            document.getElementById(
                "dmStatusFilter"
            );

        elements.downloadFilter =
            document.getElementById(
                "dmDownloadFilter"
            );

        elements.packList =
            document.getElementById(
                "dmPackList"
            );

        elements.packListEmpty =
            document.getElementById(
                "dmPackListEmpty"
            );

        elements.packListNote =
            document.getElementById(
                "dmPackListNote"
            );

        elements.editorEmpty =
            document.getElementById(
                "dmEditorEmpty"
            );

        elements.editorPanel =
            document.getElementById(
                "dmEditorPanel"
            );

        elements.packTitle =
            document.getElementById(
                "dmPackTitle"
            );

        elements.packPath =
            document.getElementById(
                "dmPackPath"
            );

        elements.packTrackCount =
            document.getElementById(
                "dmPackTrackCount"
            );

        elements.packFormats =
            document.getElementById(
                "dmPackFormats"
            );

        elements.reviewAlert =
            document.getElementById(
                "dmReviewAlert"
            );

        elements.statusInput =
            document.getElementById(
                "dmStatus"
            );

        elements.zipEnabled =
            document.getElementById(
                "dmZipEnabled"
            );

        elements.zipProvider =
            document.getElementById(
                "dmZipProvider"
            );

        elements.zipUrl =
            document.getElementById(
                "dmZipUrl"
            );

        elements.zipPrice =
            document.getElementById(
                "dmZipPrice"
            );

        elements.zipCurrency =
            document.getElementById(
                "dmZipCurrency"
            );

        elements.individualEnabled =
            document.getElementById(
                "dmIndividualEnabled"
            );

        elements.individualProvider =
            document.getElementById(
                "dmIndividualProvider"
            );

        elements.individualBaseUrl =
            document.getElementById(
                "dmIndividualBaseUrl"
            );

        elements.notes =
            document.getElementById(
                "dmAdminNotes"
            );

        elements.saveButton =
            document.getElementById(
                "dmSavePackBtn"
            );

        elements.resetButton =
            document.getElementById(
                "dmResetPackBtn"
            );

    }


    function bindEvents() {

        elements.loadPublishedButton?.addEventListener(
            "click",
            () => {

                loadPublishedLibrary(
                    false
                );

            }
        );


        elements.fileInput?.addEventListener(
            "change",
            loadLibraryFromFile
        );


        elements.exportButton?.addEventListener(
            "click",
            exportManagedLibrary
        );


        elements.clearChangesButton?.addEventListener(
            "click",
            clearLocalChanges
        );


        elements.searchInput?.addEventListener(
            "input",
            applyFilters
        );


        elements.collectionFilter?.addEventListener(
            "change",
            applyFilters
        );


        elements.statusFilter?.addEventListener(
            "change",
            applyFilters
        );


        elements.downloadFilter?.addEventListener(
            "change",
            applyFilters
        );


        elements.packList?.addEventListener(
            "click",
            handlePackListClick
        );


        elements.saveButton?.addEventListener(
            "click",
            saveSelectedPack
        );


        elements.resetButton?.addEventListener(
            "click",
            resetSelectedPack
        );


        elements.zipEnabled?.addEventListener(
            "change",
            updateEditorAvailability
        );


        elements.individualEnabled?.addEventListener(
            "change",
            updateEditorAvailability
        );

    }


    async function loadPublishedLibrary(
        silent
    ) {

        setLoadBusy(
            true
        );


        if (!silent) {

            setManagerStatus(
                "Loading assets/data/library.json...",
                "info"
            );

        }


        try {

            const response =
                await fetch(
                    "assets/data/library.json",
                    {
                        cache:
                            "no-store"
                    }
                );


            if (!response.ok) {

                throw new Error(
                    `Server returned ${response.status}.`
                );

            }


            const library =
                await response.json();


            setLibrary(
                library,
                "assets/data/library.json"
            );

        } catch (error) {

            if (!silent) {

                setManagerStatus(
                    `library.json could not be loaded: ${error.message}`,
                    "warning"
                );

            }

        } finally {

            setLoadBusy(
                false
            );

        }

    }


    async function loadLibraryFromFile(
        event
    ) {

        const file =
            event?.target?.files?.[0];


        if (!file) {

            return;

        }


        try {

            setManagerStatus(
                `Reading ${file.name}...`,
                "info"
            );


            const text =
                await file.text();


            const library =
                JSON.parse(text);


            setLibrary(
                library,
                file.name
            );

        } catch (error) {

            setManagerStatus(
                `The selected library file is invalid: ${error.message}`,
                "danger"
            );

        } finally {

            event.target.value =
                "";

        }

    }


    function setLibrary(
        library,
        sourceName
    ) {

        validateLibrary(
            library
        );


        originalLibrary =
            cloneData(
                library
            );


        workingLibrary =
            cloneData(
                library
            );


        applySavedOverrides();


        selectedPackId =
            "";


        populateCollectionFilter();

        setControlsEnabled(
            true
        );

        updateManagerStatistics();

        applyFilters();

        clearEditor();


        window.managedVaultLibrary =
            workingLibrary;


        setManagerStatus(
            `${workingLibrary.packs.length.toLocaleString()} packs loaded from ${sourceName}.`,
            "success"
        );


        console.log(
            "Download Manager library loaded:",
            workingLibrary
        );

    }


    function validateLibrary(
        library
    ) {

        if (
            !library ||
            typeof library !== "object"
        ) {

            throw new Error(
                "The library must be a JSON object."
            );

        }


        if (
            !Array.isArray(
                library.packs
            )
        ) {

            throw new Error(
                "The library does not contain a packs array."
            );

        }


        if (
            library.packs.length === 0
        ) {

            throw new Error(
                "The library contains no packs."
            );

        }

    }


    function applySavedOverrides() {

        workingLibrary.packs.forEach(
            pack => {

                const override =
                    overrides[
                        pack.id
                    ];


                if (override) {

                    mergePackOverride(
                        pack,
                        override
                    );

                }

            }
        );

    }


    function mergePackOverride(
        pack,
        override
    ) {

        pack.status =
            normalizeStatus(
                override.status ||
                pack.status
            );


        pack.downloads =
            pack.downloads ||
            {};


        pack.downloads.zip =
            {

                enabled:
                    false,

                provider:
                    "",

                url:
                    "",

                price:
                    null,

                currency:
                    "PHP",

                ...(
                    pack.downloads.zip ||
                    {}
                ),

                ...(
                    override.downloads?.zip ||
                    {}
                )

            };


        pack.downloads.individual =
            {

                enabled:
                    true,

                provider:
                    "",

                baseUrl:
                    "",

                ...(
                    pack.downloads.individual ||
                    {}
                ),

                ...(
                    override.downloads?.individual ||
                    {}
                )

            };


        pack.admin =
            {

                ...(
                    pack.admin ||
                    {}
                ),

                ...(
                    override.admin ||
                    {}
                )

            };

    }


    function populateCollectionFilter() {

        if (
            !elements.collectionFilter
        ) {

            return;

        }


        const collections =
            Array.from(
                new Set(
                    workingLibrary.packs
                        .map(
                            pack =>
                                String(
                                    pack.collection ||
                                    "Uncategorized"
                                )
                        )
                )
            )
            .sort(
                naturalCompare
            );


        elements.collectionFilter
            .replaceChildren();


        addSelectOption(
            elements.collectionFilter,
            "",
            "All collections"
        );


        collections.forEach(
            collection => {

                addSelectOption(
                    elements.collectionFilter,
                    collection,
                    collection
                );

            }
        );

    }


    function addSelectOption(
        select,
        value,
        label
    ) {

        const option =
            document.createElement(
                "option"
            );


        option.value =
            value;

        option.textContent =
            label;


        select.appendChild(
            option
        );

    }


    function applyFilters() {

        if (!workingLibrary) {

            return;

        }


        const search =
            String(
                elements.searchInput?.value ||
                ""
            )
            .trim()
            .toLowerCase();


        const collection =
            elements.collectionFilter?.value ||
            "";


        const status =
            elements.statusFilter?.value ||
            "";


        const downloadState =
            elements.downloadFilter?.value ||
            "";


        filteredPacks =
            workingLibrary.packs.filter(
                pack => {

                    const matchesSearch =
                        !search ||

                        [

                            pack.collection,
                            pack.series,
                            pack.pack,
                            pack.relativePath,
                            pack.folderPath

                        ]
                        .some(
                            value =>

                                String(
                                    value ||
                                    ""
                                )
                                .toLowerCase()
                                .includes(
                                    search
                                )

                        );


                    const matchesCollection =
                        !collection ||

                        pack.collection ===
                        collection;


                    const matchesStatus =
                        !status ||

                        normalizeStatus(
                            pack.status
                        ) === status;


                    const zipConfigured =
                        isZipConfigured(
                            pack
                        );


                    const matchesDownloadState =
                        !downloadState ||

                        (
                            downloadState ===
                            "configured" &&

                            zipConfigured
                        ) ||

                        (
                            downloadState ===
                            "missing" &&

                            !zipConfigured
                        ) ||

                        (
                            downloadState ===
                            "enabled" &&

                            Boolean(
                                pack.downloads
                                    ?.zip
                                    ?.enabled
                            )
                        ) ||

                        (
                            downloadState ===
                            "disabled" &&

                            !Boolean(
                                pack.downloads
                                    ?.zip
                                    ?.enabled
                            )
                        );


                    return (
                        matchesSearch &&
                        matchesCollection &&
                        matchesStatus &&
                        matchesDownloadState
                    );

                }
            );


        renderPackList();

    }


    function renderPackList() {

        if (
            !elements.packList
        ) {

            return;

        }


        elements.packList
            .replaceChildren();


        if (
            filteredPacks.length === 0
        ) {

            elements.packListEmpty
                ?.classList
                .remove(
                    "d-none"
                );


            elements.packListNote
                ?.classList
                .add(
                    "d-none"
                );


            return;

        }


        elements.packListEmpty
            ?.classList
            .add(
                "d-none"
            );


        const fragment =
            document.createDocumentFragment();


        filteredPacks
            .slice(
                0,
                LIST_LIMIT
            )
            .forEach(
                pack => {

                    const button =
                        document.createElement(
                            "button"
                        );


                    button.type =
                        "button";


                    button.className =
                        "list-group-item list-group-item-action bg-dark text-light border-secondary";


                    button.dataset.packId =
                        pack.id;


                    if (
                        pack.id ===
                        selectedPackId
                    ) {

                        button.classList.add(
                            "active"
                        );

                    }


                    const topRow =
                        document.createElement(
                            "div"
                        );


                    topRow.className =
                        "d-flex justify-content-between align-items-start gap-2";


                    const name =
                        document.createElement(
                            "strong"
                        );


                    name.className =
                        "text-break";


                    name.textContent =
                        pack.pack ||
                        "Unnamed pack";


                    const badge =
                        document.createElement(
                            "span"
                        );


                    badge.className =
                        getPackBadgeClass(
                            pack
                        );


                    badge.textContent =
                        getPackBadgeText(
                            pack
                        );


                    topRow.append(
                        name,
                        badge
                    );


                    const path =
                        document.createElement(
                            "div"
                        );


                    path.className =
                        "small text-light-emphasis text-break mt-1";


                    path.textContent =
                        pack.relativePath ||
                        pack.folderPath ||
                        "";


                    const meta =
                        document.createElement(
                            "div"
                        );


                    meta.className =
                        "small mt-2";


                    meta.textContent =
                        `${Number(pack.trackCount || 0).toLocaleString()} tracks • ${normalizeStatus(pack.status)}`;


                    button.append(
                        topRow,
                        path,
                        meta
                    );


                    fragment.appendChild(
                        button
                    );

                }
            );


        elements.packList.appendChild(
            fragment
        );


        if (
            elements.packListNote
        ) {

            elements.packListNote
                .classList
                .remove(
                    "d-none"
                );


            elements.packListNote.textContent =

                filteredPacks.length >
                LIST_LIMIT

                    ? `Showing the first ${LIST_LIMIT.toLocaleString()} of ${filteredPacks.length.toLocaleString()} matching packs.`

                    : `Showing ${filteredPacks.length.toLocaleString()} matching pack${filteredPacks.length === 1 ? "" : "s"}.`;

        }

    }


    function handlePackListClick(
        event
    ) {

        const button =
            event.target.closest(
                "[data-pack-id]"
            );


        if (!button) {

            return;

        }


        selectPack(
            button.dataset.packId
        );

    }


    function selectPack(
        packId
    ) {

        const pack =
            findPack(
                packId
            );


        if (!pack) {

            return;

        }


        selectedPackId =
            pack.id;


        populateEditor(
            pack
        );


        renderPackList();

    }


    function populateEditor(
        pack
    ) {

        elements.editorEmpty
            ?.classList
            .add(
                "d-none"
            );


        elements.editorPanel
            ?.classList
            .remove(
                "d-none"
            );


        setText(
            elements.packTitle,
            pack.pack ||
            "Unnamed pack"
        );


        setText(
            elements.packPath,
            pack.folderPath ||
            pack.relativePath ||
            ""
        );


        setText(
            elements.packTrackCount,
            Number(
                pack.trackCount ||
                0
            )
            .toLocaleString()
        );


        setText(
            elements.packFormats,

            Array.isArray(
                pack.formats
            ) &&
            pack.formats.length > 0

                ? pack.formats.join(
                    ", "
                )

                : "—"
        );


        elements.statusInput.value =
            normalizeStatus(
                pack.status
            );


        const zip =
            pack.downloads?.zip ||
            {};


        elements.zipEnabled.checked =
            Boolean(
                zip.enabled
            );


        elements.zipProvider.value =
            zip.provider ||
            "";


        elements.zipUrl.value =
            zip.url ||
            "";


        elements.zipPrice.value =

            zip.price === null ||
            zip.price === undefined

                ? ""

                : String(
                    zip.price
                );


        elements.zipCurrency.value =
            zip.currency ||
            "PHP";


        const individual =
            pack.downloads
                ?.individual ||
            {};


        elements.individualEnabled.checked =
            individual.enabled !==
            false;


        elements.individualProvider.value =
            individual.provider ||
            "";


        elements.individualBaseUrl.value =
            individual.baseUrl ||
            "";


        elements.notes.value =
            pack.admin?.notes ||
            "";


        showReviewAlert(
            pack
        );


        updateEditorAvailability();

    }


    function showReviewAlert(
        pack
    ) {

        if (
            !elements.reviewAlert
        ) {

            return;

        }


        const warnings =
            [];


        if (
            /[\uF000-\uF8FF]/.test(
                String(
                    pack.pack ||
                    ""
                )
            )
        ) {

            warnings.push(
                "The pack name contains a private-use character."
            );

        }


        if (
            /^new folder$/i.test(
                String(
                    pack.pack ||
                    ""
                )
                .trim()
            )
        ) {

            warnings.push(
                "The pack still uses the generic name “New folder”."
            );

        }


        if (
            warnings.length === 0
        ) {

            elements.reviewAlert
                .classList
                .add(
                    "d-none"
                );


            elements.reviewAlert.textContent =
                "";


            return;

        }


        elements.reviewAlert
            .classList
            .remove(
                "d-none"
            );


        elements.reviewAlert.textContent =
            warnings.join(
                " "
            );

    }


    function updateEditorAvailability() {

        const zipEnabled =
            Boolean(
                elements.zipEnabled
                    ?.checked
            );


        [

            elements.zipProvider,
            elements.zipUrl,
            elements.zipPrice,
            elements.zipCurrency

        ]
        .forEach(
            element => {

                if (element) {

                    element.disabled =
                        !zipEnabled;

                }

            }
        );


        const individualEnabled =
            Boolean(
                elements.individualEnabled
                    ?.checked
            );


        [

            elements.individualProvider,
            elements.individualBaseUrl

        ]
        .forEach(
            element => {

                if (element) {

                    element.disabled =
                        !individualEnabled;

                }

            }
        );

    }


    function saveSelectedPack() {

        const pack =
            findPack(
                selectedPackId
            );


        if (!pack) {

            setManagerStatus(
                "Select a pack before saving download settings.",
                "warning"
            );


            return;

        }


        try {

            const settings =
                readEditorSettings();


            validateEditorSettings(
                settings
            );


            mergePackOverride(
                pack,
                settings
            );


            overrides[
                pack.id
            ] =
                cloneData(
                    settings
                );


            saveOverrides(
                overrides
            );


            updateManagerStatistics();

            applyFilters();

            populateEditor(
                pack
            );


            setManagerStatus(
                `Saved download settings for “${pack.pack}”.`,
                "success"
            );

        } catch (error) {

            setManagerStatus(
                error.message,
                "danger"
            );

        }

    }


    function readEditorSettings() {

        const priceText =
            String(
                elements.zipPrice
                    ?.value ||
                ""
            )
            .trim();


        return {

            status:
                normalizeStatus(
                    elements.statusInput
                        ?.value
                ),

            downloads: {

                zip: {

                    enabled:
                        Boolean(
                            elements.zipEnabled
                                ?.checked
                        ),

                    provider:
                        String(
                            elements.zipProvider
                                ?.value ||
                            ""
                        )
                        .trim(),

                    url:
                        String(
                            elements.zipUrl
                                ?.value ||
                            ""
                        )
                        .trim(),

                    price:
                        priceText === ""

                            ? null

                            : Number(
                                priceText
                            ),

                    currency:
                        String(
                            elements.zipCurrency
                                ?.value ||
                            "PHP"
                        )
                        .trim()

                },

                individual: {

                    enabled:
                        Boolean(
                            elements.individualEnabled
                                ?.checked
                        ),

                    provider:
                        String(
                            elements.individualProvider
                                ?.value ||
                            ""
                        )
                        .trim(),

                    baseUrl:
                        String(
                            elements.individualBaseUrl
                                ?.value ||
                            ""
                        )
                        .trim()

                }

            },

            admin: {

                notes:
                    String(
                        elements.notes
                            ?.value ||
                        ""
                    )
                    .trim(),

                updatedAt:
                    new Date()
                        .toISOString()

            }

        };

    }


    function validateEditorSettings(
        settings
    ) {

        const zip =
            settings.downloads.zip;


        if (zip.enabled) {

            if (!zip.provider) {

                throw new Error(
                    "Select a ZIP download provider."
                );

            }


            if (!zip.url) {

                throw new Error(
                    "Enter the ZIP download URL."
                );

            }


            if (
                !isValidHttpUrl(
                    zip.url
                )
            ) {

                throw new Error(
                    "The ZIP URL must begin with http:// or https://."
                );

            }


            if (
                zip.price !== null &&
                (
                    !Number.isFinite(
                        zip.price
                    ) ||

                    zip.price < 0
                )
            ) {

                throw new Error(
                    "ZIP price must be zero or a positive number."
                );

            }

        }


        const individual =
            settings.downloads
                .individual;


        if (
            individual.enabled &&
            individual.baseUrl &&
            !isValidHttpUrl(
                individual.baseUrl
            )
        ) {

            throw new Error(
                "The individual-track base URL must begin with http:// or https://."
            );

        }

    }


    function resetSelectedPack() {

        const pack =
            findPack(
                selectedPackId
            );


        if (
            !pack ||
            !originalLibrary
        ) {

            return;

        }


        const originalPack =
            originalLibrary.packs.find(
                item =>
                    item.id ===
                    pack.id
            );


        if (!originalPack) {

            return;

        }


        delete overrides[
            pack.id
        ];


        saveOverrides(
            overrides
        );


        const index =
            workingLibrary.packs
                .findIndex(
                    item =>
                        item.id ===
                        pack.id
                );


        workingLibrary.packs[
            index
        ] =
            cloneData(
                originalPack
            );


        selectedPackId =
            originalPack.id;


        populateEditor(
            workingLibrary.packs[
                index
            ]
        );


        updateManagerStatistics();

        applyFilters();


        setManagerStatus(
            `Local changes were reset for “${pack.pack}”.`,
            "info"
        );

    }


    function clearLocalChanges() {

        const confirmed =
            window.confirm(
                "Clear all locally saved Download Manager changes? This cannot be undone."
            );


        if (!confirmed) {

            return;

        }


        overrides =
            {};


        localStorage.removeItem(
            STORAGE_KEY
        );


        if (
            originalLibrary
        ) {

            workingLibrary =
                cloneData(
                    originalLibrary
                );


            selectedPackId =
                "";


            updateManagerStatistics();

            applyFilters();

            clearEditor();

        }


        setManagerStatus(
            "All locally saved Download Manager changes were cleared.",
            "info"
        );

    }


    function exportManagedLibrary() {

        if (!workingLibrary) {

            setManagerStatus(
                "Load or build a library before exporting.",
                "warning"
            );


            return;

        }


        const exportData =
            cloneData(
                workingLibrary
            );


        exportData.lastModified =
            new Date()
                .toISOString();


        exportData.downloadStatistics =
            calculateDownloadStatistics();


        downloadJson(
            exportData,
            "library.json"
        );


        setManagerStatus(
            "Updated library.json was downloaded successfully.",
            "success"
        );

    }


    function updateManagerStatistics() {

        const statistics =
            calculateDownloadStatistics();


        setNumber(
            "dmTotalPacks",
            statistics.totalPacks
        );


        setNumber(
            "dmPublishedPacks",
            statistics.publishedPacks
        );


        setNumber(
            "dmZipConfigured",
            statistics.zipConfigured
        );


        setNumber(
            "dmNeedsSetup",
            statistics.needsSetup
        );

    }


    function calculateDownloadStatistics() {

        const packs =
            workingLibrary?.packs ||
            [];


        const publishedPacks =
            packs.filter(
                pack =>

                    normalizeStatus(
                        pack.status
                    ) ===
                    "published"
            )
            .length;


        const zipConfigured =
            packs.filter(
                isZipConfigured
            )
            .length;


        return {

            totalPacks:
                packs.length,

            publishedPacks,

            zipConfigured,

            needsSetup:
                packs.length -
                zipConfigured,

            hiddenPacks:
                packs.filter(
                    pack =>

                        normalizeStatus(
                            pack.status
                        ) ===
                        "hidden"
                )
                .length,

            draftPacks:
                packs.filter(
                    pack =>

                        normalizeStatus(
                            pack.status
                        ) ===
                        "draft"
                )
                .length

        };

    }


    function isZipConfigured(
        pack
    ) {

        const zip =
            pack.downloads?.zip ||
            {};


        return Boolean(

            zip.enabled &&

            String(
                zip.provider ||
                ""
            )
            .trim() &&

            String(
                zip.url ||
                ""
            )
            .trim()

        );

    }


    function getPackBadgeText(
        pack
    ) {

        if (
            isZipConfigured(
                pack
            )
        ) {

            return "ZIP ready";

        }


        if (
            pack.downloads
                ?.zip
                ?.enabled
        ) {

            return "Incomplete";

        }


        return "No ZIP";

    }


    function getPackBadgeClass(
        pack
    ) {

        if (
            isZipConfigured(
                pack
            )
        ) {

            return "badge text-bg-success flex-shrink-0";

        }


        if (
            pack.downloads
                ?.zip
                ?.enabled
        ) {

            return "badge text-bg-warning flex-shrink-0";

        }


        return "badge text-bg-secondary flex-shrink-0";

    }


    function normalizeStatus(
        value
    ) {

        const status =
            String(
                value ||
                "draft"
            )
            .trim()
            .toLowerCase();


        return [

            "draft",
            "published",
            "hidden"

        ]
        .includes(
            status
        )

            ? status

            : "draft";

    }


    function findPack(
        packId
    ) {

        return workingLibrary
            ?.packs
            ?.find(
                pack =>
                    pack.id ===
                    packId
            ) ||
            null;

    }


    function clearEditor() {

        elements.editorPanel
            ?.classList
            .add(
                "d-none"
            );


        elements.editorEmpty
            ?.classList
            .remove(
                "d-none"
            );

    }


    function setControlsEnabled(
        enabled
    ) {

        [

            elements.exportButton,
            elements.clearChangesButton,
            elements.searchInput,
            elements.collectionFilter,
            elements.statusFilter,
            elements.downloadFilter

        ]
        .forEach(
            element => {

                if (element) {

                    element.disabled =
                        !enabled;

                }

            }
        );

    }


    function setLoadBusy(
        busy
    ) {

        if (
            !elements.loadPublishedButton
        ) {

            return;

        }


        elements.loadPublishedButton.disabled =
            busy;


        elements.loadPublishedButton.textContent =

            busy

                ? "Loading..."

                : "Load assets/data/library.json";

    }


    function setManagerStatus(
        message,
        type
    ) {

        if (
            !elements.managerStatus
        ) {

            console.log(
                "Download Manager:",
                message
            );


            return;

        }


        elements.managerStatus.className =
            `alert alert-${type || "dark"} border-0 mt-3 mb-0`;


        elements.managerStatus.textContent =
            message;

    }


    function loadOverrides() {

        try {

            const stored =
                localStorage.getItem(
                    STORAGE_KEY
                );


            return stored

                ? JSON.parse(
                    stored
                )

                : {};

        } catch (error) {

            console.warn(
                "Download Manager overrides could not be loaded:",
                error
            );


            return {};

        }

    }


    function saveOverrides(
        data
    ) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(
                    data
                )
            );

        } catch (error) {

            throw new Error(
                "The browser could not save the local changes. Export library.json now or clear old browser storage."
            );

        }

    }


    function cloneData(
        data
    ) {

        if (
            typeof structuredClone ===
            "function"
        ) {

            return structuredClone(
                data
            );

        }


        return JSON.parse(
            JSON.stringify(
                data
            )
        );

    }


    function isValidHttpUrl(
        value
    ) {

        try {

            const url =
                new URL(
                    value
                );


            return (
                url.protocol ===
                "http:" ||

                url.protocol ===
                "https:"
            );

        } catch (error) {

            return false;

        }

    }


    function naturalCompare(
        first,
        second
    ) {

        return String(
            first ||
            ""
        )
        .localeCompare(
            String(
                second ||
                ""
            ),
            undefined,
            {
                sensitivity:
                    "base",

                numeric:
                    true
            }
        );

    }


    function setText(
        element,
        value
    ) {

        if (element) {

            element.textContent =
                String(
                    value ??
                    ""
                );

        }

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


    function downloadJson(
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


        window.setTimeout(
            () => {

                URL.revokeObjectURL(
                    url
                );

            },
            0
        );

    }

})(window);