// Not run: types.test.ts asks TypeScript to check it.
import "../../src/index";

const kind = () => "info" as const;
const on = () => true as boolean;

export const good = () => <>
    <faz-bs-badge kind="info" pill class="mt-3" id="b">1</faz-bs-badge>
    <faz-bs-badge attr:kind={kind()} bool:pill={on()}>1</faz-bs-badge>
</>;

export const bad = () => <>
    {/* @ts-expect-error not a kind */}
    <faz-bs-badge kind="inffo">1</faz-bs-badge>
    {/* @ts-expect-error CSS would not see it */}
    <faz-bs-badge pill={on()}>1</faz-bs-badge>
    {/* @ts-expect-error gone in 0.3.0 */}
    <faz-bs-card-body />
</>;
