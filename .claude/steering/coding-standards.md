---
inclusion: always
---

# Coding Standards

## WordPress Block Development

### Block Structure
- Use existing blocks as templates when creating new blocks
- Maintain consistent file structure: block.json, edit.js, save.js, style.scss, editor.scss, view.js
- All block metadata in block.json following WordPress Block API v3 specification
- Register blocks via blocks.php using register_block_type()

### Theme Integration
- Reference theme.json design tokens for all colors, spacing, and typography
- Use CSS custom properties: var(--wp--preset--color--[slug]), var(--wp--preset--spacing--[size])
- Never hardcode hex color values or pixel spacing in CSS
- Ensure blocks inherit theme styles and respect global settings

### Block Attributes
- Define all editable content as attributes in block.json
- Use appropriate attribute types (string, number, boolean, object, array)
- Provide sensible default values for all attributes
- Use RichText for formatted text content, not plain strings

## PHP Standards

### Security
- Escape all output: esc_html(), esc_attr(), esc_url(), wp_kses_post()
- Sanitize all input: sanitize_text_field(), sanitize_email(), wp_kses()
- Add nonces to all forms: wp_nonce_field() + wp_verify_nonce()
- Check capabilities before privileged operations: current_user_can('capability')

### WordPress APIs
- Use WP_Query, get_posts(), or get_post_meta() for data retrieval
- Never write direct SQL queries - use WordPress database abstraction
- Cache expensive queries with transients: set_transient(), get_transient()
- Follow WordPress PHP Coding Standards (WPCS)

### Dynamic Blocks
- Use render_callback in block.json for server-side rendering
- Create render.php files for complex block output
- Pass attributes to render templates via $attributes array
- Enqueue view scripts only when block is present on page

## JavaScript Standards

### Block Editor (edit.js)
- Import from @wordpress/block-editor, @wordpress/components, @wordpress/element
- Use BlockControls for toolbar controls, InspectorControls for sidebar settings
- Implement useBlockProps() for wrapper attributes
- Use RichText, MediaUpload, ColorPalette components for common patterns

### Frontend (view.js)
- Use vanilla JavaScript or WordPress dependencies only
- Initialize on DOMContentLoaded or when block is in viewport
- Clean up event listeners and observers on page unload
- Keep bundle size minimal - avoid unnecessary dependencies

### Code Quality
- Use modern ES6+ syntax (const/let, arrow functions, destructuring)
- Avoid jQuery unless required by WordPress core dependencies
- Handle errors gracefully with try-catch blocks
- Add JSDoc comments for complex functions

## CSS/SCSS Standards

### Responsive Design
- Mobile-first approach: base styles for 320px, then min-width media queries
- Breakpoints: 768px (tablet), 1024px (desktop), 1440px (large desktop)
- Test all blocks at each breakpoint for layout integrity
- Use CSS Grid and Flexbox for layouts, avoid floats

### Styling Conventions
- Use BEM-like naming: .wp-block-namespace-blockname__element--modifier
- Scope all styles to block class to prevent conflicts
- Separate editor.scss (editor-only styles) from style.scss (frontend + editor)
- Use SCSS variables for repeated values within a block

### Performance
- Minimize CSS specificity - avoid deep nesting (max 3 levels)
- Use CSS custom properties for dynamic values
- Avoid !important unless absolutely necessary
- Optimize for CSS bundle size

## Accessibility

### Semantic HTML
- Use appropriate HTML5 elements: header, nav, main, article, section, aside, footer
- Headings in logical order (h1 → h2 → h3), no skipping levels
- Use button elements for actions, a elements for navigation
- Form inputs must have associated label elements

### ARIA and Attributes
- Add alt text to all images (empty alt="" for decorative images)
- Use aria-label or aria-labelledby for icon buttons
- Implement keyboard navigation for interactive elements
- Ensure focus states are visible and logical

### Media
- Lazy load images with loading="lazy" attribute
- Provide text alternatives for video/audio content
- Ensure sufficient color contrast (WCAG AA minimum: 4.5:1)

## WooCommerce Integration

### Template Overrides
- Place template overrides in theme/woocommerce/ directory
- Never modify WooCommerce plugin files directly
- Follow WooCommerce template hierarchy and versioning
- Use woocommerce_before_* and woocommerce_after_* hooks for additions

### Hooks and Filters
- Use WooCommerce hooks for all customizations
- Common hooks: woocommerce_single_product_summary, woocommerce_after_shop_loop_item
- Filter product data with woocommerce_product_* filters
- Check WooCommerce documentation for hook parameters and return types

## Validation Checklist

Before completing any task, verify:
- [ ] All user output is properly escaped with WordPress functions
- [ ] All user input is sanitized before processing or storage
- [ ] No hardcoded colors - all use theme.json tokens via CSS custom properties
- [ ] Block is responsive and tested at 320px, 768px, 1024px, 1440px
- [ ] Images have alt attributes (descriptive or empty for decorative)
- [ ] Interactive elements are keyboard accessible
- [ ] Code follows WordPress coding standards
- [ ] No console errors or warnings in browser
- [ ] Block works in both editor and frontend contexts