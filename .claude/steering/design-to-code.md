---
inclusion: manual
---

# Design-to-Code: Figma Make → Clean HTML/Tailwind

Activated via `#design-to-code` or automatically as Phase 1 of `#build-block`.

---

## Figma Cache Step — Always Run First (One MCP Call Per Page)

**Before any design work begins**, check for a local cache. The goal is one Figma MCP call per page, ever. All subsequent steps — design-to-code and QA — read from local JSON files, never call Figma MCP again.

### Cache locations

```
figma-cache/
  [page-name]-full.json          ← raw full page JSON (single MCP call output)
  blocks/
    [block-name].json            ← per-block JSON, extracted from full
```

### Step 0a — Check if cache exists

Before calling Figma MCP, check:
1. Does `figma-cache/[page-name]-full.json` exist?
2. Does `figma-cache/blocks/[block-name].json` exist for the block you need?

If both exist → **skip the MCP call entirely**, read from local files.
If missing → proceed to Step 0b.

### Step 0b — Fetch and cache (only when cache is missing)

Use this prompt exactly:

```
Use the Figma MCP to fetch the full node JSON for this page:
Figma URL: [your figma file url]
Page Node ID: [your page node id]

Save the complete response as-is to figma-cache/[page-name]-full.json.
Do not summarise, trim or interpret the JSON — save the raw output exactly as returned.
Create the figma-cache/ directory if it doesn't exist.
Confirm how many API calls were made once done.
```

**One call only. Do not call Figma MCP again for the same page.**

### Step 0c — Extract block JSONs from the full cache

After saving the full JSON, extract each top-level section/block into its own file:

```
For each top-level child node in figma-cache/[page-name]-full.json:
- Use the node's name (kebab-cased) as the filename
- Save to figma-cache/blocks/[block-name].json
- Include the full subtree for that node (all children, all properties)
- Do not trim or summarise

Output a list of block JSON files created.
```

This makes individual block JSON files available for both design-to-code and QA — with no further MCP calls needed.

### Cache invalidation

The cache is valid until the design changes. To refresh:
- Delete `figma-cache/[page-name]-full.json` and re-run Step 0b
- This regenerates all block JSONs automatically via Step 0c
- Notify the team when cache is refreshed so QA knows to re-run

---

## Why These Steps Are Required

Figma JSON contains raw design data — colors as hex values, dimensions as numbers, no Tailwind classes yet. This phase generates clean HTML from that data and maps everything to theme.json tokens so the Block Developer has nothing to clean up.

| Common issue to prevent | Rule |
|---|---|
| Hardcoded hex in generated classes | Map every color to theme.json token |
| Non-semantic element choices | Use `<section>`, `<nav>`, `<header>` throughout |
| Missing `alt` on images | Add descriptive alt text inferred from layer name/context |
| Missing `loading="lazy"` | Add to every `<img>` |
| Interactive elements not keyboard accessible | Add `tabindex`, `role`, keyboard handlers |

---

## Step 1 — Map theme.json Colors First

Before generating any HTML, build a full color mapping table from `theme.json`:

```
Read theme.json and extract every color in settings.color.palette.
For each color output: slug → hex value
Build a lookup table: #hex → var(--wp--preset--color--[slug])

Then scan figma-cache/blocks/[block-name].json for every fill, stroke,
and text color value. For each:
1. Check if it matches a theme.json entry (allow ~5 RGB tolerance)
2. If match found → use var(--wp--preset--color--[slug]) in generated class
3. If no match → flag as UNMAPPED: #hex — do not hardcode it

Output only the unmapped colors that need a human decision.
```

---

## Step 2 — Generate HTML from Figma Block JSON

Read `figma-cache/blocks/[block-name].json` and generate HTML:

```
Read figma-cache/blocks/[block-name].json in full.
Generate semantic, accessible, token-mapped HTML:
- Map Figma FRAME/GROUP nodes → appropriate semantic elements
- Map Figma TEXT nodes → heading or paragraph elements with correct hierarchy
- Map Figma RECTANGLE with image fill → <img> with alt and loading="lazy"
- All colors → Tailwind arbitrary values using theme.json CSS custom properties
- All layout → Tailwind flex/grid utility classes
- All spacing → Tailwind spacing classes (p-, m-, gap-)
- All typography → Tailwind text/font classes
- Responsive breakpoints → Tailwind sm: md: lg: xl: prefixes
- No hardcoded hex anywhere
- No <script src="cdn.tailwindcss.com"> tags
- No Google Font <link> or @import tags

Save raw output to designs/[block-name].html
Save token-mapped clean version to designs/clean/[block-name].html
```

---

## Step 3 — Cleanup Pass on Generated HTML

After generating HTML in Step 2, run a verification pass on `designs/[block-name].html`
to catch anything the generation step missed. This is a quality check, not a manual edit step.

**Check and fix:**

- Any remaining `text-[#hex]`, `bg-[#hex]` or other hardcoded hex → replace with theme.json token
- Any SVG `fill="#hex"` → `fill="currentColor"` + Tailwind color class on parent
- Any unmapped color → leave class, add comment `{/* UNMAPPED: #hex */}`
- Any `<script src="cdn.tailwindcss.com">` or Google Font tags → remove entirely
- Any non-semantic outermost divs → `<section>`, `<nav>`, `<header>`, `<footer>`
- Any `<img>` missing `alt` or `loading="lazy"` → add both
- Any non-`<button>` clickable element missing `tabindex="0"` and `role="button"` → add both
- Any icon-only button missing `aria-label` → add it
- Any `style=""` setting color/background/font → replace with Tailwind token class
- Keep all Tailwind layout, spacing, responsive, typography, and effect classes exactly as-is

**Do not:**
- Convert Tailwind classes to SCSS or media queries
- Add BEM class names
- Change responsive prefixes
- Alter HTML structure beyond semantic tag fixes above

Save final clean version to `designs/clean/[block-name].html`.

Append this summary:
```
CLEANUP SUMMARY:
- Colors mapped: X | Colors unmapped (flagged): X (list them)
- Tags replaced with semantic elements: [list]
- Accessibility additions: [list]
- Inline styles removed: X
- Items needing human decision: [list]
```

Save cleaned output to `designs/clean/[block-name].html`.

---

## Step 4 — Assess Whether style.scss Is Needed

After cleanup, scan the design for CSS requirements that Tailwind cannot express.
This determines whether Phase 2 needs to create a `style.scss` file.

**Create `style.scss` if the block requires any of:**

```
☐ @keyframes animations (fade sequences, morphing, complex motion)
☐ ::before or ::after pseudo-elements with generated content
☐ :nth-child() or :nth-of-type() selectors for stagger patterns
☐ clip-path shapes that aren't expressible as Tailwind arbitrary values
☐ CSS custom property definitions scoped to the block (not from theme.json)
☐ Scroll-driven animations (@scroll-timeline)
☐ mask or mask-image with complex values
☐ Stagger delays across repeating child elements
☐ Complex :has() or :where() selector logic
```

**Do NOT create style.scss for:**
- Colors, spacing, typography — use Tailwind token arbitrary values
- Hover/focus/active states — use Tailwind `hover:`, `focus:`, `active:` prefixes
- Responsive layout — use Tailwind `md:`, `lg:` prefixes
- Opacity, transitions, transforms — Tailwind handles all of these
- Box shadows, borders, border-radius — Tailwind handles these

**Output this assessment at end of Phase 1 summary:**
```
style.scss needed: YES / NO
Reason: [list the specific CSS requirements that need it, or "Tailwind covers everything"]
```

---

## Step 5 — Verification Checklist

Before passing to block developer:

- [ ] Zero `text-[#hex]`, `bg-[#hex]`, or other hardcoded color arbitrary values
- [ ] Zero `<script src="cdn.tailwindcss.com">` tags
- [ ] Zero Google Font `<link>` or `@import` tags
- [ ] All `<img>` have `alt` and `loading="lazy"`
- [ ] Interactive non-button elements have `tabindex="0"` and `role="button"`
- [ ] Semantic HTML used for major sections
- [ ] All unmapped colors flagged with comment
- [ ] All Tailwind layout/spacing/typography classes preserved unchanged
- [ ] style.scss assessment included in summary

---

## Common Figma Make Problems

**`text-[#604683]` hardcoded color**
→ `text-[var(--wp--preset--color--primary)]`

**`fill="#604683"` on SVG path**
→ `fill="currentColor"` + `className="text-[var(--wp--preset--color--primary)]"` on parent

**`style="color: #604683"` inline**
→ Remove inline style, add `text-[var(--wp--preset--color--primary)]` class

**`opacity: 0.4` on inactive state**
→ Keep as Tailwind `opacity-40` — fine, not a color hardcode

**`transition: all 0.3s ease` inline**
→ `transition-all duration-300 ease-in-out` Tailwind classes

**`font-family: 'Ragna', serif` inline**
→ Remove inline, add `font-[family-name:var(--wp--preset--font-family--ragna)]`

**Complex stagger animation across `.collection-item:nth-child(n)`**
→ Flag for `style.scss` — Tailwind cannot express `:nth-child` delays cleanly

**`::after` decorative line element**
→ Flag for `style.scss` — pseudo-elements need SCSS

---

## Summary — The Only Flow

There is one flow. No Figma Make exports, no manual HTML pasting.

```
Step 0 — Check figma-cache/blocks/[block-name].json exists (fetch if not)
Step 1 — Map theme.json colors
Step 2 — Generate HTML from cached Figma JSON → save to designs/ and designs/clean/
Step 3 — Cleanup pass on generated HTML
Step 4 — style.scss assessment
Step 5 — Verification checklist
```

**Never call Figma MCP after Step 0. Always read from figma-cache/blocks/.**
