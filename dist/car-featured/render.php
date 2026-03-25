<?php
/**
 * Car Featured — server-side render.
 * Displays a single featured car (selected or latest).
 * Reusable on any page — homepage, landing pages, etc.
 */

$selected_id   = intval( $attributes['selectedCarId'] ?? 0 );
$section_label = $attributes['sectionLabel'] ?? '';
$section_title = $attributes['sectionTitle'] ?? '';
$cta_text      = $attributes['ctaText']      ?? 'Se alle biler';
$cta_url       = $attributes['ctaUrl']       ?? '/biler';

// Resolve car to display.
if ( $selected_id > 0 ) {
    $car = get_post( $selected_id );
    if ( $car && $car->post_type !== 'car' ) {
        $car = null;
    }
} else {
    $cars = get_posts( array( 'numberposts' => 1, 'post_type' => 'car', 'post_status' => 'publish' ) );
    $car  = $cars[0] ?? null;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'cf-block' ) );
?>

<div <?php echo $wrapper_attributes; ?>>
<div class="cf-inner">

    <?php if ( $section_label || $section_title ) : ?>
        <div class="cf-section-header">
            <?php if ( $section_label ) : ?>
                <span class="cf-eyebrow"><?php echo esc_html( $section_label ); ?></span>
            <?php endif; ?>
            <?php if ( $section_title ) : ?>
                <h2 class="cf-section-title"><?php echo esc_html( $section_title ); ?></h2>
            <?php endif; ?>
        </div>
    <?php endif; ?>

    <?php if ( $car ) :
        $car_id     = $car->ID;
        $link       = get_permalink( $car_id );
        $title      = get_the_title( $car_id );
        $img        = get_the_post_thumbnail_url( $car_id, 'large' );
        $excerpt    = wp_trim_words( get_the_excerpt( $car_id ), 30, '…' );
        $tag        = get_post_meta( $car_id, '_car_tag', true );
        $raw_badges = get_post_meta( $car_id, '_car_badges', true );
        $badges     = json_decode( $raw_badges ?: '[]', true );
        if ( ! is_array( $badges ) ) {
            $badges = array();
        }
    ?>
    <div class="cf-card">

        <!-- Left: image -->
        <div class="cf-card-image">
            <?php if ( $img ) : ?>
                <img src="<?php echo esc_url( $img ); ?>"
                     alt="<?php echo esc_attr( $title ); ?>"
                     loading="lazy">
            <?php else : ?>
                <div class="cf-card-image-placeholder" aria-hidden="true"></div>
            <?php endif; ?>
        </div>

        <!-- Right: body -->
        <div class="cf-card-body">

            <?php if ( $tag ) : ?>
                <span class="cf-tag"><?php echo esc_html( $tag ); ?></span>
            <?php endif; ?>

            <h3 class="cf-car-title"><?php echo esc_html( $title ); ?></h3>

            <?php if ( $excerpt ) : ?>
                <p class="cf-car-excerpt"><?php echo esc_html( $excerpt ); ?></p>
            <?php endif; ?>

            <?php if ( ! empty( $badges ) ) : ?>
                <div class="cf-badges">
                    <?php foreach ( $badges as $badge ) :
                        if ( empty( $badge['text'] ) ) { continue; }
                    ?>
                        <span class="cf-badge">
                            <?php if ( ! empty( $badge['iconUrl'] ) ) : ?>
                                <img src="<?php echo esc_url( $badge['iconUrl'] ); ?>"
                                     alt=""
                                     aria-hidden="true"
                                     width="16"
                                     height="16"
                                     loading="lazy">
                            <?php endif; ?>
                            <?php echo esc_html( $badge['text'] ); ?>
                        </span>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>

            <div class="cf-actions">
                <a href="<?php echo esc_url( $link ); ?>" class="cf-btn-primary">
                    <?php esc_html_e( 'Se bilen', 'agent-theme' ); ?>
                </a>
                <?php if ( $cta_text ) : ?>
                    <a href="<?php echo esc_url( $cta_url ); ?>" class="cf-btn-secondary">
                        <?php echo esc_html( $cta_text ); ?>
                    </a>
                <?php endif; ?>
            </div>

        </div>
    </div>
    <?php else : ?>
        <p class="cf-no-car"><?php esc_html_e( 'No car found. Select a car in the block settings.', 'agent-theme' ); ?></p>
    <?php endif; ?>

</div>
</div>
