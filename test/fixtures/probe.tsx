// A small component for the tests of the build, the theme and the browser
// harness. It uses faz and solid-js the way a real component does.
import { fazElement } from "faz";
import { For } from "solid-js";
import { render } from "solid-js/web";

fazElement("faz-probe", { count: { type: Number, default: 0 } }, tag => {
    tag.keep(() => {
        const output = tag.querySelector("output");
        if (output) output.textContent = String(tag.count);
    });
    const list = tag.querySelector("ul");
    if (list) {
        render(() => <For each={Array.from({ length: tag.count })}>{() => <li />}</For>, list);
    }
    tag.addEventListener("click", event => {
        if ((event.target as Element).closest("button")) tag.count += 1;
    });
});
