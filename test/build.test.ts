// @vitest-environment node
import { build, type BuildOptions, type Plugin } from "esbuild";
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { packageBuild, readyBuild } from "../bundles.mjs";

// Stands for a component, with every kind of import a component can have.
const component = `
    import { fazElement } from "faz";
    import { createSignal, For } from "solid-js";
    import { render } from "solid-js/web";
    const [items] = createSignal([1, 2]);
    fazElement("build-probe", {}, tag => {
        render(() => <For each={items()}>{item => <b>{item}</b>}</For>, tag);
    });
`;

const probe: Plugin = {
    name: "probe",
    setup({ onLoad }) {
        onLoad({ filter: /src\/index\.ts$/ }, () => ({ contents: component, loader: "tsx" }));
    },
};

async function bundle(options: BuildOptions, extra: Plugin[] = []) {
    // The probe has JSX, and the plugin of Solid only takes .tsx files.
    const plugins = [...extra, ...options.plugins!];
    const result = await build({
        ...options, plugins, write: false, metafile: true, logLevel: "error",
    });
    const [output] = Object.entries(result.metafile.outputs)
        .filter(([path]) => path.endsWith(".js")).map(([, value]) => value);
    return {
        imports: [...new Set(output.imports.map(({ path }) => path))].sort(),
        inputs: Object.keys(output.inputs),
    };
}

const allowed = /^(faz|solid-js)(\/|$)/;
const copies = (inputs: string[], name: string) => new Set(inputs
    .map(path => path.match(new RegExp(`^.*/node_modules/${name}/`))?.[0]).filter(Boolean));

describe("the package", () => {
    test("imports only faz and solid-js", async () => {
        const { imports } = await bundle(packageBuild);
        expect(imports.filter(path => !allowed.test(path))).toEqual([]);
    });

    test("leaves faz and solid-js to the project that uses it", async () => {
        const { imports, inputs } = await bundle(packageBuild, [probe]);
        expect(imports).toEqual(["faz", "solid-js", "solid-js/web"]);
        expect(inputs.filter(path => path.includes("node_modules"))).toEqual([]);
    });
});

describe("the ready file", () => {
    test("imports nothing", async () => {
        expect((await bundle(readyBuild)).imports).toEqual([]);
    });

    test("carries one copy of faz and of solid-js", async () => {
        const { imports, inputs } = await bundle(readyBuild, [probe]);
        expect(imports).toEqual([]);
        expect(copies(inputs, "faz").size).toBe(1);
        expect(copies(inputs, "solid-js").size).toBe(1);
    });
});

test("package.json points to files of the build", () => {
    const { main, module, types } = JSON.parse(readFileSync("package.json", "utf8"));
    expect([main, module]).toEqual(Array(2).fill(`dist/${Object.keys(packageBuild.entryPoints)[0]}.js`));
    expect(types).toBe("dist/types/index.d.ts");
});
