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
