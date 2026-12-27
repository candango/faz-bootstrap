// Builds the showcase and the probe in memory and serves them.
import { build } from "esbuild";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { compile } from "sass";
import { readyBuild } from "../../bundles.mjs";
import { showcase } from "../../showcase.mjs";

const root = new URL("../..", import.meta.url).pathname;
const read = path => readFileSync(join(root, path));
const css = path => compile(join(root, path), { loadPaths: [join(root, "stylesheets")] }).css;

const types = {
    ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".png": "image/png",
};

async function bundles() {
    const common = { ...readyBuild, absWorkingDir: root, write: false, outdir: "/dist", logLevel: "error" };
    const built = await Promise.all([
        // The pages load these as plain scripts.
        build({ ...common, format: "iife", entryPoints: showcase.filter(({ in: path }) => !path.endsWith(".css")) }),
        // The ready file, for the pages written by the checks.
        build(common),
        build({ ...common, entryPoints: { probe: "test/fixtures/probe.tsx" } }),
    ]);
    return new Map(built.flatMap(({ outputFiles }) => outputFiles).map(file => [file.path, file.contents]));
}

export async function serve() {
    const files = await bundles();
    files.set("/dist/css/faz-bs.css", css("stylesheets/faz.scss"));
    files.set("/dist/css/showcase.css", css("stylesheets/showcase.scss"));
    files.set("/dist/probe.css", css("test/fixtures/probe.scss"));
    files.set("/dist/vendor/css/bootstrap.min.css", read("node_modules/bootstrap/dist/css/bootstrap.min.css"));
    files.set("/dist/img/faz_square.png", read("img/faz_square.png"));

    const server = createServer((request, response) => {
        const { pathname } = new URL(request.url, "http://localhost");
        let path = join("showcase", pathname);
        if (existsSync(join(root, path)) && statSync(join(root, path)).isDirectory()) path = join(path, "index.html");
        const content = files.get(pathname) ?? (existsSync(join(root, path)) ? read(path) : undefined);
        response.writeHead(content === undefined ? 404 : 200, {
            "Content-Type": types[extname(files.has(pathname) ? pathname : path)] ?? "text/plain",
        });
        response.end(content);
    });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
