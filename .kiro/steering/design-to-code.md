---
inclusion: manual
---

# Design-to-Code: Figma Make → Clean HTML/Tailwind

Activated via `#design-to-code` or automatically as Phase 1 of `#build-block`.

---

## Why Cleanup Is Required

Figma Make exports are an excellent starting point — Tailwind classes give near
1:1 design fidelity. But every export ships with problems that break WordPress blocks:

| Problem | Fix |
|---|---|
| Hardcoded hex `text-[#604683]` | Replace with theme.json token |
| `<script src="cdn.tailwindcss.com">` | Remove — Tailwind compiled server-side |
| Google Font `<link>` tags | Remove — fonts registered via theme.json |
| Non-semantic `<div>` wrappers | Replace with `<section>`, `<nav>`, etc. |
| Missing `alt` on images | Add descriptive alt text |
| Missing `loading="lazy"` | Add to every `<img>` |
| Interactive elements not keyboard accessible | Add `tabindex`, `role`, keyboard handlers |
| Inline `style=""` for colors/fonts | Replace with Tailwind token classes |

Everything else — layout classes, responsive prefixes, spacing, effects — keep exactly as-is.

---

## Step 1 — Update theme.json First

Before touching HTML, scan for unmapped colors:

```
Review this Figma Make export and identify every hardcoded color value
(hex, rgb, rgba) in Tailwind arbitrary values or inline styles.

For each color:
1. Check if it already exists in theme.json
2. If not, suggest a slug and the addition needed in theme.json under settings.color.palette

Output only the theme.json additions needed — not the full file.

[PASTE FIGMA MAKE HTML]
```

---

## Step 2 — Save Raw Export

Save unmodified output to `designs/[block-name].html`. Never edit the raw file.

---

## Step 3 — Cleanup Prompt

```
Clean this Figma Make HTML/Tailwind export for use as a WordPress Gutenberg block.

COLORS — the only required class changes:
- Find every Tailwind arbitrary color: text-[#hex], bg-[#hex], border-[#hex],
  fill-[#hex], stroke-[#hex], shadow-[#hex]
- Find every inline style with color/background/border color values
- Replace each with the matching theme.json CSS custom property:
    text-[#604683]  →  text-[var(--wp--preset--color--primary)]
    bg-[#ead8d6]    →  bg-[var(--wp--preset--color--background-warm)]
- For SVG fill="#hex" attributes → fill="currentColor" + set color via Tailwind on parent
- If no theme.json match: leave the class, add comment: {/* UNMAPPED: #hex */}

KEEP ALL OTHER TAILWIND CLASSES EXACTLY AS-IS:
- Layout: flex, grid, w-full, h-screen, sticky, relative, absolute, etc.
- Responsive prefixes: sm:, md:, lg:, xl: — never convert these to media queries
- Spacing: p-, m-, gap-, space-, py-, px-, etc.
- Typography: text-sm, font-light, tracking-[2px], leading-[1.5], etc.
- Effects: opacity-, transition-, duration-, ease-, hover:, focus:, etc.
- Sizing: w-[15px], h-[60vh], max-w-[600px], min-h-screen, etc.

REMOVE ENTIRELY:
- <script src="https://cdn.tailwindcss.com"> and any Tailwind CDN tags
- All Google Font <link> and @import tags
- All Figma Make generated comments

STRUCTURE — replace tag only, keep all Tailwind classes:
- Outermost section divs → <section>
- Navigation containers → <nav>
- Header containers → <header>
- Footer containers → <footer>

ACCESSIBILITY — add where missing:
- Every <img>: add loading="lazy" and descriptive alt="" (infer from context)
- Every non-<button> clickable element: add tabindex="0" and role="button"
- Every icon-only button: add aria-label="[action]"

INLINE STYLES — colors/fonts only:
- Remove style="" attributes that set color, background-color, font-family, font-size
- Replace with equivalent Tailwind token class
- Keep inline styles for dynamic values (JS-controlled opacity, transforms, etc.)

DO NOT:
- Convert Tailwind classes to SCSS or media queries
- Add BEM class names
- Change responsive prefixes
- Alter HTML structure beyond the semantic tag replacements above

Output the cleaned HTML. Append this summary:
---
CLEANUP SUMMARY:
- Colors replaced: X | Colors unmapped (flagged): X (list them)
- Tags replaced with semantic elements: [list]
- Accessibility additions: [list]
- Inline styles removed: X
- Items needing human decision: [list]
---

[PASTE FIGMA MAKE HTML HERE]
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

## Figma MCP Direct Pull (Skips Figma Make)

```
Use Figma MCP to fetch [Section Name]:
- File URL: [figma-url]
- Node ID: [node-id]

Generate HTML with Tailwind CSS:
1. All colors as Tailwind arbitrary values using theme.json CSS custom properties
2. Standard Tailwind utility classes for layout, spacing, typography
3. Responsive using Tailwind prefixes: sm: md: lg: xl:
4. Semantic HTML5 elements throughout
5. All images: descriptive alt text + loading="lazy"
6. All interactive elements keyboard accessible

Also assess: does this design require style.scss for anything Tailwind cannot express?

Output to: designs/clean/[block-name].html
```

## Figma MCP Direct Pull (Skips Figma Make)

```
Use Figma MCP to fetch [Section Name]:
- File URL: [figma-url]
- Node ID: [node-id]

Generate HTML with Tailwind CSS:
1. All colors as Tailwind arbitrary values using theme.json CSS custom properties
2. Standard Tailwind utility classes for layout, spacing, typography
3. Responsive using Tailwind prefixes: sm: md: lg: xl:
4. Semantic HTML5 elements throughout
5. All images: descriptive alt text + loading="lazy"
6. All interactive elements keyboard accessible

Also assess: does this design require style.scss for anything Tailwind cannot express?

Output to: designs/clean/[block-name].html
```

---

## Figma MCP Rate Limit Fallback

If the Figma MCP call fails or is rate-limited, **do not block or ask to retry**.
Immediately fall back to this procedure:

### 1 — Read `figma-design.json`

The full Figma design export is cached locally at `figma-design.json` in the workspace root.
Search it for the target node ID to extract layout, typography, color, and spacing data.

```
grep/search figma-design.json for the node ID (e.g. "1:977")
Read surrounding JSON to extract:
- absoluteBoundingBox (width, height, x, y)
- fills → background color
- layoutMode, paddingTop/Bottom/Left/Right, itemSpacing
- children → text nodes (characters, style.fontSize, style.fontWeight, style.letterSpacing, fills)
- children → frame nodes (dimensions, layout, gap)
- effects (shadows, opacity)
```

Extract all measurements and map them to the same output format as a successful MCP call.
Proceed with clean HTML generation using the extracted data.

### 2 — Request a Screenshot

After falling back to `figma-design.json`, always ask the user:

> "Figma MCP was rate-limited — I'm working from the local `figma-design.json` export.
> Please attach a screenshot of the Figma design for this section so I can verify
> visual details (image content, icon shapes, exact spacing) that aren't captured in the JSON."

Use the screenshot to:
- Confirm the overall layout and visual hierarchy
- Identify image/icon content that JSON only references by `imageRef`
- Catch any visual details the JSON doesn't fully describe (gradients, overlays, decorative elements)
- Cross-check extracted measurements against what's visible

### 3 — Proceed Without Blocking

Do not wait for the screenshot before starting. Begin generating the clean HTML from
`figma-design.json` immediately, then refine once the screenshot is provided.
Flag any assumptions made due to missing visual data with a comment:

```html
<!-- ASSUMPTION: image content inferred from context — verify against screenshot -->
```
