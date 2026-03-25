<?php
/**
 * General Hero — server-side render.
 *
 * Each field uses its block attribute when set, otherwise falls back
 * to the current post/page's WordPress data:
 *   eyebrow          → attribute only (no WP fallback)
 *   title            → attribute → get_the_title()
 *   excerpt          → attribute → get_the_excerpt()
 *   backgroundImage  → attribute → get_the_post_thumbnail_url()
 */

$eyebrow   = $attributes['eyebrow']            ?? 'WAYS TRAFIKKSKOLE';
$attr_title  = $attributes['title']            ?? '';
$attr_excerpt = $attributes['excerpt']         ?? '';
$attr_bg_url = $attributes['backgroundImage']  ?? '';
$attr_bg_alt = $attributes['backgroundImageAlt'] ?? '';

// Resolve dynamic WP fallbacks
$post_id = get_queried_object_id();

$title   = $attr_title   !== '' ? $attr_title   : get_the_title( $post_id );
$excerpt = $attr_excerpt !== '' ? $attr_excerpt : get_the_excerpt( $post_id );

if ( $attr_bg_url !== '' ) {
    $bg_url = $attr_bg_url;
    $bg_alt = $attr_bg_alt;
} else {
    $bg_url = get_the_post_thumbnail_url( $post_id, 'full' ) ?: '';
    $bg_alt = '';
    if ( $bg_url ) {
        $thumb_id = get_post_thumbnail_id( $post_id );
        $bg_alt   = (string) get_post_meta( $thumb_id, '_wp_attachment_image_alt', true );
    }
}

$wrapper_attributes = get_block_wrapper_attributes();
?>

<section <?php echo $wrapper_attributes; ?>>

    <?php if ( $bg_url ) : ?>
        <img
            src="<?php echo esc_url( $bg_url ); ?>"
            alt="<?php echo esc_attr( $bg_alt ); ?>"
            class="gh-bg"
            loading="eager"
            aria-hidden="<?php echo $bg_alt ? 'false' : 'true'; ?>"
        />
    <?php endif; ?>

    <div class="gh-overlay" aria-hidden="true"></div>

    <div class="gh-content">
        <div class="gh-inner">
            <div class="gh-stack">

                <?php if ( $eyebrow ) : ?>
                    <span class="gh-eyebrow"><?php echo esc_html( $eyebrow ); ?></span>
                <?php endif; ?>

                <?php if ( $title ) : ?>
                    <h1 class="gh-title"><?php echo esc_html( $title ); ?></h1>
                <?php endif; ?>

                <?php if ( $excerpt ) : ?>
                    <p class="gh-desc"><?php echo esc_html( $excerpt ); ?></p>
                <?php endif; ?>

            </div>
        </div>
    </div>

</section>
