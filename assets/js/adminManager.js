"use strict";


/*
========================================

TheLiveROOM Vault

Admin Pack Manager

Phase 8A.4.1

Reads songs.json

========================================
*/


let products = [];





document.addEventListener(
"DOMContentLoaded",
function(){


const button =
document.getElementById(
"scanPacksBtn"
);



if(button){


button.addEventListener(

"click",

scanPacks

);



console.log(
"Pack Scanner Ready"
);


}


});








async function scanPacks(){



try{


const response =

await fetch(
"assets/data/songs.json"
);



if(!response.ok){

throw new Error(
"songs.json not found"
);

}



const songs =

await response.json();



console.log(
"Songs loaded:",
songs.length
);




const packs =

[

...new Set(

songs

.filter(song=>{


const collection =

song.collection ||

"";



return collection

.toLowerCase()

.includes(
"remix"
);



})


.map(song=>{


return (

song.packName ||

song.pack ||

""

);


})


.filter(Boolean)


)

];





displayPacks(
packs
);



}

catch(error){


console.error(
error
);


alert(
"Unable to load songs.json"
);


}


}









function displayPacks(packs){


const container =

document.getElementById(
"packManager"
);



container.innerHTML="";





if(packs.length===0){


container.innerHTML=

`

<div class="alert alert-warning">

No Remix Service Packs Found

</div>

`;

return;


}







packs.forEach(pack=>{


const card =

document.createElement(
"div"
);



card.className =

"card bg-dark mb-3";



card.innerHTML =


`

<div class="card-body">


<h5 class="text-warning">

${pack}

</h5>



<label>

Price

</label>


<input

type="number"

class="form-control"

value="299"


>



<label class="mt-3">

Format

</label>


<select class="form-control">


<option>
MP3
</option>


<option>
FLAC
</option>


</select>



<button

class="btn btn-success mt-3"

>

Save Pack

</button>


</div>

`;




container.appendChild(
card
);



});



}