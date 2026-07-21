class SnapReader {

    constructor(html) {

        this.html = html;

    }

    extractScript() {

        const scripts =
            this.html.match(
                /<script[\s\S]*?<\/script>/gi
            );

        if (!scripts) {

            throw new Error(
                "No scripts found."
            );

        }

        return scripts;

    }

}