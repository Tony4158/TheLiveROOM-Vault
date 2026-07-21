/**
 * TheLiveROOM Vault
 * Folder Tree
 * Version 2.1
 */

class FolderTree {

    constructor() {

        /*
         * Sets prevent the same Pack from being added
         * once for every song.
         */

        this.collections =
            new Map();

    }


    add(
        collection,
        pack
    ) {

        const cleanCollection =
            String(
                collection || ""
            ).trim();

        const cleanPack =
            String(
                pack || ""
            ).trim();


        if (!cleanCollection) {

            return;

        }


        if (
            !this.collections.has(
                cleanCollection
            )
        ) {

            this.collections.set(
                cleanCollection,
                new Set()
            );

        }


        if (cleanPack) {

            this.collections
                .get(cleanCollection)
                .add(cleanPack);

        }

    }


    getCollections() {

        return Array
            .from(
                this.collections.keys()
            )
            .sort(
                FolderTree.compareText
            );

    }


    getPacks(collection) {

        const packs =
            this.collections.get(
                collection
            );


        if (!packs) {

            return [];

        }


        return Array
            .from(packs)
            .sort(
                FolderTree.compareText
            );

    }


    toObject() {

        const result =
            {};


        this.getCollections()
            .forEach(collection => {

                result[collection] =
                    this.getPacks(
                        collection
                    );

            });


        return result;

    }


    static compareText(
        first,
        second
    ) {

        return first.localeCompare(

            second,

            undefined,

            {
                numeric: true,
                sensitivity: "base"
            }

        );

    }

}