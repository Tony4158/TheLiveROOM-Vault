class MetadataParser {

    static parse(filename) {

        const song = new Song();

        song.filename = filename;

        // Extension
        const ext = filename.split(".").pop().toLowerCase();

        song.extension = ext;

        // Remove extension
        let name = filename.replace(/\.[^/.]+$/, "");

        // Remove track number
        name = name.replace(/^\d+\s*-\s*/, "");

        // Detect version inside ()
        const versionMatch = name.match(/\((.*?)\)/);

        if (versionMatch) {

            song.version = versionMatch[1].trim();

            name = name.replace(versionMatch[0], "").trim();

        }

        // Artist - Title
        const parts = name.split(" - ");

        if (parts.length >= 2) {

            song.artist = parts.shift().trim();

            song.title = parts.join(" - ").trim();

        }
        else {

            song.title = name;

        }

        return song;

    }

}