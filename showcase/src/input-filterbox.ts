import "../../src/breadcrumb/breadcrumb";
import "../../src/input/filterbox";

import { ensureMocking } from "./mocks/browser";

void ensureMocking();

void customElements.whenDefined("faz-bs-input-filterbox").then(() => {
    const remoteFilterbox = document.getElementById("remotefilterbox");
    if (remoteFilterbox === null) {
        return;
    }

    (remoteFilterbox as import("../../src/input/filterbox").FazBsInputFilterbox).filterCallback = async (query: string) => {
        await ensureMocking();
        const response = await fetch(`/items?q=${encodeURIComponent(query)}`);
        if (!response.ok) {
            throw new Error(`Failed to fetch remote items: ${response.status}`);
        }
        return await response.json();
    };
});
