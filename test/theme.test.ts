import { beforeEach, expect, test, vitest } from "vitest";

const mode = () => document.documentElement.getAttribute("data-bs-theme");
let systemIsDark: (dark: boolean) => void;

beforeEach(async () => {
    const stored = new Map<string, string>();
    vitest.stubGlobal("localStorage", {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
    });
    vitest.resetModules();
    const query = Object.assign(new EventTarget(), { matches: true });
    vitest.stubGlobal("matchMedia", () => query);
    systemIsDark = dark => {
        query.matches = dark;
        query.dispatchEvent(new Event("change"));
    };
    await import("../src/bs-theme");
});

test("auto follows the system, also after it was stored", () => {
    window.setStoredTheme("light");
    expect(mode()).toBe("light");
    window.setStoredTheme("auto");
    expect(mode()).toBe("dark");
    systemIsDark(false);
    expect(mode()).toBe("light");
});

test("a stored choice wins over the system", () => {
    window.setStoredTheme("dark");
    systemIsDark(false);
    expect(mode()).toBe("dark");
});
