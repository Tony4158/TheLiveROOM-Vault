class Catalog {

    constructor() {

        this.songs = [];

    }

    add(song) {

        this.songs.push(song);

    }

    totalSongs() {

        return this.songs.length;

    }

    export() {

        return {

            version: "2.0",

            generated: new Date().toISOString(),

            totalSongs: this.totalSongs(),

            pricing: {

                MP3: 30,

                FLAC: 50,

                "Remix Services": 60

            },

            songs: this.songs

        };

    }

}