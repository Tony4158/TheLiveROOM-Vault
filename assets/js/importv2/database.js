/**
 * TheLiveROOM Vault
 * Database Builder
 */

class Database {

    constructor(catalog){

        this.catalog = catalog;

    }

    artists(){

        return [...new Set(

            this.catalog.songs
                .map(song => song.artist)
                .filter(Boolean)

        )].sort();

    }

    collections(){

        return [...new Set(

            this.catalog.songs
                .map(song => song.collection)
                .filter(Boolean)

        )].sort();

    }

    packs(){

        return [...new Set(

            this.catalog.songs
                .map(song => song.pack)
                .filter(Boolean)

        )].sort();

    }

    statistics(){

        return {

            songs:
                this.catalog.songs.length,

            artists:
                this.artists().length,

            collections:
                this.collections().length,

            packs:
                this.packs().length

        };

    }

}