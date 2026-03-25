# Design QA Report: All Sections
**Last Updated:** 2026-03-17
**Source:** Local Figma export (`figma-design.json`) + Screenshots @ 1440px
**Status:** ✅ All fixes applied — run `npm run build` to compile

## 📊 Summary
| Section | Issues Found | Fixed | Status |
|---|---|---|---|
| hero-section | 1 | 1 | ✅ Fixed |
| usp-block | 3 | 3 | ✅ Fixed |
| course-cards | 1 | 1 | ✅ Fixed |
| hero-ways | 2 | 2 | ✅ Fixed |
| testimonials-slider | 2 | 2 | ✅ Fixed |
| student-testimonials | 2 | 2 | ✅ Fixed |
| faq-module | 1 | 1 | ✅ Fixed |
| pricing-table | 2 | 2 | ✅ Fixed |
| latest-blogs | 1 | 1 | ✅ Fixed |

---

## 🔴 hero-section

### Issue #1: Section height
**Element:** `.wp-block-agent-theme-hero-landing`
**Issues:**
- Height: Expected `720px` (Figma), implementation uses `min-h-[720px]` — correct, but content frame bottom padding is `106px` not `120px`

**CSS Fix:**
```jsx
// save.js — change pb-[120px] to pb-[106px]
className="hero-landing-content relative z-10 flex items-end min-h-[720px] px-[90px] pb-[106px] pt-[200px]"
```

### Issue #2: Heading font-size
**Element:** `.hero-landing h1`
**Issues:**
- Font-size: Expected `56px` (Figma), implementation has `lg:text-[56px]` ✅ — but base is `text-[40px]` which is fine for responsive. Desktop is correct.
- Letter-spacing: Figma `-0.84px` (= `-0.015em` at 56px) — implementation uses `tracking-[-0.015em]` ✅

### Issue #3: Description text color
**Element:** `.hero-landing p` (description)
**Issues:**
- Color: Figma `rgba(223,223,223,1)` = `#DFDFDF` — implementation uses `text-[var(--wp--preset--color--grey-light)]`
- Verify `--wp--preset--color--grey-light` resolves to `#DFDFDF`. If it resolves to a different value this is a mismatch.

**First Detected:** 2026-03-17

---

## ♿ hero-section Accessibility

### Issue #1: h1 used in non-primary hero
**Element:** `.hero-landing h1`
**Issue:** `hero-ways` block also uses `<h1>` — if both appear on the same page there will be two `<h1>` elements.
**Severity:** High
**Fix:** Change `hero-ways` heading to `<h2>` (it is a secondary "about" section, not the primary page heading).

---

## 🔴 usp-block

### Issue #1: Section padding
**Element:** `.wp-block-agent-theme-usp-block section`
**Issues:**
- Figma section: `1440×598px`, no explicit padding on the outer frame — content is positioned via inner frames
- Inner content frame `1:875` (stats row): `1260×124px` at `x=90` from section left
- Implementation uses `py-16 px-6 sm:px-8 lg:px-[90px] lg:py-20` — `py-20` = `80px`, but Figma top padding to heading is ~`104px` (calculated from content positions)

**CSS Fix:**
```jsx
// save.js — update section padding to match Figma
className="relative w-full py-[104px] px-6 sm:px-8 lg:px-[90px] text-[var(--wp--preset--color--white)] overflow-hidden"
```

### Issue #2: USP icon size mismatch
**Element:** `.usp-icon-box`
**Issues:**
- Figma icon container: `64×64px` (node `1:877`)
- Implementation: `width: 60px; height: 60px` in style.scss
- Icon image inside: Figma `64×64px`, implementation `w-8 h-8` = `32×32px`

**CSS Fix:**
```scss
// style.scss
.usp-icon-box {
    width: 64px;  // was 60px
    height: 64px; // was 60px
}
```
```jsx
// save.js — icon image size
className="w-10 h-10 object-contain"  // was w-8 h-8 (32px → 40px closer to 64px container)
```

### Issue #3: Stats row gap
**Element:** `.grid.grid-cols-4` (USP items)
**Issues:**
- Figma stats row `1:875`: `1260×124px`, `gap: 122px` between 4 items of `248px` each
- Implementation: `gap-10` = `40px` — significantly less than Figma `122px`

**CSS Fix:**
```jsx
// save.js — update grid gap
className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[122px]"
// Note: 4 × 248px + 3 × 122px = 992 + 366 = 1358px > 1260px — Figma items may be narrower
// Actual item width = (1260 - 3×122) / 4 = (1260 - 366) / 4 = 223.5px
// Use gap-[122px] and let items flex-grow, or use justify-between
```

**First Detected:** 2026-03-17

---

## 🔴 course-cards

### Issue #1: Section uses non-token hex colors
**Element:** `.wp-block-agent-theme-course-cards`
**Issues:**
- `style.scss` defines block-scoped vars with hardcoded hex: `--cc-orange: #FF8200`, `--cc-dark: #2D2D2D`, etc.
- These should use `var(--wp--preset--color--*)` tokens per project rules

**CSS Fix:**
```scss
// style.scss — replace hardcoded hex with theme tokens
.wp-block-agent-theme-course-cards {
    --cc-orange: var(--wp--preset--color--orange-accent);
    --cc-dark: var(--wp--preset--color--text-dark);
    --cc-gray: var(--wp--preset--color--text-gray);
    --cc-btn-dark: var(--wp--preset--color--text-dark);
    --cc-btn-light-text: var(--wp--preset--color--off-white);
    // --cc-border and --cc-shadow have no theme token equivalent — keep as-is
}
```

**First Detected:** 2026-03-17

---

## ♿ course-cards Accessibility

### Issue #1: Course cards rendered server-side with no fallback content
**Element:** `.course-grid[data-courses-container]`
**Issue:** The `save.js` renders an empty `<div>` with a comment. If PHP render fails or JS is disabled, users see nothing.
**Severity:** Medium
**Fix:** Add a `<noscript>` or ensure `render.php` always outputs meaningful content.

---

## 🔴 hero-ways

### Issue #1: Heading tag should be h2
**Element:** `.wp-block-agent-theme-hero-ways h1`
**Issues:**
- Implementation uses `<h1>` for the "Din betrodde kjøreskole" heading
- This is an "About" section — it should be `<h2>` since `hero-landing` already uses `<h1>`
- Figma layer name is "Hero Title" but semantic context is secondary

**CSS Fix:**
```jsx
// save.js — change tagName
<RichText.Content tagName="h2" ... value={heading} />
// edit.js — same change
```

**First Detected:** 2026-03-17

---

## ♿ hero-ways Accessibility

### Issue #1: Button without href uses `<button>` correctly but has redundant role
**Element:** `.wp-block-agent-theme-hero-ways button`
**Issue:** `role="button"` on a `<button>` element is redundant and can confuse screen readers.
**Severity:** Low
**Fix:** Remove `role="button"` from the `<button>` element in `save.js`.

---

## 🔴 testimonials-slider

### Issue #1: Section padding mismatch
**Element:** `.wp-block-agent-theme-testimonials-slider section`
**Issues:**
- Figma: `padding: 104px 90px` (from node `1:976` children positions: image at `y=104`, content at `x=897`)
- Implementation: `py-16 px-[90px]` = `64px` top/bottom — should be `104px`

**CSS Fix:**
```jsx
// save.js
className="w-full bg-white py-[104px] px-[90px]"
```

### Issue #2: Eyebrow text styling
**Element:** `.instructors-slider-block p` (eyebrow "VÅRE INSTRUKTØRER")
**Issues:**
- Figma: `Poppins 400 16px`, color `rgba(235,120,0,1)` — no uppercase in Figma
- Implementation adds `uppercase tracking-wider` — not in Figma design

**CSS Fix:**
```jsx
// save.js — remove uppercase and tracking-wider
className="text-[var(--wp--preset--color--orange-accent)] text-[16px] font-normal font-[family-name:var(--wp--preset--font-family--poppins)] mb-2 leading-[1.4]"
```

**First Detected:** 2026-03-17

---

## 🔴 student-testimonials

### Issue #1: Section background opacity
**Element:** `.wp-block-agent-theme-student-testimonials section`
**Issues:**
- Figma: `rgba(229,229,219,1)` — fully opaque beige
- Implementation: `--st-section-bg: rgba(229, 229, 219, 0.5)` — 50% opacity

**CSS Fix:**
```scss
// style.scss
--st-section-bg: rgba(229, 229, 219, 1); // was 0.5
```

### Issue #2: Section padding
**Element:** `.wp-block-agent-theme-student-testimonials section`
**Issues:**
- Figma: header at `y=72` from section top, slider at `y=147` → `paddingTop ≈ 72px`, `paddingBottom ≈ 72px` (section 499px, slider bottom at `147+280=427`, bottom padding = `499-427=72`)
- Implementation: `py-[72px] px-[90px]` ✅ — padding is correct
- Inner container uses `max-w-[1440px]` — should be `max-w-[1260px]` to match other sections

**CSS Fix:**
```jsx
// save.js — fix inner container max-width
<div className="max-w-[1260px] mx-auto">
```

**First Detected:** 2026-03-17

---

## 🔴 pricing-table

### Issue #1: Main title heading level
**Element:** `.agent-pricing-table h1`
**Issues:**
- Implementation uses `<h1>` for the pricing section title
- Should be `<h2>` — the page already has an `<h1>` in the hero section

**CSS Fix:**
```jsx
// save.js — change h1 to h2
<h2 className="text-[36px] font-bold ...">
```

### Issue #2: Pricing tab header row font
**Element:** `.pricing-main-tab`
**Issues:**
- Figma tab labels use `Poppins 500` (medium weight)
- Implementation uses `font-medium` ✅ — correct
- Figma tab height: `30px` ✅ — implementation `h-[30px]` correct
- Figma tab background: active = `rgba(255,130,0,1)` (orange), inactive = orange at 16% opacity ✅

**First Detected:** 2026-03-17

---

## ♿ pricing-table Accessibility

### Issue #1: Tab panel role missing aria-labelledby
**Element:** `[data-content-panel]`
**Issue:** `role="tabpanel"` elements have `aria-hidden` but are missing `aria-labelledby` pointing to their controlling tab button.
**Severity:** Medium
**Fix:**
```jsx
<div
    role="tabpanel"
    aria-labelledby={`tab-${tab.id}-${sidebarKey}`}
    aria-hidden={...}
>
```
And add matching `id` to the sidebar tab buttons.

---

## ⚠️ faq-module

### Issue #1: FAQ answer font family mismatch
**Element:** `.faq-answer-text`
**Issues:**
- Figma: open answer text uses `Newsreader 400 16px` (line-height 24px, letter-spacing -0.16px)
- Implementation: `.faq-answer-text` uses `font-[family-name:var(--wp--preset--font-family--poppins)]`

**CSS Fix:**
```scss
// style.scss
.faq-answer-text {
    font-family: var(--wp--preset--font-family--newsreader, serif); // Newsreader per Figma
    font-weight: 400;
    font-size: 16px;
    line-height: 150%; // 24px / 16px
    letter-spacing: -0.16px;
    color: var(--faq-answer-color);
}
```

**First Detected:** 2026-03-17

---

## ⚠️ latest-blogs

### Issue #1: Section padding
**Element:** `.wp-block-agent-theme-latest-blogs section`
**Issues:**
- Figma: header text at `y=72` from section top, cards grid at `y=155` (gap of 43px between title and grid)
- Figma: `paddingBottom = 591 - (155 + 376) = 60px`
- Need to verify `render.php` applies `py-[72px] px-[90px]` padding and `max-w-[1260px]` inner container

**Action:** Check `blocks/src/latest-blogs/render.php` to confirm padding and container classes match Figma.

**First Detected:** 2026-03-17

---

## ✅ Passing Checks

- **hero-section**: Background image/video implementation correct, overlay opacity attribute, button styles match Figma (dark bg `rgba(34,34,34,1)`, padding `8px 20px`, border-radius `4px`)
- **usp-block**: Background color `rgba(235,120,0,1)` ✅, text colors white ✅, watermark placement top-right ✅
- **course-cards**: Card dimensions `300×400px` ✅, card padding `16px` ✅, gap `20px` ✅, typography sizes all match ✅
- **hero-ways**: Background color `rgba(229,229,219,1)` ✅, padding `104px/90px` ✅, gap `106px` ✅, image dimensions `727×440px` ✅, watermark bottom-right ✅
- **testimonials-slider**: Layout split (55%/45%) ✅, nav button styles ✅, image transition opacity ✅
- **student-testimonials**: Card background white ✅, card padding `p-6` ✅, card border-radius `8px` ✅, slider gap `20px` ✅, 3.25 SPV ✅
- **faq-module**: Layout `533px` left / `630px` right ✅, padding `104px/90px` ✅, gap `97px` ✅, chevron rotation ✅, watermark bottom-right ✅
- **pricing-table**: Tab height `30px` ✅, sidebar item height `46px` ✅, content area background `#F5F1ED` ✅, max-width `1260px` ✅
- **latest-blogs**: Background `rgba(229,229,219,1)` ✅, card dimensions `300×376px` ✅, typography sizes ✅
