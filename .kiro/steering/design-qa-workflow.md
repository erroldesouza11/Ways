---
inclusion: manual
---

# Design QA Workflow - Automated Design-to-Code Verification

## Purpose
Automated design-to-code verification using Figma MCP + Browser MCP to ensure pixel-perfect implementation, proper accessibility, and SEO best practices.

## When to Use
Activate when user says:
- "Test [section-name]"
- "Run design QA for [section-name]"
- "Check [section-name] against Figma"
- "Test all sections"

## Configuration
**Config file:** `tests/visual-regression/design-qa-config.json`

## Complete Workflow

### Step 1: Read Configuration
1. Load `tests/visual-regression/design-qa-config.json`
2. Find section by name (case-insensitive)
3. Extract section properties:
   - `nodeId`: Figma node/layer ID
   - `url`: Page URL (relative or absolute)
   - `rootSelector`: CSS selector for section container (optional but recommended)
   - `viewports`: Array of viewport names to test

### Step 2: Fetch Figma Design Data
1. Use `mcp_Framelink_Figma_MCP_get_figma_data` with:
   - `fileKey`: From config.figmaFile
   - `nodeId`: From section config
2. Parse response to extract ALL child elements recursively
3. For each element, extract:
   - **Dimensions**: width, height, x, y positions
   - **Typography**: fontFamily, fontSize, fontWeight, lineHeight, letterSpacing, textAlign
   - **Colors**: fills (background), strokes (borders), text color
   - **Spacing**: paddingTop, paddingRight, paddingBottom, paddingLeft
   - **Effects**: cornerRadius (border-radius), effects array (shadows, blur)
   - **Text content**: characters property for text nodes
   - **Element type**: type property (TEXT, FRAME, RECTANGLE, etc.)
   - **Layer name**: name property (used for matching)

### Step 3: Navigate to Page & Test All Viewports
1. Construct full URL:
   - If section.url starts with 'http': use as-is
   - Otherwise: prepend config.baseUrl
2. Get viewports array from section config
3. **For each viewport in the array:**
   
   a. Use `mcp_browser_browser_navigate` to URL (if first viewport)
   b. Use `mcp_browser_browser_resize` to set viewport from config.viewportPresets
   c. Wait for page to be fully loaded:
   ```javascript
   await page.waitForLoadState('networkidle');
   await page.evaluate(() => document.fonts.ready);
   await page.waitForTimeout(500);
   ```
   d. Disable animations to ensure stable measurements:
   ```javascript
   await page.addStyleTag({
     content: '* { animation: none !important; transition: none !important; }'
   });
   ```
   e. Continue with Steps 4-10 for this viewport
   f. Store results with viewport label
   
4. After testing all viewports, generate combined report or separate reports per viewport

**Multi-Viewport Handling:**
- If section has multiple viewports: test each one sequentially
- Generate separate report section for each viewport
- Flag responsive issues (elements that break at certain sizes)
- Compare measurements across viewports to identify responsive problems

### Step 4: Capture Console & Network Errors
1. Use `mcp_browser_browser_console_messages` to get console errors
2. Use `mcp_browser_browser_network_requests` to get network failures
3. Filter errors related to current section:
   - Check if error source/URL contains section name
   - Check if error source/URL contains rootSelector class name
   - Check if error occurs within section's DOM subtree
4. Store for inclusion in report

### Step 5: Check Cache (Token Optimization)
Before running expensive element discovery, check if we have cached mappings.

**Cache Location:** `tests/visual-regression/.cache/element-mappings.json`

**Cache Check Process:**
1. Check if cache file exists
2. Check if section exists in cache
3. Calculate Figma data hash (JSON stringify of node data)
4. Compare with cached hash
5. If hashes match AND all cached selectors still work → USE CACHE
6. If hashes differ OR selectors broken → INVALIDATE and re-discover

**Cache Structure:**
```json
{
  "hero-growth": {
    "figmaNodeId": "6-2",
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
- Figma hash matches cached hash
- All cached selectors find elements on page
- Confidence scores were >80%

**When to Invalidate Cache:**
- Figma hash different (design changed)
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
    "figmaNodeId": config.nodeId,
    "figmaHash": calculateHash(figmaData),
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

For each matched element, use `mcp_browser_browser_evaluate` to measure:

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
Perform additional checks beyond design matching:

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
  // Parse to numbers if needed
  const actualNum = parseFloat(actual);
  const expectedNum = parseFloat(expected);
  
  // Calculate difference
  const diff = Math.abs(actualNum - expectedNum);
  
  // Check against tolerance
  const matches = diff <= tolerance;
  
  return {
    matches,
    difference: diff,
    actual: actualNum,
    expected: expectedNum
  };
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

## Token Optimization with Caching

### How Caching Works

**First Test Run (No Cache):**
1. Fetch Figma data (~3,500 tokens)
2. Element Discovery (~8,000 tokens) ← EXPENSIVE
3. Measure & Compare (~5,000 tokens)
4. Generate Report (~4,500 tokens)
5. **Save mappings to cache** ← NEW
**Total: ~21,000 tokens**

**Subsequent Test Runs (With Cache):**
1. Fetch Figma data (~3,500 tokens)
2. **Check cache** (~100 tokens) ← NEW
3. **Skip Element Discovery** (0 tokens) ← SAVED ~8,000 tokens
4. Measure & Compare (~5,000 tokens)
5. Generate Report (~4,500 tokens)
6. **Update cache timestamp** ← NEW
**Total: ~7,000 tokens (66% savings!)**

### Cache File Structure
Location: `tests/visual-regression/.cache/element-mappings.json`

```json
{
  "hero-growth": {
    "figmaNodeId": "6-2",
    "figmaHash": "a1b2c3d4e5f6",
    "lastUpdated": "2024-03-02T15:45:00Z",
    "mappings": {
      "1:300": {
        "figmaName": "Growth Orchestration for Aligned Revenue Systems",
        "selector": ".hero-growth-block h1",
        "confidence": 95,
        "strategy": "semantic+text"
      },
      "1:301": {
        "figmaName": "We help companies connect...",
        "selector": ".hero-growth-block p",
        "confidence": 90,
        "strategy": "semantic"
      }
    }
  }
}
```

### Cache Validation Rules

**Use Cache When:**
- Cache file exists
- Section exists in cache
- Figma hash matches (design unchanged)
- All cached selectors find elements
- Confidence scores were ≥80%

**Invalidate Cache When:**
- Figma hash differs (design changed)
- Any selector fails to find element
- Confidence was <80%
- Cache older than 30 days (optional safety)

### Hash Calculation
Generate hash from Figma node data to detect changes:
```javascript
function calculateFigmaHash(figmaData) {
  // Stringify relevant properties only
  const relevant = {
    id: figmaData.id,
    name: figmaData.name,
    type: figmaData.type,
    children: figmaData.children?.map(c => ({
      id: c.id,
      name: c.name,
      type: c.type
    }))
  };
  return simpleHash(JSON.stringify(relevant));
}
```

### Token Usage Estimate
- **First run:** ~21,000 tokens (full discovery + caching)
- **Cached runs:** ~7,000 tokens (skip discovery)
- **Savings:** 66% per test after first run
- **Monthly savings:** ~50% (assuming weekly testing)

## Multi-Viewport Testing

When section has multiple viewports:
1. Test each viewport sequentially
2. Generate separate report section for each viewport
3. Compare results across viewports
4. Flag responsive issues (elements that break at certain sizes)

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

## Important Notes

1. **Always use programmatic measurement** - Never rely on visual inspection
2. **Apply tolerance** - Allow small differences within configured tolerance
3. **Provide exact CSS fixes** - Include specific property and value changes
4. **Update existing reports** - Don't create duplicate reports
5. **Only show failures** - Don't list passed elements in report
6. **Include accessibility** - Check beyond just design matching
7. **Check SEO** - Verify semantic structure and best practices
8. **Filter errors** - Only include block-specific console/network errors
9. **Use confidence scores** - Warn about low-confidence element matches
10. **Cache mappings** - Reuse element mappings to save tokens

## Troubleshooting

### Element Not Found
- Check if element exists on page at current viewport
- Verify Figma layer is visible (not hidden)
- Try providing rootSelector for better scoping
- Check if element is dynamically loaded

### Low Confidence Match
- Provide more specific rootSelector
- Check if multiple similar elements exist
- Verify Figma layer name is descriptive
- Consider adding manual selector override in config

### Measurements Don't Match
- Verify fonts are loaded (wait for document.fonts.ready)
- Check if animations are disabled
- Ensure page is fully loaded (networkidle)
- Verify viewport size matches Figma frame

### Console/Network Errors Not Detected
- Check if errors occur during page load
- Verify error source contains block identifiers
- Check browser console manually to confirm errors exist
- Ensure page is fully loaded before capturing errors
