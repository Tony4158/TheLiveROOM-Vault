/**
 * TheLiveROOM Vault
 * Catalog Builder
 * Version 2.1
 *
 * Collection:
 * First folder beneath the Snap2HTML root folder.
 *
 * Pack:
 * Remaining folder path beneath the Collection.
 */

class CatalogBuilder {

    constructor(catalog) {

        this.catalog =
            catalog;

        this.tree =
            new FolderTree();

    }


    build(folderBlocks) {

        if (
            !Array.isArray(
                folderBlocks
            )
        ) {

            throw new Error(
                "The decoded folder list is invalid."
            );

        }


        const folderMap =
            new Map();


        folderBlocks.forEach(folder => {

            if (
                folder &&
                Number.isFinite(folder.id)
            ) {

                folderMap.set(
                    folder.id,
                    folder
                );

            }

        });


        folderBlocks.forEach(folder => {

            if (
                !folder ||
                !Array.isArray(folder.files) ||
                folder.files.length === 0
            ) {

                return;

            }


            const hierarchy =
                this.getFolderHierarchy(
                    folder,
                    folderMap
                );


            /*
             * Hierarchy example:
             *
             * Audio DB
             * └── 12 inch remix collections
             *     └── Ultimix Vol 330
             *
             * Collection:
             * 12 inch remix collections
             *
             * Pack:
             * Ultimix Vol 330
             */

            const collection =
                hierarchy.length > 1

                    ? hierarchy[1]

                    : "Uncategorized";


            const packParts =
                hierarchy.slice(2);


            const pack =
                packParts.length > 0

                    ? packParts.join(" / ")

                    : collection;


            const packName =
                packParts.length > 0

                    ? packParts[
                        packParts.length - 1
                    ]

                    : collection;


            const folderPath =
                hierarchy.join(" / ");


            folder.files.forEach(file => {

                const filename =

                    typeof file === "string"

                        ? file

                        : file.name;


                if (!filename) {

                    return;

                }


                const song =
                    MetadataParser.parse(
                        filename
                    );


                song.collection =
                    collection;


                /*
                 * The full relative Pack path is used so that
                 * repeated folders such as CD1 and CD2 do not
                 * merge into one unrelated Pack.
                 */

                song.pack =
                    pack;


                /*
                 * The final folder name is also preserved for
                 * future display improvements.
                 */

                song.packName =
                    packName;


                song.folderPath =
                    folderPath;


                song.folderId =
                    folder.id;


                song.price =
                    getPrice(song);


                this.tree.add(
                    collection,
                    pack
                );


                this.catalog.add(
                    song
                );

            });

        });


        return this.catalog;

    }


    /**
     * Walk upward through parent IDs and construct the
     * complete folder hierarchy.
     */
    getFolderHierarchy(
        folder,
        folderMap
    ) {

        const hierarchy =
            [];

        const visited =
            new Set();

        let current =
            folder;


        while (current) {

            if (
                visited.has(
                    current.id
                )
            ) {

                console.warn(
                    "A circular folder relationship was detected:",
                    current
                );

                break;

            }


            visited.add(
                current.id
            );


            if (current.name) {

                hierarchy.unshift(
                    current.name
                );

            }


            if (
                current.parentId < 0
            ) {

                break;

            }


            current =
                folderMap.get(
                    current.parentId
                );

        }


        return hierarchy;

    }

}