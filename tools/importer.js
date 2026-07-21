const fs = require("fs");
const path = require("path");

const SnapParser = require("./parser");

const html = fs.readFileSync(
    path.join(__dirname, "Audio DB.html"),
    "utf8"
);

const parser = new SnapParser(html);

const loadDataCode = parser.extractLoadData();

const dirs = [];

function p(data){
    dirs.push(data);
}

// Execute loadData()
try {

    eval(loadDataCode);

    loadData();

}
catch (err){

    console.log(err);

    console.log(
        err.stack
    );

}

console.log("Directories:", dirs.length);

console.log(dirs[0]);

console.log(dirs[1]);

console.log(dirs[1799]);