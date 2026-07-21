/**
 * TheLiveROOM Vault
 * Parser
 */

class SnapParser {

    constructor(html) {
        this.html = html;
    }

    extractLoadData() {

        const start = this.html.indexOf(
            "function loadData()"
        );

        if (start === -1) {
            throw new Error("loadData() not found.");
        }

        let braceCount = 0;
        let started = false;

        for (let i = start; i < this.html.length; i++) {

            const ch = this.html[i];

            if (ch === "{") {

                braceCount++;
                started = true;

            }

            else if (ch === "}") {

                braceCount--;

                if (started && braceCount === 0) {

                    return this.html.substring(
                        start,
                        i + 1
                    );

                }

            }

        }

        throw new Error(
            "Unable to extract loadData()."
        );

    }

}

module.exports = SnapParser;