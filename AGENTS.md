# Portfolio Coding Conventions

This is a static personal portfolio built with semantic HTML, modular CSS, and small vanilla JavaScript enhancements. There is no build step or application framework.

## Project map

- `index.html`: homepage content, featured projects, credentials, experience, skills, education, and contact.
- `about.html`, `skills.html`, `email.html`, and `cv.html`: standalone portfolio pages.
- `projects/`: project catalogue, redirect routes, and individual case studies.
- `credentials/`: credential catalogue and individual credential pages.
- `css/base.css`: design tokens, reset, typography, themes, accessibility, and print defaults.
- `css/layout.css`: site-wide layout, navigation, spacing, and responsive layout rules.
- `css/components.css`: reusable cards, case-study, CV, form, and component styles.
- `js/main.js`: theme switching and homepage featured-content rotation.
- `js/cv-export.js`: client-side CV PDF generation.
- `assets/images/`: visual assets used by the pages.

## HTML structure

Keep pages organized in this order:

1. Document metadata and shared stylesheet links.
2. Global navigation.
3. Page-specific main content.
4. Shared footer and deferred scripts.

Use semantic elements such as `header`, `main`, `section`, `article`, `nav`, and `footer`. Preserve existing `id`, `aria-*`, `data-*`, and link targets unless the task specifically requires changing them.

## Structured comments

Use numbered section comments for meaningful page or code boundaries. Follow this format:

```html
<!-- ============================================================
     1. Section name
     ============================================================ -->
```

For CSS, use the same visual divider with CSS comment syntax:

```css
/* ============================================================
   1. Section name
   ============================================================ */
```

For JavaScript, use line-comment dividers:

```js
// ============================================================
// 1. Section name
// ============================================================
```

Comments should explain the responsibility of a segment, not restate every individual line. Add a short local comment only when behavior is non-obvious, such as a redirect, PDF conversion rule, or randomized homepage selection.

## Styling conventions

- Reuse existing custom properties in `css/base.css` before introducing new colors, fonts, or spacing values.
- Put shared rules in the appropriate CSS layer: foundations in `base.css`, layout in `layout.css`, and reusable UI in `components.css`.
- Keep responsive rules grouped near the end of the relevant stylesheet.
- Preserve light/dark theme behavior and print styles when changing visual components.
- Prefer class selectors that describe the component’s role over presentation-only names.

## JavaScript conventions

- Use vanilla JavaScript and keep scripts progressively enhanced; pages must remain readable and navigable without JavaScript.
- Guard page-specific behavior by checking whether its target element exists.
- Keep theme state in `localStorage` under the existing `theme` key.
- Keep CV export logic isolated in `js/cv-export.js`.
- Avoid adding dependencies or a build system for simple interactions.

## Editing and validation rules

- Make focused changes and do not reformat unrelated markup.
- Use `apply_patch` for manual edits.
- Do not commit changes or create branches unless explicitly requested.
- Run `git diff --check` after edits.
- For comment-only changes, verify that HTML comment markers are balanced and that no links, attributes, or visible content changed accidentally.
- When behavior changes, inspect the affected page in a browser or run the narrowest available validation first.
