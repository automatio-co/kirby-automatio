// Writes index.js and index.css from the panel in lib/automatio/resources and tools/view.js.
import { readFileSync, writeFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const write = (path, text) => writeFileSync(new URL(`../${path}`, import.meta.url), text);
write("index.css", read("lib/automatio/resources/desk.css"));
write("index.js", `// Made by tools/build.mjs. Change tools/view.js or the panel in automatio-co/automatio-php.\n${read("lib/automatio/resources/desk.js")}\n${read("tools/view.js")}`);
