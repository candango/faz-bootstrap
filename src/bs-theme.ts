/*!
 * Color mode toggler for Bootstrap's docs (https://getbootstrap.com/)
 * Copyright 2011-2024 The Bootstrap Authors
 * Licensed under the Creative Commons Attribution 3.0 Unported License.
 *
 * See: https://getbootstrap.com/docs/5.3/customize/color-modes/#dark-mode
 */

// See: https://stackoverflow.com/a/59499895/2887989

import { Accessor, createEffect, createRoot, createSignal, Setter } from "solid-js";

declare global {
    interface Window {
        getStoredTheme: () => string | null;
        setStoredTheme: (theme: string) => void;
        getPreferredTheme: () => string;
        theme: Accessor <string | undefined>;
        setTheme: Setter <string | undefined>;
    } 
}

[window.theme, window.setTheme] = createSignal<string|undefined>(undefined);

window.getStoredTheme = () => localStorage.getItem("theme");
window.setStoredTheme = (theme: string) => {
    localStorage.setItem("theme", theme);
    window.setTheme(theme);
}

const systemIsDark = window.matchMedia("(prefers-color-scheme: dark)");

window.getPreferredTheme = () => {
    const stored = window.getStoredTheme();
    if (stored && stored !== "auto") {
        return stored;
    }
    return systemIsDark.matches ? "dark" : "light";
}

const apply = () => document.documentElement
    .setAttribute("data-bs-theme", window.getPreferredTheme());

// theme() is the choice of the user; auto follows the system.
createRoot(() => createEffect(() => {
    window.theme();
    apply();
}));
systemIsDark.addEventListener("change", apply);
