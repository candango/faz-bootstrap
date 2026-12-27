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
            hover: boolean;
            pill: boolean;
            striped: boolean;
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
            "faz-bs-grid": Tag<{
                hover?: Flag;
                striped?: Flag;
            }>;
            "faz-bs-input-group": Tag;
            "faz-bs-list-group": Tag;
        }
    }
}
export {};
//# sourceMappingURL=index.d.ts.map