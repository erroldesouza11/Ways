---
inclusion: always
---

# Project Context

## Technology Stack

### Core Platform
- WordPress 6.x with Full Site Editing (FSE) / Gutenberg Block Editor
- PHP 8.4 (XAMPP local, path: C:\fixed-xampp\htdocs\wordpress)
- Theme: `agent-theme` at `wp-content/themes/agent-theme/`

### Frontend Technologies
- **Tailwind CSS** — primary styling method, chosen for 1:1 Figma Make fidelity
- **SCSS (`style.scss`)** — escape hatch only, for CSS that Tailwind cannot express
- Vanilla JavaScript (ES6+) for frontend interactions
- No jQuery unless WordPress core requires it
- No BEM, no CSS modules

### Build Tools
- `@wordpress/scripts` for block compilation
- Tailwind CSS v4 (server-side compilation)
- npm/Node.js for package management
- Build: `npm run build` | Dev watch: `npm run start`

---

## Project Structure

```
wp-content/themes/agent-theme/
├── blocks/
│   └── src/
│       └── [block-name]/
│           ├── block.json
│           ├── edit.js
│           ├── save.js
│           ├── view.js          # Only if block has frontend interactivity
│           └── style.scss       # Only if block needs CSS Tailwind cannot express
├── designs/
│   └── clean/                   # Cleaned Figma Make output
├── assets/
│   ├── js/
│   ├── images/
│   └── fonts/
├── tests/
│   └── visual-regression/
│       ├── design-qa-config.json
│       ├── reports/
│       └── .cache/
├── functions.php
├── theme.json                   # Source of truth: colors, spacing, typography
└── AGENTS.md                    # AI context — read every session
```

---

## Styling Approach

### Rule: Tailwind First, SCSS Only When Tailwind Cannot Do It

Default to Tailwind for everything. Only create `style.scss` when the design
requires CSS that Tailwind genuinely cannot express:

| Use Tailwind | Use style.scss |
|---|---|
| Colors, spacing, typography | `@keyframes` animations |
| Layout (flex, grid) | `::before` / `::after` pseudo-elements with content |
| Responsive breakpoints | `:nth-child()` / `:nth-of-type()` selectors |
| Hover, focus, active states | `clip-path` complex shapes |
| Opacity, transitions, transforms | CSS custom property definitions scoped to block |
| Shadows, borders, radius | Scroll-driven animations |
| Arbitrary values `text-[var(...)]` | `mask` / `mask-image` complex values |
| | Stagger animations across child elements |

**When in doubt, try Tailwind first. Only escalate to `style.scss` if Tailwind
produces unmaintainable or broken output.**

### Color Tokens — Always via theme.json

The one non-negotiable: never hardcode hex anywhere.

```jsx
// ❌ Never
className="text-[#604683] bg-[#ead8d6]"

// ✅ Always
className="text-[var(--wp--preset--color--primary)] bg-[var(--wp--preset--color--background-warm)]"
```

In `style.scss` when needed:
```scss
// ❌ Never
color: #604683;

// ✅ Always
color: var(--wp--preset--color--primary);
```

### Responsive — Tailwind Prefixes Only

Never convert responsive Tailwind to media queries in SCSS.
Keep all prefixes: `sm:` `md:` `lg:` `xl:` `2xl:`

---

## Naming Conventions

### Blocks
- Namespace: `agent-theme`
- Format: `agent-theme/block-name` (kebab-case)
- Directory: `blocks/src/block-name/`
- Registration: `blocks/blocks.php` via `register_block_type()`

### PHP
- Functions: `agent_theme_function_name()` (snake_case with prefix)
- Classes: `Agent_Theme_Class_Name` (PascalCase with prefix)
- Hooks: `agent_theme_hook_name`

### CSS / SCSS
- Block wrapper: `wp-block-agent-theme-[block-name]` (auto-assigned by WordPress)
- SCSS scoped to block wrapper: `.wp-block-agent-theme-[block-name] { ... }`
- No BEM naming — Tailwind handles specificity

### JavaScript
- camelCase for variables and functions
- PascalCase for constructors/classes
- `data-` attributes as JS hooks — never couple JS to Tailwind class names

---

## theme.json Token Reference

```jsx
// Colors
className="text-[var(--wp--preset--color--primary)]"
className="bg-[var(--wp--preset--color--secondary)]"

// Font sizes
className="text-[length:var(--wp--preset--font-size--large)]"

// Spacing
className="p-[var(--wp--preset--spacing--50)]"

// Font families
className="font-[family-name:var(--wp--preset--font-family--primary)]"
```

In SCSS:
```scss
color: var(--wp--preset--color--primary);
font-size: var(--wp--preset--font-size--large);
padding: var(--wp--preset--spacing--50);
```

---

## Security — Non-Negotiable

```php
esc_html( $text )         // plain text output
esc_attr( $attribute )    // HTML attribute values
esc_url( $url )           // href and src values
wp_kses_post( $html )     // rich HTML content
sanitize_text_field()     // user text input
absint()                  // numeric input
```

---

## MCP Integrations (Active in Kiro)

- **Figma MCP (Framelink):** `mcp_Framelink_Figma_MCP_get_figma_data`
- **Browser MCP:** `mcp_browser_browser_navigate`, `mcp_browser_browser_evaluate`

---

## Session Start Protocol

1. Read `PROJECT-STATUS.md` — current state, blockers, next steps
2. Read `AGENTS.md` — block patterns, token map, code examples
3. Check `designs/` — any new Figma Make exports to process
4. Use `#build-block [name]` to run the full pipeline
