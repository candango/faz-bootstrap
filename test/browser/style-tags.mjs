// The tags that have only CSS, each one with and without Bootstrap in the page.
import { deepEqual, equal, match, notEqual, ok } from "node:assert/strict";
import { box, style } from "./read.mjs";

export const styleTags = {};

const clear = "rgba(0, 0, 0, 0)";
const rounded = sizes => Object.fromEntries(Object.entries(sizes).map(([name, value]) => [name, Math.round(value)]));

function both(name, check) {
    styleTags[`${name} (with Bootstrap)`] = tools => check(tools, ["vendor/css/bootstrap.min", "css/faz-bs"]);
    styleTags[`${name} (without Bootstrap)`] = tools => check(tools, ["css/faz-bs"]);
}

both("badge: kind, pill and link", async ({ show, page }, styles) => {
    await show(`<faz-bs-badge id="plain">1</faz-bs-badge>
        <faz-bs-badge id="kind" kind="success">2</faz-bs-badge>
        <faz-bs-badge id="pill" pill>3</faz-bs-badge>
        <faz-bs-badge id="off" pill="false">4</faz-bs-badge>
        <faz-bs-badge id="link"><a href="#a">5</a></faz-bs-badge>
        <faz-bs-badge id="hidden" hidden>6</faz-bs-badge>`, { styles });
    const color = selector => style(page, selector, "backgroundColor");
    notEqual(await color("#plain"), clear);
    notEqual(await color("#kind"), await color("#plain"));
    const radius = async id => parseFloat(await style(page, id, "borderTopLeftRadius"));
    ok(await radius("#pill") > await radius("#plain"));
    equal(await radius("#off"), await radius("#plain"));
    deepEqual(rounded(await box(page, "#link a")), rounded(await box(page, "#link")));
    equal(await page.isVisible("#hidden"), false);
});

both("breadcrumb: a slash between entries", async ({ show, page }, styles) => {
    await show(`<faz-bs-breadcrumb><a id="a" href="#a">Home</a><a id="b" href="#b">Orders</a>
        <span id="c" aria-current="page">42</span></faz-bs-breadcrumb>
        <faz-bs-breadcrumb hidden>Hidden</faz-bs-breadcrumb>`, { styles });
    const before = id => style(page, id, "content", "::before");
    equal(await before("#a"), "none");
    for (const id of ["#b", "#c"]) match(await before(id), /^"\/"/);
    notEqual(await style(page, "#c", "color"), await style(page, "#a", "color"));
    const [first, last] = [await box(page, "#a"), await box(page, "#c")];
    ok(first.right < last.left);
    equal(await page.locator("[hidden]:visible").count(), 0);
});
