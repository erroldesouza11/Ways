---
inclusion: manual
---

# Pipeline Orchestrator

## Trigger

When user says `#build-block [block-name]`, execute the full 3-phase pipeline.
Replace `[block-name]` with the actual block name in kebab-case throughout.

---

## Pre-Flight Checks

1. Confirm `theme.json` is accessible — needed for color token mapping
2. Confirm no existing block at `blocks/src/[block-name]/` — if one exists, ask before overwriting
3. Check `PROJECT-STATUS.md` for any blockers
4. **Figma cache check — this is the entry point for all design data:**
   - Check if `figma-cache/blocks/[block-name].json` exists
   - **If it exists** → cache ready, proceed to Phase 1
   - **If missing AND** Figma file URL + page node ID were provided in the prompt:
     → Run the Figma Cache Step from `design-to-code.md` (Step 0) immediately
     → Proceed to Phase 1 once complete
   - **If missing AND** no URL/node provided:
     → Stop and ask: "No Figma cache found for `[block-name]`. Please provide:
        - Figma file URL
        - Page node ID (the top-level page node — not the individual block node)"
     → Do not proceed until cache exists

---

## Phase 1 — UI Developer (Figma JSON → Clean HTML)

**Input:** `figma-cache/blocks/[block-name].json`
**Output:** `designs/[block-name].html` (raw generated) + `designs/clean/[block-name].html` (token-mapped)

### Tasks

1. Read `figma-cache/blocks/[block-name].json` in full — this is the design source
2. Read `theme.json` — extract all color slugs and hex values to build a mapping table
3. Generate semantic HTML from the Figma block JSON:
   - All colors as Tailwind arbitrary values using theme.json CSS custom properties
   - Standard Tailwind utility classes for layout, spacing, typography
   - Responsive using Tailwind prefixes: `sm:` `md:` `lg:` `xl:`
   - Semantic HTML5 elements throughout (`<section>`, `<nav>`, `<header>`, etc.)
   - All images: descriptive `alt` text + `loading="lazy"`
   - All interactive elements keyboard accessible
   - No hardcoded hex anywhere — all via `var(--wp--preset--color--[slug])`
   - No `<script src="cdn.tailwindcss.com">` or Google Font tags
4. Save raw generated HTML to `designs/[block-name].html`
5. Save cleaned token-mapped version to `designs/clean/[block-name].html`

### style.scss Assessment

Scan the design and determine if `style.scss` is needed. Create it ONLY if the
block requires CSS that Tailwind genuinely cannot express:

**Requires style.scss:**
- `@keyframes` animations (fade sequences, morphing, complex motion)
- `::before` / `::after` pseudo-elements with generated content
- `:nth-child()` / `:nth-of-type()` selectors (e.g. stagger delays)
- `clip-path` shapes too complex for Tailwind arbitrary values
- CSS custom property definitions scoped to this block
- Scroll-driven animations
- `mask` / `mask-image` with complex values
- Complex `:has()` or `:where()` selector logic

**Does NOT require style.scss:**
- Colors → Tailwind token arbitrary values
- Hover/focus/active states → Tailwind `hover:`, `focus:`, `active:` prefixes
- Responsive layout → Tailwind `md:`, `lg:` prefixes
- Opacity, transitions, transforms → Tailwind classes
- Shadows, borders, border-radius → Tailwind classes

5. Output Phase 1 summary:
   - Colors mapped: X | Unmapped (flagged): X
   - Semantic tags applied: [list]
   - Accessibility additions: [list]
   - **style.scss needed: YES / NO — Reason: [specific CSS requirements or "Tailwind covers everything"]**
   - Items needing human decision: [list]

**⏸ PAUSE — Show Phase 1 summary. Wait for user approval before Phase 2.**

---

## Phase 2 — Block Developer (Gutenberg Conversion)

**Input:** `designs/clean/[block-name].html` + Phase 1 style.scss assessment
**Output:** `blocks/src/[block-name]/`

### Tasks

1. Read `designs/clean/[block-name].html` in full
2. Read one similar existing block from `blocks/src/` as structural reference
3. Note whether Phase 1 flagged `style.scss` as needed

4. Identify all editable content:
   - Text strings → `string` attributes
   - Rich text → `string` attributes with `RichText` component
   - Images → `string` (url) + `number` (id) pairs
   - Repeating items → `array` attributes with defined object shape
   - Toggles → `boolean` attributes
   - Links/URLs → `string` attributes

5. Generate all block files:

### `block.json`

```json
{
  "$schema": "https://schemas.wp.org/trunk/block.json",
  "apiVersion": 3,
  "name": "agent-theme/[block-name]",
  "version": "1.0.0",
  "title": "[Block Title]",
  "category": "theme",
  "icon": "[dashicon]",
  "description": "[One line description]",
  "textdomain": "agent-theme",
  "attributes": {
    // all editable content with defaults matching designs/clean/[block-name].html
  },
  "supports": {
    "html": false,
    "align": ["wide", "full"],
    "spacing": { "padding": true, "margin": true }
  },
  "editorScript": "file:./index.js",
  "editorStyle": "file:./index.css",
  "style": "file:./style-index.css",
  "viewScript": "file:./view.js"
}
```

### `edit.js`

- `useBlockProps()` on root element — always, no exceptions
- Pass the same Tailwind classes from `designs/clean/[block-name].html` into `useBlockProps()` so the editor preview matches the frontend
- `InspectorControls` for images, URLs, toggles, array management
- `RichText` for all editable text — headings, paragraphs, button labels
- `MediaUpload` + `MediaUploadCheck` for images
- Helper functions for arrays: `updateItem`, `addItem`, `removeItem`
- No SCSS imports — styling is Tailwind classes + optional `style.scss`

### `save.js`

- `useBlockProps.save()` on root element — always
- HTML structure must match `designs/clean/[block-name].html` exactly
- All Tailwind classes from cleaned HTML applied to matching elements
- `RichText.Content` for all rich text attributes
- `data-[block-name]` on interactive root for `view.js` hooks
- `loading="lazy"` on all images
- ARIA attributes on all interactive elements

### `style.scss` — Only If Phase 1 Flagged It As Needed

If Phase 1 said style.scss is needed, create it with these rules:

```scss
/**
 * style.scss — [block-name]
 * Only contains CSS that Tailwind cannot express.
 * Colors must use theme.json tokens — never hardcode hex.
 */

.wp-block-agent-theme-[block-name] {

    // EXAMPLE: @keyframes (Tailwind cannot define these)
    @keyframes fadeSlideIn {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
    }

    // EXAMPLE: ::before pseudo-element
    .block-name__divider::before {
        content: '';
        display: block;
        width: 40px;
        height: 2px;
        background: var(--wp--preset--color--primary); // token, never hex
    }

    // EXAMPLE: :nth-child stagger
    .block-name__item:nth-child(1) { animation-delay: 0ms; }
    .block-name__item:nth-child(2) { animation-delay: 100ms; }
    .block-name__item:nth-child(3) { animation-delay: 200ms; }

    // EXAMPLE: clip-path
    .block-name__shape {
        clip-path: polygon(0 0, 100% 0, 85% 100%, 0% 100%);
    }
}
```

**Rules for style.scss:**
- Always scoped to `.wp-block-agent-theme-[block-name]`
- Colors: `var(--wp--preset--color--[slug])` only — zero hardcoded hex
- Spacing: `var(--wp--preset--spacing--[slug])` preferred
- No responsive media queries — use Tailwind prefixes in JSX instead
- No layout rules that duplicate what Tailwind already handles
- Add a comment on each rule explaining why Tailwind can't handle it

If Phase 1 said NO style.scss needed — do not create the file.

### `view.js` — Only If Block Has Frontend JS Interactions

- Vanilla JS only — no jQuery, no libraries
- Use `data-` attributes from `save.js` as all selectors — never couple to Tailwind class names
- Initialize with `DOMContentLoaded` guard
- Update `aria-pressed`, `aria-expanded` on state changes
- Keyboard support: `Enter` and `Space` on all interactive elements

6. Add to `blocks/blocks.php`:
```php
register_block_type( __DIR__ . '/src/[block-name]' );
```

7. Run `npm run build`

8. Output Phase 2 summary:
   - Files created: [list — note if style.scss was included and why]
   - Attributes defined: [list with types]
   - view.js created: yes/no (reason)
   - Build: success / errors (paste errors if any)

**⏸ PAUSE — Show Phase 2 summary. Wait for user approval before Phase 3.**

---

## Phase 3 — QA Reviewer

**Input:** `blocks/src/[block-name]/` + `figma-cache/blocks/[block-name].json`
**Output:** `tests/visual-regression/reports/[block-name].md`

Report format: `[CRITICAL / WARNING / SUGGESTION] — File — Issue — Fix`

### Part A — Code Review (always runs)

**Security:**
- [ ] All user-facing strings: `esc_html()`, `esc_attr()`, or `esc_url()`
- [ ] No `dangerouslySetInnerHTML` without sanitization

**WordPress:**
- [ ] `useBlockProps()` on root in `edit.js`
- [ ] `useBlockProps.save()` on root in `save.js`
- [ ] Block name `agent-theme/[block-name]` in `block.json`
- [ ] Registered in `blocks/blocks.php`

**Tailwind:**
- [ ] Zero hardcoded hex anywhere — all via `text-[var(--wp--preset--color--[slug])]`
- [ ] No inline `style=""` for colors or fonts
- [ ] Responsive prefixes present at key breakpoints (md:, lg:)
- [ ] Transition classes on interactive elements

**style.scss (if exists):**
- [ ] Scoped to `.wp-block-agent-theme-[block-name]`
- [ ] Zero hardcoded hex — all `var(--wp--preset--color--[slug])`
- [ ] Only contains CSS that Tailwind genuinely cannot express
- [ ] No layout rules duplicating Tailwind classes already in JSX
- [ ] No media queries — responsive handled via Tailwind prefixes in JSX
- [ ] Each rule has a comment explaining why Tailwind can't handle it

**Accessibility:**
- [ ] All `<img>` have `alt` and `loading="lazy"`
- [ ] Interactive non-button elements have `role` and `tabindex`
- [ ] `aria-label` on icon-only buttons
- [ ] Heading hierarchy logical

**Performance:**
- [ ] `view.js` uses `data-` attributes as selectors, not Tailwind class names
- [ ] No unnecessary `style.scss` — flag if file exists but Tailwind could have handled it

### Part B — Visual Regression (Chrome DevTools MCP + Local Figma Cache)

Follow `design-qa-workflow.md`:
1. Add block to `tests/visual-regression/design-qa-config.json`
2. Read design data from `figma-cache/blocks/[block-name].json` — do NOT call Figma MCP
3. Navigate to page containing the block using Chrome DevTools MCP
4. Measure at desktop (1440px), tablet (768px), mobile (375px) using Chrome DevTools MCP
5. Compare DOM measurements against local Figma block JSON
6. For each visual mismatch — output corrected Tailwind class or SCSS rule to fix it

Write report to `tests/visual-regression/reports/[block-name].md`.

---

**✅ PIPELINE COMPLETE**

Summary:
- Phase 1: X colors replaced, X unmapped, style.scss: needed/not needed
- Phase 2: X files created (list), build status
- Phase 3: X critical, X warnings, X visual mismatches
- Next action: [fix criticals] OR [block ready to use]
