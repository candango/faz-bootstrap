import { beforeEach, describe, expect, test } from "vitest";
import "./fixtures/probe";

const settle = () => new Promise(resolve => setTimeout(resolve, 20));

// Every component with behavior adds its markup here.
const markup = {
    probe: `<faz-probe id="p" count="2"><output></output><button>Add</button></faz-probe>`,
};

// Copies the tree node by node, so each one is connected before its children.
async function addOneByOne(source: Node, target: Element, wait: boolean) {
    for (const node of source.childNodes) {
        if (node instanceof Element) {
            const copy = document.createElement(node.tagName);
            for (const { name, value } of node.attributes) {
                copy.setAttribute(name, value);
            }
            target.append(copy);
            if (wait) await settle();
            await addOneByOne(node, copy, wait);
        } else {
            target.append(node.cloneNode());
        }
        if (wait) await settle();
    }
}

const parse = (html: string) => {
    const template = document.createElement("template");
    template.innerHTML = html;
    return template.content;
};

const describeTree = (root: Element) => [...root.querySelectorAll("*")].map(element => {
    const attributes = [...element.attributes]
        .map(({ name, value }) => `${name}=${value}`).sort().join(" ");
    const typed = element instanceof HTMLInputElement ? ` "${element.value}"` : "";
    return `${element.parentElement!.tagName}>${element.tagName} ${attributes}${typed}`;
}).sort();

beforeEach(() => { document.body.innerHTML = `<div id="root"></div>`; });

describe.each(Object.entries(markup))("%s", (_, html) => {
    const root = () => document.getElementById("root")!;
    const born = async () => {
        root().innerHTML = html;
        await settle();
        const tree = describeTree(root());
        root().innerHTML = "";
        return tree;
    };

    test("added at once is the same as born in the page", async () => {
        const expected = await born();
        root().append(document.importNode(parse(html), true));
        await settle();
        expect(describeTree(root())).toEqual(expected);
    });

    test.each([[false], [true]])("added piece by piece is the same (waiting: %s)", async wait => {
        const expected = await born();
        await addOneByOne(parse(html), root(), wait);
        await settle();
        expect(describeTree(root())).toEqual(expected);
    });
});
