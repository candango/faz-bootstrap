import type { JSX } from "solid-js";
export type Kind = "primary" | "secondary" | "success" | "danger" | "warning" | "info" | "light" | "dark";
type Flag = true | "" | "true" | "false";
type Tag<Attributes = {}> = JSX.HTMLAttributes<HTMLElement> & Attributes;
declare module "solid-js" {
    namespace JSX {
        interface ExplicitAttributes {
            kind: Kind;
            "data-kind": Kind;
        }
        interface ExplicitBoolAttributes {
            pill: boolean;
        }
        interface IntrinsicElements {
            "faz-bs-badge": Tag<{
                kind?: Kind;
                pill?: Flag;
            }>;
            "faz-bs-breadcrumb": Tag;
            "faz-bs-calendar": Tag;
            "faz-bs-card": Tag<{
                kind?: Kind;
            }>;
        }
    }
}
export {};
//# sourceMappingURL=index.d.ts.map