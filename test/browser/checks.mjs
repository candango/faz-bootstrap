// Each check gets a page of its own, so they run at the same time. Never wait
// for a fixed time: wait for what the check needs, or for drawn().
import { deepEqual, equal, notEqual } from "node:assert/strict";
import { globSync } from "node:fs";
import { style } from "./read.mjs";
import { styleTags } from "./style-tags.mjs";

const root = new URL("../../showcase", import.meta.url).pathname;
const pages = globSync("**/*.html", { cwd: root, exclude: path => path === "dist" })
    .map(path => `/${path}`).sort();

export const checks = { ...styleTags };

// Where every tag is, whether it shows, and how tall the page is.
const layout = page => page.evaluate(() => [
    document.documentElement.scrollHeight,
    ...[...document.querySelectorAll("*")].filter(tag => tag.localName.startsWith("faz-")).map(tag => {
        const { x, y, width, height } = tag.getBoundingClientRect();
        return [tag.localName, tag.id.startsWith("_") ? "" : tag.id, ...[x, y, width, height].map(Math.round)].join(" ");
    }),
]);

// Holds the scripts of the components, which must be modules, and compares the page before and after.
async function nothingMoves({ page, drawn }, scripts, open) {
    let release;
    const held = new Promise(resolve => { release = resolve; });
    await page.route(scripts, async route => {
        await held;
        await route.continue();
    });
    const loaded = open();
    // Awaited below; this keeps a failure before that from ending the process.
    loaded.catch(() => {});
    // The page is parsed and its styles are in; only the scripts are missing.
    // A page starts as about:blank, which is parsed too.
    await page.waitForFunction(() => location.href !== "about:blank"
        && document.readyState !== "loading"
        && [...document.querySelectorAll("link[rel=stylesheet]")].every(link => link.sheet));
    await drawn();
    const before = await layout(page);
    release();
    await loaded;
    await drawn();
    deepEqual(await layout(page), before);
}

for (const path of pages) {
    checks[`${path}: nothing moves when the script arrives`] = async tools => {
        // The source viewer adds content on purpose.
        await tools.page.route("**/global.bundle.js", route => route.fulfill({
            contentType: "text/javascript", body: "window.codemirrorit = () => {};",
        }));
        await nothingMoves(tools, /\/dist\/(?!theme|global)[^/]*\.bundle\.js$/, () => tools.goto(path));
    };

    checks[`${path}: loads with the source viewer`] = async ({ goto, drawn }) => {
        await goto(path);
        await drawn();
    };
}

checks["home: links to every page"] = async ({ goto, page }) => {
    await goto("/index.html");
    const links = await page.locator("main a").evaluateAll(all => all.map(link => link.pathname));
    deepEqual(links.map(path => path.replace(/\/$/, "/index.html")).sort(),
        pages.filter(path => path !== "/index.html"));
};

const probe = `<faz-probe count="2"><output>2</output><button>Add</button><ul></ul></faz-probe>`;
const probeStyles = ["vendor/css/bootstrap.min", "probe"];

checks["ready file: loads in a plain page"] = async ({ show, page }) => {
    await show("<p>Hello</p>");
    equal(await page.textContent("p"), "Hello");
};

checks["ready build: a component works in a plain page"] = async ({ show, page }) => {
    await show(probe, { styles: probeStyles, scripts: ["probe"] });
    equal(await page.locator("li").count(), 2);
    await page.click("text=Add");
    equal(await page.textContent("output"), "3");
    equal(await page.locator("li").count(), 3);
};

checks["probe: nothing moves when the script arrives"] = async tools => {
    const html = `<faz-probe count="2"><output>2</output></faz-probe><faz-probe hidden>Hidden</faz-probe>`;
    await nothingMoves(tools, "**/dist/probe.js", () => tools.show(html, { styles: probeStyles, scripts: ["probe"] }));
    equal(await tools.page.locator("[hidden]:visible").count(), 0);
};

for (const [order, styles] of [["after", probeStyles], ["before", probeStyles.toReversed()]]) {
    checks[`layers: our CSS wins when it loads ${order} Bootstrap`] = async ({ show, page }) => {
        await show(`<div class="card">Card</div>`, { styles, scripts: [] });
        equal(await style(page, ".card", "borderTopWidth"), "7px");
        // Proves that Bootstrap is in the page too.
        equal(await style(page, ".card", "display"), "flex");
    };
}

const kinds = `<faz-probe id="p">1</faz-probe><faz-probe id="d" kind="danger">2</faz-probe>
    <i id="ours" style="background: #0d6efd">3</i><i id="theirs" style="background: var(--bs-primary-bg)">4</i>`;

checks["theme: colors come from Bootstrap, and a page can change them"] = async ({ show, page, drawn }) => {
    await show(kinds, { styles: probeStyles, scripts: [] });
    const color = selector => style(page, selector, "backgroundColor");
    equal(await color("#p"), await color("#theirs"));
    notEqual(await color("#d"), await color("#p"));
    await page.evaluate(() => document.documentElement.style.setProperty("--bs-primary-bg", "rgb(1, 2, 3)"));
    await drawn();
    equal(await color("#p"), "rgb(1, 2, 3)");
};

checks["theme: colors without Bootstrap"] = async ({ show, page }) => {
    await show(kinds, { styles: ["probe"], scripts: [] });
    const color = selector => style(page, selector, "backgroundColor");
    equal(await color("#p"), await color("#ours"));
    equal(await color("#d"), "rgb(220, 53, 69)");
};

checks["theme: auto follows the system"] = async ({ goto, page }) => {
    const mode = () => page.getAttribute("html", "data-bs-theme");
    await page.emulateMedia({ colorScheme: "dark" });
    await goto("/index.html");
    equal(await mode(), "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await page.waitForSelector("html[data-bs-theme=light]");
    await page.evaluate(() => window.setStoredTheme("dark"));
    equal(await mode(), "dark");
};
