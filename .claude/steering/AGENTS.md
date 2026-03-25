# AGENTS.md — agent-theme AI Context

Read this at the start of every session before doing anything else.

---

## Stack at a Glance

| Layer | Detail |
|---|---|
| Platform | WordPress 6.x FSE |
| Theme | `agent-theme` |
| PHP | 8.4 — XAMPP: `C:\fixed-xampp\htdocs\wordpress` |
| Block namespace | `agent-theme` |
| Primary styling | **Tailwind CSS** — 1:1 Figma Make fidelity |
| Escape hatch | **`style.scss`** — only for CSS Tailwind cannot express |
| JS | Vanilla ES6+ — no jQuery |
| Build | `@wordpress/scripts` → `npm run build` |
| Design pipeline | Figma MCP (one call) → `figma-cache/` → `designs/` → `designs/clean/` → `blocks/src/` |
| Local URL | `http://localhost/wordpress` |

---

## Pipeline Trigger

```
#build-block [block-name]
```

3 phases with human approval between each:
1. **UI Developer** — Figma Cache Step (one MCP call) → clean Figma Make HTML → `designs/clean/[block-name].html` + assess if `style.scss` needed
2. **Block Developer** — convert to Gutenberg block → `blocks/src/[block-name]/`
3. **QA Reviewer** — code review + visual regression (Chrome DevTools MCP + local Figma cache) → `tests/visual-regression/reports/`

---

## Block File Structure

```
blocks/src/[block-name]/
├── block.json         ← always
├── edit.js            ← always
├── save.js            ← always
├── view.js            ← only if block has frontend JS interactions
└── style.scss         ← only if design needs CSS Tailwind cannot express
```

Registered in `blocks/blocks.php`:
```php
register_block_type( __DIR__ . '/src/[block-name]' );
```

---

## Styling Decision — Tailwind vs style.scss

**Default: Tailwind for everything.**
**Only create style.scss when Tailwind genuinely cannot do the job.**

| Tailwind handles this ✅ | style.scss needed ☐ |
|---|---|
| Colors, spacing, typography | `@keyframes` animations |
| Layout — flex, grid, positioning | `::before` / `::after` pseudo-elements |
| Responsive — `md:`, `lg:` prefixes | `:nth-child()` stagger selectors |
| Hover, focus, active states | Complex `clip-path` shapes |
| Opacity, transitions, transforms | Scroll-driven animations |
| Shadows, borders, border-radius | `mask` / `mask-image` complex values |
| Arbitrary values `text-[var(...)]` | Block-scoped CSS custom property definitions |

When in doubt: try Tailwind first. Only escalate if output is broken or unmaintainable.

---

## Color Token Rule — Non-Negotiable

Hardcoded hex is never acceptable anywhere — Tailwind or SCSS.

```jsx
// ❌ Never
className="text-[#604683] bg-[#ead8d6]"
style={{ color: '#604683' }}

// ✅ Always — Tailwind
className="text-[var(--wp--preset--color--primary)] bg-[var(--wp--preset--color--background-warm)]"

// ✅ Always — SCSS
color: var(--wp--preset--color--primary);
background: var(--wp--preset--color--background-warm);
```

SVG fills:
```jsx
// ❌ Never
<path fill="#604683" />

// ✅ Always
<path fill="currentColor" />
// + set color on parent: className="text-[var(--wp--preset--color--primary)]"
```

---

## block.json Template

```json
{
  "$schema": "https://schemas.wp.org/trunk/block.json",
  "apiVersion": 3,
  "name": "agent-theme/[block-name]",
  "version": "1.0.0",
  "title": "[Title]",
  "category": "theme",
  "icon": "layout",
  "description": "[Description]",
  "textdomain": "agent-theme",
  "attributes": {},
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

---

## edit.js Pattern

```javascript
import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    RichText,
    MediaUpload,
    MediaUploadCheck
} from '@wordpress/block-editor';
import { PanelBody, TextControl, Button } from '@wordpress/components';
import { useState } from '@wordpress/element';

export default function Edit({ attributes, setAttributes }) {
    const { heading, items } = attributes;

    // Pass same Tailwind classes as save.js so editor preview matches frontend
    const blockProps = useBlockProps({
        className: 'relative w-full flex flex-col lg:flex-row overflow-x-hidden'
    });

    const updateItem = (index, field, value) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        setAttributes({ items: updated });
    };

    const addItem = () => {
        const newId = Math.max(...items.map(i => i.id), 0) + 1;
        setAttributes({ items: [...items, { id: newId, title: 'New Item', image: '', imageId: 0 }] });
    };

    const removeItem = (index) => {
        if (items.length <= 1) return;
        setAttributes({ items: items.filter((_, i) => i !== index) });
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Heading', 'agent-theme')}
                        value={heading}
                        onChange={(value) => setAttributes({ heading: value })}
                    />
                </PanelBody>
                <PanelBody title={__('Items', 'agent-theme')} initialOpen={true}>
                    {items.map((item, index) => (
                        <PanelBody key={item.id} title={item.title || `Item ${index + 1}`} initialOpen={false}>
                            <TextControl
                                label={__('Title', 'agent-theme')}
                                value={item.title}
                                onChange={(value) => updateItem(index, 'title', value)}
                            />
                            <MediaUploadCheck>
                                <MediaUpload
                                    onSelect={(media) => {
                                        updateItem(index, 'image', media.url);
                                        updateItem(index, 'imageId', media.id);
                                    }}
                                    allowedTypes={['image']}
                                    value={item.imageId}
                                    render={({ open }) => (
                                        <Button onClick={open} variant="secondary">
                                            {item.image ? __('Change Image', 'agent-theme') : __('Select Image', 'agent-theme')}
                                        </Button>
                                    )}
                                />
                            </MediaUploadCheck>
                            {items.length > 1 && (
                                <Button onClick={() => removeItem(index)} variant="secondary" isDestructive>
                                    {__('Remove', 'agent-theme')}
                                </Button>
                            )}
                        </PanelBody>
                    ))}
                    <Button onClick={addItem} variant="primary" style={{ marginTop: '8px' }}>
                        {__('Add Item', 'agent-theme')}
                    </Button>
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <RichText
                    tagName="h2"
                    className="font-ragna text-[40px] tracking-[2px] text-[var(--wp--preset--color--primary)]"
                    value={heading}
                    onChange={(value) => setAttributes({ heading: value })}
                    placeholder={__('Enter heading...', 'agent-theme')}
                />
                {/* editor preview markup using same Tailwind classes as save.js */}
            </div>
        </>
    );
}
```

---

## save.js Pattern

```javascript
import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { heading, items } = attributes;

    const blockProps = useBlockProps.save({
        className: 'relative w-full flex flex-col lg:flex-row overflow-x-hidden'
    });

    return (
        <div {...blockProps}>
            <section
                className="w-full lg:w-1/2 bg-[var(--wp--preset--color--background-warm)] flex items-start justify-center py-16 lg:py-24 min-h-screen"
                data-[block-name]-block
            >
                <div className="relative max-w-[600px] w-full px-8 md:px-12 lg:px-20">
                    <RichText.Content
                        tagName="h2"
                        className="font-ragna text-[40px] tracking-[2px] text-[var(--wp--preset--color--primary)]"
                        value={heading}
                    />
                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="cursor-pointer opacity-40 transition-all duration-300 ease-in-out"
                            data-collection-item
                            data-image={item.image}
                            tabIndex="0"
                            role="button"
                            aria-pressed="false"
                        >
                            {item.image && (
                                <img
                                    src={item.image}
                                    alt={item.alt || ''}
                                    loading="lazy"
                                    className="w-full h-full object-cover fade-transition"
                                />
                            )}
                            <RichText.Content
                                tagName="h3"
                                className="font-ragna text-[36px] tracking-[2px]"
                                value={item.title}
                            />
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
```

---

## style.scss Pattern (Escape Hatch Only)

Only create this file when the block needs CSS Tailwind cannot express.
Every rule must have a comment explaining why it's here and not in Tailwind.

```scss
/**
 * style.scss — [block-name]
 * Contains only CSS that Tailwind cannot express.
 * All colors via theme.json tokens — zero hardcoded hex.
 */

.wp-block-agent-theme-[block-name] {

    // @keyframes — Tailwind cannot define keyframe sequences
    @keyframes fadeSlideIn {
        from {
            opacity: 0;
            transform: translateY(8px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    // ::after pseudo-element — Tailwind cannot generate content
    .collection-item__label::after {
        content: '';
        display: block;
        width: 100%;
        height: 1px;
        background: var(--wp--preset--color--primary); // token — never hex
        transform: scaleX(0);
        transition: transform 0.3s ease;
    }

    .collection-item.active .collection-item__label::after {
        transform: scaleX(1);
    }

    // :nth-child stagger — Tailwind cannot target nth-child with different delays
    .collection-item:nth-child(1) { animation-delay: 0ms; }
    .collection-item:nth-child(2) { animation-delay: 80ms; }
    .collection-item:nth-child(3) { animation-delay: 160ms; }
    .collection-item:nth-child(4) { animation-delay: 240ms; }

    // clip-path — too complex for Tailwind arbitrary value
    .decorative-shape {
        clip-path: polygon(0 0, 100% 0, 85% 100%, 0% 100%);
    }
}
```

---

## view.js Pattern (Interactive Blocks)

```javascript
// Always use data- attributes as selectors — never Tailwind class names
function initBlock() {
    const blocks = document.querySelectorAll('[data-[block-name]-block]');

    blocks.forEach(block => {
        const items = block.querySelectorAll('[data-collection-item]');
        const mainImage = block.querySelector('[data-main-image]');

        items.forEach(item => {
            item.addEventListener('click', () => handleClick(item, items, mainImage));
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleClick(item, items, mainImage);
                }
            });
        });
    });
}

function handleClick(active, allItems, mainImage) {
    allItems.forEach(i => {
        // Tailwind class toggling for state — this is acceptable in view.js
        i.classList.remove('opacity-100');
        i.classList.add('opacity-40');
        i.setAttribute('aria-pressed', 'false');
    });

    active.classList.remove('opacity-40');
    active.classList.add('opacity-100');
    active.setAttribute('aria-pressed', 'true');

    if (mainImage && active.dataset.image) {
        mainImage.style.opacity = '0';
        setTimeout(() => {
            mainImage.src = active.dataset.image;
            mainImage.style.opacity = '1';
        }, 300);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBlock);
} else {
    initBlock();
}
```

---

## Security Checklist

- [ ] `esc_html()` on all plain text output
- [ ] `esc_attr()` on all HTML attribute values
- [ ] `esc_url()` on all URLs in `href` and `src`
- [ ] `wp_kses_post()` on rich HTML content
- [ ] `useBlockProps()` on root in `edit.js`
- [ ] `useBlockProps.save()` on root in `save.js`
- [ ] Zero hardcoded hex anywhere — Tailwind or SCSS
- [ ] All `<img>` have `alt` and `loading="lazy"`
- [ ] All interactive elements keyboard accessible

---

## theme.json Token Quick Reference

```jsx
// Tailwind arbitrary values
className="text-[var(--wp--preset--color--primary)]"
className="bg-[var(--wp--preset--color--secondary)]"
className="text-[length:var(--wp--preset--font-size--large)]"
className="p-[var(--wp--preset--spacing--50)]"
className="font-[family-name:var(--wp--preset--font-family--primary)]"
```

```scss
// SCSS (style.scss only)
color: var(--wp--preset--color--primary);
font-size: var(--wp--preset--font-size--large);
padding: var(--wp--preset--spacing--50);
```

---

## Build Commands

```bash
npm run build       # production build
npm run start       # watch mode
npm run lint:js     # lint JS
npm run lint:css    # lint CSS
```

---

## Do Not

- Hardcode any hex color in Tailwind or SCSS
- Create `style.scss` if Tailwind can handle it — assess first
- Put layout or responsive rules in `style.scss` — those go in Tailwind
- Use `data-` selectors in `view.js` to select by Tailwind class names
- Modify WordPress core, plugin, or WooCommerce files
- Run `git push`, `git commit`, or `git add` autonomously
- Build blocks from scratch — always use an existing block as reference
- Feed raw Figma Make output to the block developer without cleanup
