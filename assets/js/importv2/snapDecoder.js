/**
 * TheLiveROOM Vault
 * Snap2HTML Decoder
 * Version 2.1
 *
 * Converts official Snap2HTML p([...]) records
 * into structured folder objects.
 */

class SnapDecoder {

    constructor(html) {

        this.html =
            String(html || "");

    }


    /**
     * Kept for compatibility with the current importer.
     */
    getFolderBlocks() {

        return this.getFolders();

    }


    /**
     * Decode all folders from the Snap2HTML SNAPDATA section.
     */
    getFolders() {

        const source =
            this.getSnapDataSection();

        const folders = [];

        const callPattern =
            /\bp\s*\(/g;

        let match;

        let recordId = 0;


        while (
            (
                match =
                    callPattern.exec(source)
            ) !== null
        ) {

            const arrayStart =
                this.findNextContentPosition(
                    source,
                    callPattern.lastIndex
                );


            if (
                source[arrayStart] !== "["
            ) {

                continue;

            }


            const arrayEnd =
                this.findArrayEnd(
                    source,
                    arrayStart
                );


            if (arrayEnd === -1) {

                throw new Error(
                    `Snap2HTML folder record ${recordId} was not closed correctly.`
                );

            }


            const recordText =
                source.slice(
                    arrayStart,
                    arrayEnd + 1
                );


            let record;


            try {

                record =
                    JSON.parse(
                        recordText
                    );

            } catch (error) {

                throw new Error(
                    `Snap2HTML folder record ${recordId} could not be decoded: ${error.message}`
                );

            }


            const folder =
                this.createFolderRecord(
                    record,
                    recordId
                );


            if (folder) {

                folders.push(
                    folder
                );

            }


            recordId += 1;

            callPattern.lastIndex =
                arrayEnd + 1;

        }


        if (folders.length === 0) {

            throw new Error(
                "No Snap2HTML folder records were found."
            );

        }


        return folders;

    }


    /**
     * Isolate the official SNAPDATA section to avoid matching
     * unrelated JavaScript from the Snap2HTML page.
     */
    getSnapDataSection() {

        const startMarker =
            "// [SNAPDATA]";

        const endMarker =
            "// [/SNAPDATA]";


        const start =
            this.html.indexOf(
                startMarker
            );

        const end =
            this.html.indexOf(
                endMarker
            );


        if (
            start !== -1 &&
            end !== -1 &&
            end > start
        ) {

            return this.html.slice(
                start + startMarker.length,
                end
            );

        }


        return this.html;

    }


    /**
     * Convert one Snap2HTML array into a folder object.
     */
    createFolderRecord(
        record,
        id
    ) {

        if (
            !Array.isArray(record) ||
            record.length < 3
        ) {

            return null;

        }


        const name =
            this.extractEntryName(
                record[0]
            );


        const parsedParentId =
            Number(record[1]);


        const parentId =
            Number.isFinite(
                parsedParentId
            )
                ? parsedParentId
                : -1;


        const childIds =
            this.extractChildIds(
                record[2]
            );


        const files = [];


        for (
            let index = 3;
            index < record.length;
            index += 1
        ) {

            const item =
                record[index];


            if (
                typeof item !== "string"
            ) {

                continue;

            }


            const filename =
                this.extractEntryName(
                    item
                );


            if (
                !this.isSupportedAudioFile(
                    filename
                )
            ) {

                continue;

            }


            const metadataParts =
                item.split("*");


            files.push({

                name: filename,

                raw: item,

                sizeToken:
                    metadataParts[1] || "",

                dateToken:
                    metadataParts[2] || ""

            });

        }


        return {

            id,

            name,

            parentId,

            childIds,

            files

        };

    }


    /**
     * Extract the visible folder or filename before
     * Snap2HTML's * metadata separators.
     */
    extractEntryName(value) {

        if (
            typeof value !== "string"
        ) {

            return "";

        }


        return value
            .split("*")[0]
            .trim();

    }


    extractChildIds(value) {

        if (
            typeof value !== "string" ||
            value.trim() === ""
        ) {

            return [];

        }


        return value
            .split("*")
            .map(item =>
                Number(item)
            )
            .filter(item =>
                Number.isFinite(item)
            );

    }


    isSupportedAudioFile(filename) {

        return /\.(mp3|flac)$/i.test(
            filename
        );

    }


    findNextContentPosition(
        source,
        start
    ) {

        let index =
            start;


        while (
            index < source.length &&
            /\s/.test(source[index])
        ) {

            index += 1;

        }


        return index;

    }


    /**
     * Find the matching ] while respecting quoted text,
     * escaped characters, nested arrays, and objects.
     */
    findArrayEnd(
        source,
        start
    ) {

        let depth =
            0;

        let insideString =
            false;

        let escaped =
            false;


        for (
            let index = start;
            index < source.length;
            index += 1
        ) {

            const character =
                source[index];


            if (insideString) {

                if (escaped) {

                    escaped =
                        false;

                    continue;

                }


                if (
                    character === "\\"
                ) {

                    escaped =
                        true;

                    continue;

                }


                if (
                    character === "\""
                ) {

                    insideString =
                        false;

                }


                continue;

            }


            if (
                character === "\""
            ) {

                insideString =
                    true;

                continue;

            }


            if (
                character === "["
            ) {

                depth += 1;

                continue;

            }


            if (
                character === "]"
            ) {

                depth -= 1;


                if (depth === 0) {

                    return index;

                }

            }

        }


        return -1;

    }

}