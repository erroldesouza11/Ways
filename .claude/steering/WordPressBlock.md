---
inclusion: manual
---

# WordPressBlock: Gutenberg Block Development

When creating or modifying WordPress blocks:

## Block Structure
- Follow WordPress block structure: `block.json`, `edit.js`, `save.js`, `style.scss`, `editor.scss`
- Use `@wordpress/block-editor` components
- Implement proper block supports in `block.json`
- Add InspectorControls for settings
- Use BlockControls for toolbar options

## Best Practices
- Use `useBlockProps()` in both edit and save
- Implement proper attribute validation
- Add block variations where appropriate
- Include proper deprecation handling if changing structure
- Use WordPress coding standards

## Accessibility
- Use semantic HTML in save function
- Add proper ARIA labels
- Ensure keyboard navigation
- Test with screen readers

## Performance
- Minimize dependencies
- Use WordPress components over custom ones
- Optimize asset loading
- Consider block.json apiVersion
