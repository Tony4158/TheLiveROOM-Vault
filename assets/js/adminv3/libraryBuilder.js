"use strict";

/**
 * TheLiveROOM Vault
 * Library Builder
 * Version 3.1
 *
 * Creates a hierarchical library database from:
 * - window.catalog
 * - songs.json object with a songs array
 * - a direct array of songs
 */

(function exposeLibraryBuilder(window) {

    class VaultLibraryBuilder {

        constructor(source) {

            this.songs =
                this.extractSongs(source);

        }


        build() {

            if (
                !Array.isArray(this.songs) ||
                this.songs.length === 0
            ) {

                throw new Error(
                    "No songs are available for the Library Builder."
                );

            }


            const collectionMap =
                new Map();

            const packMap =
                new Map();


            this.songs.forEach(song => {

                if (
                    !song ||
                    typeof song !== "object"
                ) {

                    return;

                }


                const pathData =
                    this.normalizeSongPath(song);


                const collectionKey =
                    pathData.collection
                        .toLowerCase();


                let collectionNode =
                    collectionMap.get(
                        collectionKey
                    );


                if (!collectionNode) {

                    collectionNode =
                        this.createTreeNode(
                            pathData.collection,
                            "collection",
                            pathData.collection
                        );


                    collectionMap.set(
                        collectionKey,
                        collectionNode
                    );

                }


                collectionNode.trackCount +=
                    1;


                let currentNode =
                    collectionNode;


                pathData.relativeParts.forEach(
                    (
                        folderName,
                        folderIndex
                    ) => {

                        const childKey =
                            folderName
                                .toLowerCase();


                        let childNode =
                            currentNode.childrenMap.get(
                                childKey
                            );


                        const fullPath =
                            [
                                pathData.collection,
                                ...pathData.relativeParts.slice(
                                    0,
                                    folderIndex + 1
                                )
                            ]
                            .join(" / ");


                        if (!childNode) {

                            childNode =
                                this.createTreeNode(
                                    folderName,
                                    "folder",
                                    fullPath
                                );


                            currentNode.childrenMap.set(
                                childKey,
                                childNode
                            );


                            currentNode.children.push(
                                childNode
                            );

                        }


                        childNode.trackCount +=
                            1;


                        currentNode =
                            childNode;

                    }
                );


                currentNode.directTrackCount +=
                    1;


                const packKey =
                    pathData.folderPath
                        .toLowerCase();


                let pack =
                    packMap.get(
                        packKey
                    );


                if (!pack) {

                    pack = {

                        id:
                            this.createId(
                                "pack",
                                pathData.folderPath
                            ),

                        collection:
                            pathData.collection,

                        series:
                            pathData.series,

                        pack:
                            pathData.packName,

                        relativePath:
                            pathData.relativeParts.join(
                                " / "
                            ),

                        folderPath:
                            pathData.folderPath,

                        folderId:
                            song.folderId ?? null,

                        trackCount:
                            0,

                        formats:
                            new Set(),

                        pricing:
                            new Map(),

                        status:
                            "draft",

                        downloads: {

                            individual: {

                                enabled:
                                    true,

                                provider:
                                    "",

                                baseUrl:
                                    ""

                            },

                            zip: {

                                enabled:
                                    false,

                                provider:
                                    "",

                                url:
                                    "",

                                price:
                                    null

                            }

                        }

                    };


                    packMap.set(
                        packKey,
                        pack
                    );

                }


                pack.trackCount +=
                    1;


                const extension =
                    this.getExtension(song);


                if (extension) {

                    pack.formats.add(
                        extension
                    );

                }


                const price =
                    Number(song.price);


                if (
                    extension &&
                    Number.isFinite(price)
                ) {

                    if (
                        !pack.pricing.has(
                            extension
                        )
                    ) {

                        pack.pricing.set(
                            extension,
                            new Set()
                        );

                    }


                    pack.pricing
                        .get(extension)
                        .add(price);

                }

            });


            const collections =
                Array.from(
                    collectionMap.values()
                )
                .map(collection =>
                    this.finalizeTreeNode(
                        collection
                    )
                )
                .sort(
                    (
                        first,
                        second
                    ) =>
                        this.compare(
                            first.name,
                            second.name
                        )
                );


            const packs =
                Array.from(
                    packMap.values()
                )
                .map(pack =>
                    this.finalizePack(pack)
                )
                .sort(
                    (
                        first,
                        second
                    ) => {

                        const collectionComparison =
                            this.compare(
                                first.collection,
                                second.collection
                            );


                        if (
                            collectionComparison !== 0
                        ) {

                            return collectionComparison;

                        }


                        return this.compare(
                            first.relativePath,
                            second.relativePath
                        );

                    }
                );


            return {

                version:
                    "3.1",

                generated:
                    new Date().toISOString(),

                root:
                    this.detectRoot(),

                source:
                    "TheLiveROOM Vault songs catalog",

                statistics: {

                    collections:
                        collections.length,

                    folderNodes:
                        this.countTreeNodes(
                            collections
                        ),

                    series:
                        new Set(
                            packs
                                .filter(pack =>
                                    Boolean(pack.series)
                                )
                                .map(pack =>
                                    (
                                        pack.collection +
                                        "::" +
                                        pack.series
                                    )
                                    .toLowerCase()
                                )
                        )
                        .size,

                    packs:
                        packs.length,

                    tracks:
                        this.songs.length

                },

                collections,

                packs

            };

        }


        extractSongs(source) {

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


        normalizeSongPath(song) {

            const folderSegments =
                this.splitPath(
                    song.folderPath
                );


            let collection =
                this.clean(
                    song.collection
                );


            if (!collection) {

                collection =
                    folderSegments[1] ||
                    folderSegments[0] ||
                    "Uncategorized";

            }


            const collectionIndex =
                folderSegments.findIndex(
                    segment =>
                        this.sameText(
                            segment,
                            collection
                        )
                );


            let relativeParts =
                [];


            if (
                collectionIndex >= 0
            ) {

                relativeParts =
                    folderSegments.slice(
                        collectionIndex + 1
                    );

            } else {

                relativeParts =
                    this.splitPath(
                        song.pack
                    );

            }


            relativeParts =
                relativeParts
                    .map(part =>
                        this.clean(part)
                    )
                    .filter(Boolean);


            const declaredPackName =
                this.clean(
                    song.packName
                );


            if (
                relativeParts.length === 0 &&
                declaredPackName &&
                !this.sameText(
                    declaredPackName,
                    collection
                )
            ) {

                relativeParts =
                    [declaredPackName];

            }


            const packName =
                relativeParts[
                    relativeParts.length - 1
                ] ||
                declaredPackName ||
                collection;


            const series =
                relativeParts
                    .slice(
                        0,
                        -1
                    )
                    .join(" / ");


            const root =
                this.clean(
                    song.root
                ) ||
                folderSegments[0] ||
                "Audio DB";


            const folderPath =
                folderSegments.length > 0

                    ? folderSegments.join(
                        " / "
                    )

                    : [
                        root,
                        collection,
                        ...relativeParts
                    ]
                    .filter(Boolean)
                    .join(" / ");


            return {

                collection,

                relativeParts,

                packName,

                series,

                folderPath

            };

        }


        createTreeNode(
            name,
            type,
            fullPath
        ) {

            return {

                id:
                    this.createId(
                        "node",
                        fullPath
                    ),

                name,

                type,

                fullPath,

                trackCount:
                    0,

                directTrackCount:
                    0,

                children:
                    [],

                childrenMap:
                    new Map()

            };

        }


        finalizeTreeNode(node) {

            const children =
                node.children
                    .map(child =>
                        this.finalizeTreeNode(
                            child
                        )
                    )
                    .sort(
                        (
                            first,
                            second
                        ) =>
                            this.compare(
                                first.name,
                                second.name
                            )
                    );


            let type =
                node.type;


            if (
                type !== "collection"
            ) {

                type =
                    children.length > 0

                        ? "folder"

                        : "pack";

            }


            return {

                id:
                    node.id,

                name:
                    node.name,

                type,

                fullPath:
                    node.fullPath,

                trackCount:
                    node.trackCount,

                directTrackCount:
                    node.directTrackCount,

                children

            };

        }


        finalizePack(pack) {

            const trackPricing =
                {};


            pack.pricing.forEach(
                (
                    prices,
                    format
                ) => {

                    trackPricing[format] =
                        Array.from(prices)
                            .sort(
                                (
                                    first,
                                    second
                                ) =>
                                    first - second
                            );

                }
            );


            return {

                id:
                    pack.id,

                collection:
                    pack.collection,

                series:
                    pack.series,

                pack:
                    pack.pack,

                relativePath:
                    pack.relativePath,

                folderPath:
                    pack.folderPath,

                folderId:
                    pack.folderId,

                trackCount:
                    pack.trackCount,

                formats:
                    Array.from(
                        pack.formats
                    )
                    .sort(
                        (
                            first,
                            second
                        ) =>
                            this.compare(
                                first,
                                second
                            )
                    ),

                trackPricing,

                status:
                    pack.status,

                downloads:
                    pack.downloads

            };

        }


        getExtension(song) {

            const declaredExtension =
                this.clean(
                    song.extension
                )
                .replace(
                    /^\./,
                    ""
                )
                .toUpperCase();


            if (declaredExtension) {

                return declaredExtension;

            }


            const filename =
                this.clean(
                    song.filename ||
                    song.fileName
                );


            const match =
                filename.match(
                    /\.([a-z0-9]+)$/i
                );


            return match

                ? match[1].toUpperCase()

                : "";

        }


        splitPath(value) {

            return this.clean(value)
                .split(
                    /\s*(?:\/|\\)\s*/
                )
                .map(part =>
                    this.clean(part)
                )
                .filter(Boolean);

        }


        detectRoot() {

            for (
                const song of this.songs
            ) {

                const declaredRoot =
                    this.clean(
                        song?.root
                    );


                if (declaredRoot) {

                    return declaredRoot;

                }


                const folderParts =
                    this.splitPath(
                        song?.folderPath
                    );


                if (
                    folderParts.length > 0
                ) {

                    return folderParts[0];

                }

            }


            return "Audio DB";

        }


        countTreeNodes(collections) {

            let count =
                0;


            function walk(nodes) {

                nodes.forEach(node => {

                    count +=
                        1;


                    if (
                        Array.isArray(
                            node.children
                        ) &&
                        node.children.length > 0
                    ) {

                        walk(
                            node.children
                        );

                    }

                });

            }


            walk(collections);


            return count;

        }


        createId(
            prefix,
            value
        ) {

            return (
                prefix +
                "-" +
                this.hash(
                    String(value)
                        .toLowerCase()
                )
            );

        }


        hash(value) {

            let result =
                2166136261;


            for (
                let index = 0;
                index < value.length;
                index += 1
            ) {

                result ^=
                    value.charCodeAt(
                        index
                    );


                result =
                    Math.imul(
                        result,
                        16777619
                    );

            }


            return (
                result >>> 0
            )
            .toString(36);

        }


        clean(value) {

            return String(
                value ?? ""
            )
            .replace(
                /\s+/g,
                " "
            )
            .trim();

        }


        sameText(
            first,
            second
        ) {

            return String(first || "")
                .localeCompare(
                    String(second || ""),
                    undefined,
                    {
                        sensitivity:
                            "base"
                    }
                ) === 0;

        }


        compare(
            first,
            second
        ) {

            return String(first || "")
                .localeCompare(
                    String(second || ""),
                    undefined,
                    {
                        sensitivity:
                            "base",

                        numeric:
                            true
                    }
                );

        }

    }


    /*
     * Makes the class globally available to adminV3.js.
     */

    window.VaultLibraryBuilder =
        VaultLibraryBuilder;

})(window);