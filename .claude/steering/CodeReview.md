---
inclusion: manual
---

# CodeReview: Comprehensive Code Review Mode

When reviewing code, check for:

## Security (Critical — fix before anything else)
- All output escaped (esc_html, esc_attr, esc_url)
- All input sanitized (sanitize_text_field, absint, wp_kses_post)
- Nonces on all forms (wp_nonce_field + wp_verify_nonce)
- Capability checks before privileged operations
- No direct SQL — use WP APIs

## Code Quality
- Follow DRY principles
- Proper error handling
- Clear variable/function naming
- Appropriate comments for complex logic
- No console.logs or debug code

## WordPress Conventions
- Functions/classes have project prefix
- Assets enqueued via wp_enqueue_scripts
- No core/plugin file modifications
- Hooks used correctly

## Performance
- Avoid unnecessary re-renders
- Optimize loops and iterations
- Check for memory leaks
- Proper async/await usage
- Minimize bundle size
- No DB queries inside loops
- Transients used for expensive queries
- Images have lazy loading

## Frontend
- Colours reference theme.json tokens (no hardcoded hex)
- Responsive at 320/768/1024/1440px
- Semantic HTML, alt text on images

## Security
- Input validation
- XSS prevention
- SQL injection prevention (if applicable)
- Proper authentication/authorization
- Sensitive data handling

## Testing
- Adequate test coverage
- Edge cases handled
- Error scenarios tested
- Integration points validated

## Maintainability
- Consistent code style
- Modular architecture
- Clear separation of concerns
- Documentation where needed

## Output
List each issue as:
[CRITICAL / WARNING / SUGGESTION] — File — Line — Issue — Fix