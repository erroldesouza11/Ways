---
inclusion: manual
---

# Design QA Workflow - Automated Design-to-Code Verification

## Purpose
Automated design-to-code verification using local Figma block JSON + Chrome DevTools MCP to ensure pixel-perfect implementation, proper accessibility, and SEO best practices.

**No Figma MCP calls during QA.** All design data is read from `figma-cache/blocks/` — populated once during the design-to-code phase.

**No Browser MCP.** All browser interactions use Chrome DevTools MCP.

## When to Use
Activate when user says:
- "Test [section-name]"
- "Run design QA for [section-name]"
- "Check [section-name] against Figma"
- "Test all sections"

## Configuration
**Config file:** `tests/visual-regression/design-qa-config.json`
**Figma cache:** `figma-cache/blocks/[section-name].json`

---

## Complete Workflow

### Step 1: Read Configuration
1. Load `tests/visual-regression/design-qa-config.json`
2. Find section by name (case-insensitive)
3. Extract section properties:
   - `figmaCacheFile`: Path to the local block JSON file
   - `url`: Page URL (relative or absolute)
   - `rootSelector`: CSS selector for section container (optional but recommended)
   - `viewports`: Array of viewport names to test

### Step 2: Load Figma Design Data from Local Cache

**Do not call Figma MCP.** Read from the local block JSON file.

1. Resolve the cache file path directly from `figmaCacheFile` in the section config
2. If the file does not exist:
   - Stop and inform the user: "Figma cache not found for [section-name]. Run the design-to-code Figma Cache Step first to populate `figma-cache/blocks/[section-name].json`."
   - Do NOT fall back to calling Figma MCP
3. Read and parse the JSON file
4. For each element, extract:
   - **Dimensions**: width, height, x, y positions
   - **Typography**: fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, textAlign
   - **Colors**: fills (background), strokes (borders), text color
   - **Spacing**: paddingTop, paddingRight, paddingBottom, paddingLeft
   - **Effects**: cornerRadius (border-radius), effects array (shadows, blur)
   - **Text content**: characters property for text nodes
   - **Element type**: type property (TEXT, FRAME, RECTANGLE, etc.)
   - **Layer name**: name property (used for matching)

**Cache freshness:** If the design has changed since the cache was written, the team must re-run Step 0 of the design-to-code flow to refresh `figma-cache/[page]-full.json` and regenerate the block JSONs. The QA workflow does not invalidate or refresh the Figma cache — that is a design-to-code responsibility.

### Step 3: Navigate to Page & Test All Viewports

1. Construct full URL:
   - If section.url starts with 'http': use as-is
   - Otherwise: prepend config.baseUrl
2. Get viewports array from section config
3. **For each viewport in the array:**

   a. Navigate to URL using Chrome DevTools MCP (first viewport only)
   b. Set viewport dimensions using Chrome DevTools MCP — width and height from `config.viewportPresets[viewportName]`
   c. Wait for page to be fully loaded using Chrome DevTools MCP — evaluate:
   ```javascript
   await Promise.all([
     new Promise(resolve => {
       if (document.readyState === 'complete') resolve();
       else window.addEventListener('load', resolve);
     }),
     document.fonts.ready,
     new Promise(resolve => setTimeout(resolve, 500))
   ]);
   ```
   d. Disable animations using Chrome DevTools MCP — evaluate:
   ```javascript
   const style = document.createElement('style');
   style.textContent = '* { animation: none !important; transition: none !important; }';
   document.head.appendChild(style);
   ```
   e. Continue with Steps 4–10 for this viewport
   f. Store results with viewport label

4. After testing all viewports, generate combined report or separate reports per viewport

**Multi-Viewport Handling:**
- If section has multiple viewports: test each one sequentially
- Generate separate report section for each viewport
- Flag responsive issues (elements that break at certain sizes)
- Compare measurements across viewports to identify responsive problems

### Step 4: Capture Console & Network Errors

1. Get console error log using Chrome DevTools MCP
2. Get network failure log using Chrome DevTools MCP
3. Filter errors related to current section:
   - Check if error source/URL contains section name
   - Check if error source/URL contains rootSelector class name
   - Check if error occurs within section's DOM subtree
4. Store for inclusion in report

### Step 5: Check Element Mapping Cache (Token Optimisation)

Before running element discovery, check if we have cached mappings.

**Cache Location:** `tests/visual-regression/.cache/element-mappings.json`

**Cache Check Process:**
1. Check if cache file exists
2. Check if section exists in cache
3. Calculate hash of local block JSON (JSON stringify of node data)
4. Compare with cached hash
5. If hashes match AND all cached selectors still work → USE CACHE
6. If hashes differ OR selectors broken → INVALIDATE and re-discover

**Cache Structure:**
```json
{
  "hero-growth": {
    "figmaCacheFile": "figma-cache/blocks/hero-growth.json",
    "figmaHash": "abc123def456",
    "lastUpdated": "2024-03-02T15:45:00Z",
    "mappings": {
      "1:300": {
        "figmaName": "Main Heading",
        "selector": ".hero-growth-block h1",
        "confidence": 95,
        "strategy": "semantic+text"
      }
    }
  }
}
```

**When to Use Cache:**
- Hash of local block JSON matches cached hash
- All cached selectors find elements on page
- Confidence scores were >80%

**When to Invalidate Cache:**
- Local block JSON hash is different (design changed — cache was refreshed by design-to-code)
- Any cached selector fails to find element
- Confidence was <80%
- Manual invalidation requested

**If Using Cache:**
- Skip Step 6 (Element Discovery)
- Use cached selectors directly in Step 7 (Measure DOM Elements)
- Update cache timestamp
- Report: "Using cached element mappings (last updated: [date])"

**If Cache Invalid/Missing:**
- Proceed to Step 6 (Element Discovery)
- After successful discovery, save mappings to cache
- Report: "Element mappings cached for future tests"

### Step 6: Element Discovery & Matching
**Note:** This step is SKIPPED if valid cache exists (saves ~8,000 tokens)

Use multi-strategy approach to match Figma elements to DOM elements.

**Container Scope:**
- If `rootSelector` provided: search only within that container
- Otherwise: search entire page

**Matching Strategies (in priority order):**

1. **Semantic HTML Matching** (Highest Priority)
   - Figma layer type/name → HTML semantic elements
   - Examples:
     - "Header" / FRAME at top → `<header>`
     - "Navigation" / FRAME → `<nav>`
     - "Main Heading" / TEXT → `<h1>`
     - "Button" / FRAME → `<button>` or `<a>` with button role
     - "Image" / RECTANGLE with image fill → `<img>`
     - "List" / FRAME with children → `<ul>` or `<ol>`

2. **Text Content Matching**
   - For TEXT nodes: find DOM element containing exact or similar text
   - Use fuzzy matching (allow minor differences like punctuation)
   - Example: Figma text "Get Started" → Find element with textContent "Get Started"

3. **Position + Dimension Matching**
   - Compare element position (top, left) with tolerance
   - Compare dimensions (width, height) with tolerance
   - Useful for images, containers, decorative elements
   - Tolerance: ±10px for position, ±5% for dimensions

4. **Visual Hierarchy Matching**
   - Match parent-child relationships
   - Example: Figma "Header > Logo" → DOM `header > img.logo`
   - Helps disambiguate when multiple similar elements exist

**Confidence Scoring:**
- Calculate confidence score (0-100%) for each match
- Factors:
  - Semantic match: +40%
  - Text match: +30%
  - Position match: +15%
  - Dimension match: +15%
- Only accept matches with confidence ≥ 80%
- Report low-confidence matches as warnings

**Save to Cache After Discovery:**
After successful element discovery, save mappings:
```javascript
{
  "sectionName": {
    "figmaCacheFile": config.figmaCacheFile,
    "figmaHash": calculateHash(localBlockJSON),
    "lastUpdated": new Date().toISOString(),
    "mappings": {
      "figmaNodeId": {
        "figmaName": "Element name from Figma",
        "selector": "discovered CSS selector",
        "confidence": 95,
        "strategy": "semantic+text"
      }
    }
  }
}
```

### Step 7: Measure DOM Elements
**Note:** Use cached selectors if cache was valid, otherwise use newly discovered selectors.

For each matched element, use Chrome DevTools MCP to evaluate:

```javascript
const element = document.querySelector(selector);
const rect = element.getBoundingClientRect();
const computed = window.getComputedStyle(element);

return {
  dimensions: {
    width: rect.width,
    height: rect.height,
    top: rect.top,
    left: rect.left
  },
  typography: {
    fontFamily: computed.fontFamily,
    fontSize: computed.fontSize,
    fontWeight: computed.fontWeight,
    lineHeight: computed.lineHeight,
    letterSpacing: computed.letterSpacing,
    textAlign: computed.textAlign,
    textTransform: computed.textTransform
  },
  colors: {
    color: computed.color,
    backgroundColor: computed.backgroundColor,
    borderColor: computed.borderColor
  },
  spacing: {
    paddingTop: computed.paddingTop,
    paddingRight: computed.paddingRight,
    paddingBottom: computed.paddingBottom,
    paddingLeft: computed.paddingLeft,
    marginTop: computed.marginTop,
    marginRight: computed.marginRight,
    marginBottom: computed.marginBottom,
    marginLeft: computed.marginLeft
  },
  borders: {
    borderRadius: computed.borderRadius,
    borderWidth: computed.borderWidth,
    borderStyle: computed.borderStyle
  },
  effects: {
    boxShadow: computed.boxShadow,
    opacity: computed.opacity,
    backdropFilter: computed.backdropFilter
  }
};
```

### Step 8: Accessibility & SEO Checks
Perform additional checks beyond design matching.

**Accessibility Checks:**
1. **Semantic HTML**
   - Verify proper heading hierarchy (h1 → h2 → h3, no skipping)
   - Check for semantic elements (header, nav, main, footer, article, section)
   - Flag non-semantic divs that should be semantic elements

2. **Images**
   - All `<img>` must have `alt` attribute
   - Alt text should be descriptive (not empty unless decorative)
   - Decorative images should have `alt=""` or `role="presentation"`

3. **Interactive Elements**
   - Buttons must be `<button>` or have `role="button"`
   - Links must be `<a>` with valid `href`
   - All interactive elements must be keyboard accessible (check tabindex)
   - Focus states must be visible (check :focus styles)

4. **Color Contrast**
   - Text color vs background must meet WCAG AA standards
   - Minimum contrast ratio: 4.5:1 for normal text, 3:1 for large text
   - Calculate and report contrast ratios

5. **ARIA Attributes**
   - Check for proper ARIA labels on icon buttons
   - Verify aria-hidden on decorative elements
   - Check aria-labelledby and aria-describedby references

**SEO Checks:**
1. **Heading Structure**
   - Page must have exactly one h1
   - Headings must be in logical order
   - No empty headings

2. **Links**
   - All links must have descriptive text (not "click here")
   - External links should have rel="noopener" or rel="noreferrer"

3. **Images**
   - Images should have descriptive alt text for SEO
   - Important images should not be CSS backgrounds

4. **Semantic Structure**
   - Proper use of header, nav, main, footer
   - Content hierarchy is clear

### Step 9: Compare Values
For each property, compare Figma expected vs DOM actual:

**Comparison Logic:**
```javascript
function compareValue(actual, expected, tolerance) {
  const actualNum = parseFloat(actual);
  const expectedNum = parseFloat(expected);
  const diff = Math.abs(actualNum - expectedNum);
  const matches = diff <= tolerance;
  return { matches, difference: diff, actual: actualNum, expected: expectedNum };
}
```

**Tolerance Values (from config):**
- Dimensions: ±2px
- Spacing: ±2px
- Typography: ±1px
- Colors: ±5 RGB value difference

**Special Cases:**
- Font family: Exact match or contains expected family
- Font weight: Convert to numeric (normal=400, bold=700)
- Colors: Convert to RGB for comparison (handle hex, rgb, rgba)
- Line height: Handle both px and unitless values

### Step 10: Generate/Update Report
1. Check if report exists: `tests/visual-regression/reports/[section-name].md`
2. If exists: read and parse existing issues
3. Compare new findings with existing:
   - **New issues**: Add to "Active Issues" with "First Detected" timestamp
   - **Existing issues still failing**: Update "Last Checked" timestamp
   - **Resolved issues**: Move to "Recently Resolved" section
   - **Passed elements**: Do NOT include in report
4. **Group issues by element** - Combine all property issues for same element
5. Include console/network errors **only if found** (omit sections if 0 errors)
6. Include accessibility and SEO issues
7. Generate CSS fixes for each element (all properties together)
8. **Omit these sections:**
   - Test History
   - Priority Fixes
   - Next Steps
   - Recommendations
   - Summary (if no issues)
9. Save updated report

**Report Structure:**
```markdown
# Design QA Report: [section-name]
**Last Updated:** [timestamp]
**Viewport:** [viewport-name] ([width]x[height])
**Status:** [✅ All Pass | ❌ X issues found]

## 📊 Summary
- Design Issues: X
- Accessibility Issues: X
- SEO Issues: X
[Only show Console Errors if > 0]
[Only show Network Errors if > 0]

---

## 🔴 Design Issues

### Issue #1: [Element Name]
**Element:** [selector]
**Issues:**
- Property 1: Expected [value], got [value] (diff: [amount])
- Property 2: Expected [value], got [value] (diff: [amount])
- Property 3: Expected [value], got [value]

**First Detected:** [date]
**Last Checked:** [date]

**CSS Fix:**
```css
[selector] {
  property-1: [expected-value]; /* was [actual-value] */
  property-2: [expected-value]; /* was [actual-value] */
  property-3: [expected-value]; /* was [actual-value] */
}
```

---

## ♿ Accessibility Issues

### Issue #1: [Issue Title]
**Element:** [selector]
**Issue:** [description]
**Impact:** [impact description]
**Severity:** [High/Medium/Low]

**Fix:**
```html/css
[fix code]
```

---

## 🔍 SEO Issues

### Issue #1: [Issue Title]
**Issue:** [description]
**Elements:** [affected elements]
**Severity:** [High/Medium/Low]

**Fix:** [fix description]

---

[Only include if Console Errors > 0]
## 🐛 Console Errors

### Error #1: [Error Title]
**Message:** [error message]
**Source:** [file:line]
**Impact:** [impact description]

---

[Only include if Network Errors > 0]
## 🌐 Network Errors

### Error #1: [Error Title]
**URL:** [failed URL]
**Status:** [status code]
**Impact:** [impact description]

---

## ✅ Recently Resolved (Last 7 Days)

### ~~Issue: [Issue Title]~~ - FIXED [date]
- Was: [old value]
- Now: [new value] ✅
```

**Important Report Rules:**
1. **Group by element** - Combine all issues for same element into one section
2. **Omit empty sections** - Don't show Console Errors or Network Errors if none found
3. **No Test History section** - Remove completely
4. **No Priority Fixes section** - Remove completely
5. **No Next Steps section** - Remove completely
6. **No Recommendations section** - Remove completely
7. **Concise** - Only show what's broken, not what passed

### Step 11: Response to User
Provide concise summary:
```
✅ Design QA completed for [section-name]

[If cache was used:]
ℹ️ Used cached element mappings (last updated: [date])

[If cache was created/updated:]
ℹ️ Element mappings cached for future tests (60-70% faster next time)

Results:
- Design Issues: X
- Accessibility Issues: X
- SEO Issues: X
[Only show if > 0:]
- Console Errors: X
- Network Errors: X

Report: tests/visual-regression/reports/[section-name].md

[If all passed:]
All checks passed! ✅
```

---

## Element Matching Strategy Details

### Semantic HTML Priority
Always prefer semantic HTML elements:
- `<header>` for headers
- `<nav>` for navigation
- `<main>` for main content
- `<article>` for articles
- `<section>` for sections
- `<aside>` for sidebars
- `<footer>` for footers
- `<h1>-<h6>` for headings
- `<button>` for buttons
- `<a>` for links
- `<ul>/<ol>` for lists
- `<figure>` for images with captions

### Text Content Matching
- Extract text from Figma TEXT nodes
- Search DOM for elements containing that text
- Use fuzzy matching (allow minor differences)
- Prefer exact matches over fuzzy matches

### Position-Based Matching
- Use when semantic and text matching fail
- Compare element positions with tolerance
- Useful for decorative elements, images, containers

### Confidence Scoring
- Report confidence score for each match
- Warn if confidence < 90%
- Suggest manual verification for low-confidence matches

---

## Error Detection Strategy

### Console Error Filtering
Include error if:
- Error source contains section name
- Error source contains rootSelector class
- Error occurs in block-specific JavaScript file
- Error references block-specific DOM elements

### Network Error Filtering
Include error if:
- URL contains section name
- URL contains block directory path
- Resource is referenced by block HTML/CSS/JS

---

## Token Optimisation

### How Caching Works

**First QA Run (No Element Cache):**
1. Read local block JSON (~500 tokens — no MCP call)
2. Element Discovery (~8,000 tokens)
3. Measure & Compare (~5,000 tokens)
4. Generate Report (~4,500 tokens)
5. **Save mappings to element cache**
**Total: ~18,000 tokens**

**Subsequent QA Runs (With Element Cache):**
1. Read local block JSON (~500 tokens)
2. **Check element cache** (~100 tokens)
3. **Skip Element Discovery** (0 tokens saved ~8,000)
4. Measure & Compare (~5,000 tokens)
5. Generate Report (~4,500 tokens)
**Total: ~10,100 tokens (44% savings)**

> Figma MCP is never called during QA — the design data cost is zero at QA time.

### Element Cache File Structure
Location: `tests/visual-regression/.cache/element-mappings.json`

```json
{
  "hero-growth": {
    "figmaCacheFile": "figma-cache/blocks/hero-growth.json",
    "figmaHash": "a1b2c3d4e5f6",
    "lastUpdated": "2024-03-02T15:45:00Z",
    "mappings": {
      "1:300": {
        "figmaName": "Growth Orchestration for Aligned Revenue Systems",
        "selector": ".hero-growth-block h1",
        "confidence": 95,
        "strategy": "semantic+text"
      }
    }
  }
}
```

### Cache Validation Rules

**Use Cache When:**
- Cache file exists
- Section exists in cache
- Local block JSON hash matches cached hash
- All cached selectors find elements
- Confidence scores were ≥80%

**Invalidate Cache When:**
- Local block JSON hash differs (design-to-code refreshed the Figma cache)
- Any selector fails to find element
- Confidence was <80%
- Cache older than 30 days (optional safety)

### Hash Calculation
Generate hash from local block JSON to detect design changes:
```javascript
function calculateFigmaHash(blockJSON) {
  const relevant = {
    id: blockJSON.id,
    name: blockJSON.name,
    type: blockJSON.type,
    children: blockJSON.children?.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type
    }))
  };
  return simpleHash(JSON.stringify(relevant));
}
```

---

## Multi-Viewport Testing

When section has multiple viewports:
1. Test each viewport sequentially using Chrome DevTools MCP to resize
2. Generate separate report section for each viewport
3. Compare results across viewports
4. Flag responsive issues (elements that break at certain sizes)

---

## Example Usage

### Test Single Section
```
User: "Test hero-section"

AI Response:
✅ Design QA completed for hero-section

Results:
- Design Issues: 2
- Accessibility Issues: 1
- SEO Issues: 0
- Console Errors: 0
- Network Errors: 1

Report: tests/visual-regression/reports/hero-section.md

Top priority fixes:
1. Main heading font-weight: 700 → 600
2. Missing alt text on hero image
3. Background image 404 error
```

### Test All Sections
```
User: "Test all sections"

AI Response:
✅ Design QA completed for all sections

Summary:
- hero-section: 3 issues
- footer: 1 issue
- header: 0 issues (all passed ✅)

Reports generated in tests/visual-regression/reports/
```

### Test Specific Viewport
```
User: "Test hero-section on mobile"

AI Response:
✅ Design QA completed for hero-section (mobile viewport)

Results:
- Design Issues: 1
- Accessibility Issues: 0

Report: tests/visual-regression/reports/hero-section.md
```

---

## Important Notes

1. **Never call Figma MCP during QA** — always read from `figma-cache/blocks/`
2. **If block JSON is missing** — tell the user and direct them to run the design-to-code Figma Cache Step
3. **Use Chrome DevTools MCP** for all browser interactions (navigation, JS evaluation, console, network)
4. **Always use programmatic measurement** — never rely on visual inspection
5. **Apply tolerance** — allow small differences within configured tolerance
6. **Provide exact CSS fixes** — include specific property and value changes
7. **Update existing reports** — don't create duplicate reports
8. **Only show failures** — don't list passed elements in report
9. **Include accessibility** — check beyond just design matching
10. **Check SEO** — verify semantic structure and best practices
11. **Filter errors** — only include block-specific console/network errors
12. **Cache element mappings** — reuse element mappings to save tokens

---

## Troubleshooting

### Figma Cache Not Found
- User needs to run Step 0 (Figma Cache Step) in the design-to-code flow
- This is a one-time step per page that populates `figma-cache/blocks/`
- Do not attempt to call Figma MCP as a workaround

### Element Not Found
- Check if element exists on page at current viewport
- Verify Figma layer is visible (not hidden in block JSON)
- Try providing rootSelector for better scoping
- Check if element is dynamically loaded

### Low Confidence Match
- Provide more specific rootSelector
- Check if multiple similar elements exist
- Verify Figma layer name is descriptive
- Consider adding manual selector override in config

### Measurements Don't Match
- Verify fonts are loaded (wait for document.fonts.ready evaluation)
- Check if animations are disabled
- Ensure page is fully loaded before measuring
- Verify viewport size matches Figma frame

### Console/Network Errors Not Detected
- Check if errors occur during page load
- Verify error source contains block identifiers
- Check browser console manually via Chrome DevTools MCP
- Ensure page is fully loaded before capturing errors
