// What the package publishes, for build.mjs and for the tests.
import { solidPlugin } from "esbuild-plugin-solid";
import { singleSolid } from "faz/esbuild";

const common = {
    bundle: true,
    minify: true,
    sourcemap: true,
    format: "esm",
    target: ["esnext"],
    outdir: "dist",
    logLevel: "info",
    legalComments: "none",
};

// For projects with a bundler, which bring faz and solid-js.
export const packageBuild = {
    ...common,
    entryPoints: { "js/index": "src/index.ts" },
    external: ["faz", "faz/*", "solid-js", "solid-js/*"],
    plugins: [solidPlugin()],
};

// One file with everything inside, for a page without a bundler.
export const readyBuild = {
    ...common,
    entryPoints: { "js/faz-bs": "src/index.ts" },
    plugins: [singleSolid, solidPlugin()],
};

export const cssBuild = {
    ...common,
    entryPoints: { "css/faz-bs": "dist/css/faz.css" },
};
