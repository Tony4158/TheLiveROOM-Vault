const PRICE_RULES = {

    MP3: 30,

    FLAC: 50,

    "Remix Services": 60

};

function getPrice(song){

    if(song.extension==="flac"){

        return PRICE_RULES.FLAC;

    }

    if(song.collection==="Remix Services"){

        return PRICE_RULES["Remix Services"];

    }

    return PRICE_RULES.MP3;

}