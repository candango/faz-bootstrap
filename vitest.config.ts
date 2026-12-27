import solid from "vite-plugin-solid";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [solid()],
    resolve: {
        dedupe: ["solid-js"],
        conditions: ["development", "browser"],
    },
    test: {
        environment: "jsdom",
    },
});
