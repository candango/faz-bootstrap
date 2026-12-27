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

const pixel = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

both("card: kind, and an image on the edges", async ({ show, page }, styles) => {
    await show(`<faz-bs-badge id="alone">1</faz-bs-badge>
        <faz-bs-card id="plain"><p id="text">Text</p></faz-bs-card>
        <faz-bs-card id="kind" kind="primary">Card <faz-bs-badge id="inside">1</faz-bs-badge></faz-bs-card>
        <faz-bs-card id="image"><img src="${pixel}" alt=""><p>Text</p></faz-bs-card>
        <faz-bs-card hidden>Hidden</faz-bs-card>`, { styles });
    const color = selector => style(page, selector, "backgroundColor");
    notEqual(await color("#kind"), clear);
    notEqual(await color("#kind"), await color("#plain"));
    equal(await color("#inside"), await color("#alone"), "a badge must not take the kind of the card");
    const [card, text] = [await box(page, "#plain"), await box(page, "#text")];
    // One pixel of border and 16 of padding, and no margin from the paragraph.
    deepEqual([text.top - card.top, card.bottom - text.bottom].map(Math.round), [17, 17]);
    const [outer, image] = [await box(page, "#image"), await box(page, "#image img")];
    deepEqual([image.left - outer.left, outer.right - image.right, image.top - outer.top].map(Math.round), [1, 1, 1]);
    equal(await page.locator("[hidden]:visible").count(), 0);
});

both("calendar: a box as wide as the page", async ({ show, page }, styles) => {
    await show(`<faz-bs-calendar id="c">Day</faz-bs-calendar><faz-bs-calendar hidden>Hidden</faz-bs-calendar>`, { styles });
    equal((await box(page, "#c")).width, await page.evaluate(() => document.body.clientWidth));
    equal(await page.locator("[hidden]:visible").count(), 0);
});

const rows = `<table><tbody><tr id="one"><td>1</td></tr><tr id="two"><td>2</td></tr></tbody></table>`;

both("grid: stripes and hover", async ({ show, page, drawn }, styles) => {
    await show(`<faz-bs-grid striped>${rows}</faz-bs-grid>
        <faz-bs-grid striped="false" hover>${rows.replaceAll('id="', 'id="h-')}</faz-bs-grid>
        <faz-bs-grid hidden>Hidden</faz-bs-grid>`, { styles });
    const color = selector => style(page, selector, "backgroundColor");
    notEqual(await color("#one"), clear);
    equal(await color("#two"), clear);
    equal(await color("#h-one"), clear);
    await page.hover("#h-two");
    await drawn();
    notEqual(await color("#h-two"), clear);
    equal(await page.locator("[hidden]:visible").count(), 0);
});

both("grid: a wide table scrolls in its place", async ({ show, page }, styles) => {
    await page.setViewportSize({ width: 400, height: 700 });
    await show(`<faz-bs-grid><table><tr>${"<td>somethinglong</td>".repeat(12)}</tr></table></faz-bs-grid>`, { styles });
    const [inner, outer, whole] = await page.evaluate(() => {
        const grid = document.querySelector("faz-bs-grid");
        return [grid.scrollWidth, grid.clientWidth, document.documentElement.scrollWidth];
    });
    ok(inner > outer);
    equal(whole, 400);
});

both("input-group: one shape made of its parts", async ({ show, page }, styles) => {
    await show(`<faz-bs-input-group id="g"><label for="i">R$</label><input id="i"><span>,00</span></faz-bs-input-group>
        <faz-bs-input-group hidden>Hidden</faz-bs-input-group>`, { styles });
    const [group, label, input, span] = await Promise.all(["#g", "#g label", "#g input", "#g span"].map(part => box(page, part)));
    for (const part of [label, input, span]) deepEqual([part.top, part.height], [group.top, group.height]);
    // The borders of neighbors are one.
    deepEqual([label.right - input.left, input.right - span.left].map(Math.round), [1, 1]);
    equal(Math.round(span.right), Math.round(group.right));
    const radius = (part, corner) => style(page, `#g ${part}`, `border${corner}Radius`);
    notEqual(await radius("label", "TopLeft"), "0px");
    equal(await radius("label", "TopRight"), "0px");
    equal(await radius("input", "TopLeft"), "0px");
    notEqual(await radius("span", "BottomRight"), "0px");
    await page.click("#g label");
    equal(await page.evaluate(() => document.activeElement.id), "i");
    equal(await style(page, "#i", "outlineStyle"), "solid");
    equal(await page.locator("[hidden]:visible").count(), 0);
});

both("list-group: current, kind and disabled", async ({ show, page, drawn }, styles) => {
    await show(`<faz-bs-list-group id="g"><a id="a" href="#a">A</a><div id="b">B</div>
        <div id="current" aria-current="true">C</div><div id="no" aria-current="false">D</div>
        <div id="kind" data-kind="warning">E</div><a id="off" aria-disabled="true">F</a></faz-bs-list-group>
        <faz-bs-list-group hidden>Hidden</faz-bs-list-group>`, { styles });
    const color = selector => style(page, selector, "backgroundColor");
    const plain = await color("#b");
    notEqual(await color("#current"), plain);
    equal(await color("#no"), plain);
    notEqual(await color("#kind"), plain);
    equal(await style(page, "#off", "pointerEvents"), "none");
    // Entries touch, with one border between them.
    equal((await box(page, "#a")).bottom, (await box(page, "#b")).top);
    equal(await style(page, "#b", "borderTopWidth"), "0px");
    equal((await box(page, "#a")).width, (await box(page, "#g")).width);
    await page.hover("#a");
    await drawn();
    notEqual(await color("#a"), plain);
    equal(await page.locator("[hidden]:visible").count(), 0);
});
