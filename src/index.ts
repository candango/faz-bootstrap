// Each component with behavior is imported here when it moves to the tag model
// of Faz. The tags below have only CSS, so all they need is a type for JSX.
import type { JSX } from "solid-js";

export type Kind = "primary" | "secondary" | "success" | "danger" | "warning" | "info" | "light" | "dark";

// On when present, unless it says "false". Not a boolean: Solid sets a value
// that changes as a property, and CSS only sees attributes. Those are written
// attr:kind={kind()} and bool:pill={on()}.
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
            "faz-bs-badge": Tag<{ kind?: Kind; pill?: Flag }>;
            "faz-bs-breadcrumb": Tag;
            "faz-bs-calendar": Tag;
            "faz-bs-card": Tag<{ kind?: Kind }>;
            "faz-bs-grid": Tag<{ hover?: Flag; striped?: Flag }>;
            "faz-bs-input-group": Tag;
            "faz-bs-list-group": Tag;
        }
    }
}
