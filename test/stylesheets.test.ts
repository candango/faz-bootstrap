// @vitest-environment node
import { globSync, readFileSync } from "node:fs";
import { compile, compileString } from "sass";
import { describe, expect, test } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");
const bootstrap = read("node_modules/bootstrap/dist/css/bootstrap.css");
const order = /@layer [\w-]+(?:, [\w-]+)+;/;

// Writes every value and every kind of the theme, used by a component or not.
const theme = compileString(`
    @use "sass:meta";
    @use "theme";
    .probe {
        @each $name, $value in meta.module-variables("theme") {
            @if meta.type-of($value) != "map" { --#{$name}: #{$value}; }
        }
        @include theme.kinds("primary");
    }
`, { loadPaths: ["stylesheets"] }).css;

const ours = compile("stylesheets/faz.scss").css;

const names = [...new Set((theme + ours).match(/--bs-[\w-]+/g))].sort();

describe.each([
    ["bootstrap", "node_modules/bootstrap/dist/css/bootstrap.css"],
    ...globSync("node_modules/bootswatch/dist/*/bootstrap.css").sort()
        .map(path => [path.split("/").at(-2)!, path]),
])("%s", (_, path) => {
    test("defines every --bs- name we read", () => {
        const css = read(path);
        const defined = new Set([...css.matchAll(/(--bs-[\w-]+)\s*:/g)].map(match => match[1]));
        expect(names.length).toBeGreaterThan(20);
        expect(names.filter(name => !defined.has(name))).toEqual([]);
    });
});

test("every --bs- name has a fallback", () => {
    expect((theme + ours).match(/var\(--bs-[\w-]+\)/g)).toBeNull();
});

test("our CSS declares the layers of Bootstrap, in its order, before any rule", () => {
    const declared = ours.match(order)?.[0];
    expect(declared).toBe(bootstrap.match(order)![0]);
    expect(ours.replace(/^@charset "UTF-8";\s*/, "").startsWith(declared!)).toBe(true);
});
