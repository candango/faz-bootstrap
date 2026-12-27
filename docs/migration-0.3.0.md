# From 0.2.1 to 0.3.0

The page sends the markup, CSS styles the tag, and a script only adds behavior.
So the tags no longer create elements inside themselves: write native elements
where 0.2.1 had a tag for each part. This guide grows with each component that
returns.

## For every tag

- `extraclasses` and `extra-classes` become `class`, on the tag itself.
- A flag is on when present, unless it says `"false"`: `pill`, `pill="true"`.
- Colors come from Bootstrap 6 when the page has it.
- In Solid JSX, write a value that changes as `attr:kind={kind()}` or
  `bool:pill={on()}`. `kind={kind()}` sets a property, which CSS does not see,
  and nothing warns you. Fixed values, such as `kind="info"`, need nothing.

## faz-bs-badge

`link` becomes an `<a>` inside the tag, and `extraclasses` becomes `class`. The
`rounded-pill` class can be the `pill` attribute.

```html
<!-- 0.2.1 -->
<faz-bs-badge kind="danger" extraclasses="rounded-pill">99+</faz-bs-badge>
<faz-bs-badge kind="secondary" link="/orders">Orders</faz-bs-badge>

<!-- 0.3.0 -->
<faz-bs-badge kind="danger" pill>99+</faz-bs-badge>
<faz-bs-badge kind="secondary"><a href="/orders">Orders</a></faz-bs-badge>
```

In CSS, `faz-bs-badge > .badge` becomes `faz-bs-badge`.

## faz-bs-breadcrumb and faz-bs-breadcrumb-item

Entries are native elements. The page now writes what the script used to add:
the `<nav>` around it, and `aria-current` on the last entry.

```html
<!-- 0.2.1 -->
<faz-bs-breadcrumb>
    <faz-bs-breadcrumb-item href="/">Home</faz-bs-breadcrumb-item>
    <faz-bs-breadcrumb-item>Orders</faz-bs-breadcrumb-item>
</faz-bs-breadcrumb>

<!-- 0.3.0 -->
<nav aria-label="Breadcrumb"><faz-bs-breadcrumb>
    <a href="/">Home</a>
    <span aria-current="page">Orders</span>
</faz-bs-breadcrumb></nav>
```

In CSS, `.breadcrumb-item` becomes `faz-bs-breadcrumb > *`.

## faz-bs-card and faz-bs-card-body

The tag is the card, and the body is gone: put the content directly inside.

```html
<!-- 0.2.1 -->
<faz-bs-card kind="primary" extraclasses="mt-3">
    <faz-bs-card-body>
        <h3>Title</h3>
        <p>Text</p>
    </faz-bs-card-body>
</faz-bs-card>

<!-- 0.3.0 -->
<faz-bs-card kind="primary" class="mt-3">
    <h3>Title</h3>
    <p>Text</p>
</faz-bs-card>
```

An `<img>` that comes first goes to the edges. In CSS, `faz-bs-card > .card` and
`.card-body` become `faz-bs-card`.

## faz-bs-calendar

Still a box around its content, without the `<div>` that the script added.
`extraclasses` becomes `class`. `active`, `disabled` and `kind` only added
Bootstrap classes to that `<div>` and are gone.

```html
<!-- 0.2.1 -->
<faz-bs-calendar extraclasses="mt-3">Content</faz-bs-calendar>

<!-- 0.3.0 -->
<faz-bs-calendar class="mt-3">Content</faz-bs-calendar>
```

## faz-bs-grid, faz-bs-grid-head, faz-bs-grid-row and faz-bs-grid-col

The tag goes around a native table. A wide table scrolls in its place.

```html
<!-- 0.2.1 -->
<faz-bs-grid extraclasses="table-striped">
    <faz-bs-grid-head>
        <faz-bs-grid-row>
            <faz-bs-grid-col>Name</faz-bs-grid-col>
        </faz-bs-grid-row>
    </faz-bs-grid-head>
    <faz-bs-grid-row>
        <faz-bs-grid-col>Ana</faz-bs-grid-col>
    </faz-bs-grid-row>
</faz-bs-grid>

<!-- 0.3.0 -->
<faz-bs-grid striped>
    <table>
        <thead><tr><th>Name</th></tr></thead>
        <tbody><tr><td>Ana</td></tr></tbody>
    </table>
</faz-bs-grid>
```

`table-striped` and `table-hover` become the `striped` and `hover` attributes.
Stripes need the `<tbody>`, which the browser adds when the page is parsed. In
CSS, `faz-bs-grid > .table` becomes `faz-bs-grid > table`.

## faz-bs-input-group and faz-bs-input-group-text

The text is a `<span>`, or a `<label>` when it names the field.

```html
<!-- 0.2.1 -->
<faz-bs-input-group>
    <faz-bs-input-group-text>@</faz-bs-input-group-text>
    <input type="text" class="form-control" aria-label="User">
</faz-bs-input-group>

<!-- 0.3.0 -->
<faz-bs-input-group>
    <span>@</span>
    <input type="text" aria-label="User">
</faz-bs-input-group>
```

`active`, `disabled` and `kind` only added classes and are gone. In CSS,
`.input-group-text` becomes `faz-bs-input-group > :is(span, label)`.

## faz-bs-list-group and faz-bs-list-group-item

Entries are native elements: `<a>`, `<button>` or `<div>`.

| 0.2.1, on the item | 0.3.0, on the native element |
|---|---|
| `href` or `link` | `<a href>` |
| `active` | `aria-current="true"` |
| `disabled` | `aria-disabled="true"` with no `href`, or `disabled` on a `<button>` |
| `kind` | `data-kind` |

```html
<!-- 0.2.1 -->
<faz-bs-list-group>
    <faz-bs-list-group-item href="/orders">Orders</faz-bs-list-group-item>
    <faz-bs-list-group-item active="true">Clients</faz-bs-list-group-item>
    <faz-bs-list-group-item kind="warning">Stock</faz-bs-list-group-item>
</faz-bs-list-group>

<!-- 0.3.0 -->
<faz-bs-list-group>
    <a href="/orders">Orders</a>
    <div aria-current="true">Clients</div>
    <div data-kind="warning">Stock</div>
</faz-bs-list-group>
```

In CSS, `.list-group-item` becomes `faz-bs-list-group > *`.

## faz-bs-link

Gone. Use `<a>`, with the same `href` and `target`. A disabled link is an `<a>`
with no `href`. For a color, Bootstrap 6 has the `theme-*` classes.

```html
<!-- 0.2.1 -->
<faz-bs-link href="/orders" kind="danger">Orders</faz-bs-link>
<faz-bs-link href="/orders" disabled="true">Orders</faz-bs-link>

<!-- 0.3.0 -->
<a href="/orders" class="theme-danger">Orders</a>
<a aria-disabled="true">Orders</a>
```

## faz-bs-collapse

Gone. Use `<details>`, which opens and closes by itself, with the keyboard too.

```html
<!-- 0.2.1 -->
<button data-bs-toggle="collapse" data-bs-target="#more">More</button>
<faz-bs-collapse id="more">Text</faz-bs-collapse>

<!-- 0.3.0 -->
<details>
    <summary>More</summary>
    Text
</details>
```
