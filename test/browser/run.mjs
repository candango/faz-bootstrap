// Usage: node test/browser/run.mjs [chromium|firefox] [part of a check name]
// Here Chromium is the one of the system, and FAZ_CHROMIUM changes the path. In
// CI both browsers come from "playwright-core install". A Firefox installed in
// another folder needs PLAYWRIGHT_BROWSERS_PATH.
import { chromium, firefox } from "playwright-core";
import { checks } from "./checks.mjs";
import { serve } from "./server.mjs";

const engines = {
    chromium: () => chromium.launch({
        executablePath: process.env.FAZ_CHROMIUM
            ?? (process.env.CI ? undefined : "/usr/bin/chromium-browser"),
    }),
    firefox: () => firefox.launch(),
};

const wanted = process.argv.slice(2);
const names = Object.keys(engines).filter(name => wanted.includes(name));
const filter = wanted.find(word => !(word in engines)) ?? "";
const selected = Object.entries(checks).filter(([name]) => name.includes(filter));
if (selected.length === 0) {
    console.error(`No check has "${filter}" in its name.`);
    process.exit(1);
}
const server = await serve();

async function runCheck(browser, check) {
    const context = await browser.newContext({ baseURL: server.url });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    let allow;
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
        if (message.type() === "error" && !allow?.test(message.text())) errors.push(`${message.text()} ${message.location().url}`);
    });
    const goto = (path, options = {}) => {
        allow = options.allow;
        return page.goto(path);
    };
    // Two frames: the setup of the tags ran, and the browser drew the result.
    const drawn = () => page.evaluate(() => new Promise(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))));
    // Opens a page with this html. The styles load in the order of the list.
    const show = async (html, { styles = ["vendor/css/bootstrap.min", "css/faz-bs"], scripts = ["js/faz-bs"] } = {}) => {
        await page.route("**/check", route => route.fulfill({ contentType: "text/html", body: `<!doctype html>
            <meta charset="utf-8"><link rel="icon" href="data:,">
            ${styles.map(name => `<link rel="stylesheet" href="/dist/${name}.css">`).join("")}
            <body>${html}${scripts.map(name => `<script type="module" src="/dist/${name}.js"></script>`).join("")}</body>` }));
        await goto("/check");
        await drawn();
    };
    try {
        await check({ page, goto, show, drawn });
        if (errors.length > 0) throw new Error(`page errors: ${errors.join(" | ")}`);
    } finally {
        await context.close();
    }
}

async function runEngine(name) {
    const browser = await engines[name]();
    const queue = [...selected];
    let failed = 0;
    const worker = async () => {
        for (let next = queue.shift(); next; next = queue.shift()) {
            try {
                await runCheck(browser, next[1]);
            } catch (error) {
                failed += 1;
                console.log(`FAIL ${name}: ${next[0]}\n    ${error.message.split("\n").slice(0, 14).join("\n    ")}`);
            }
        }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
    console.log(`${name} ${browser.version()}: ${selected.length - failed} of ${selected.length} passed`);
    await browser.close();
    return failed;
}

const failures = await Promise.all((names.length > 0 ? names : Object.keys(engines)).map(runEngine));
server.close();
process.exit(failures.some(count => count > 0) ? 1 : 0);
