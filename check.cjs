// check.js
const fs = require("fs");

const path = require("path");

function walk(dir) {
    for (const f of fs.readdirSync(dir)) {
        const p = path.join(dir, f);
        const s = fs.statSync(p);
        if (s.isDirectory()) walk(p); else if (p.endsWith(".js")) {
            try {
                new Function(fs.readFileSync(p, "utf8"));
                console.log("OK ", p);
            } catch (e) {
                console.log("BAD", p);
                console.log(e.message);
            }
        }
    }
}

walk(".");