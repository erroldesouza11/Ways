<?php
/**
 * Car Grid — server-side render.
 * Displays all published 'car' CPT entries in a 2-column card grid.
 * Badge icons and text are pulled from _car_badges post meta.
 */

$section_label = $attributes['sectionLabel'] ?? 'VÅR BILPARK';
$section_title = $attributes['sectionTitle'] ?? 'Kjøretøyene vi bruker i opplæringen';
$read_more     = $attributes['readMoreText']  ?? 'Les mer';

$cars = get_posts( array(
    'post_type'   => 'car',
    'post_status' => 'publish',
    'numberposts' => -1,
    'orderby'     => 'menu_order',
    'order'       => 'ASC',
) );

if ( empty( $cars ) ) {
    return;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'cg-block' ) );
?>

<section <?php echo $wrapper_attributes; ?>>
    <div class="cg-inner">

        <!-- Section header -->
        <div class="cg-header">
            <span class="cg-eyebrow"><?php echo esc_html( $section_label ); ?></span>
            <h2 class="cg-heading"><?php echo esc_html( $section_title ); ?></h2>
        </div>

        <!-- Cars grid -->
        <div class="cg-grid">
            <?php foreach ( $cars as $car ) :
                $car_id     = $car->ID;
                $link       = get_permalink( $car_id );
                $title      = get_the_title( $car_id );
                $img        = get_the_post_thumbnail_url( $car_id, 'large' );
                $excerpt    = wp_trim_words( get_the_excerpt( $car_id ), 18, '…' );
                $tag        = get_post_meta( $car_id, '_car_tag', true );
                $raw_badges = get_post_meta( $car_id, '_car_badges', true );
                $badges     = json_decode( $raw_badges ?: '[]', true );
                if ( ! is_array( $badges ) ) {
                    $badges = array();
                }
            ?>
            <article class="cg-card">

                <!-- Card image -->
                <a href="<?php echo esc_url( $link ); ?>"
                   class="cg-card-img-link"
                   tabindex="-1"
                   aria-hidden="true">
                    <div class="cg-card-img">
                        <?php if ( $img ) : ?>
                            <img src="<?php echo esc_url( $img ); ?>"
                                 alt="<?php echo esc_attr( $title ); ?>"
                                 loading="lazy">
                        <?php else : ?>
                            <div class="cg-card-img-placeholder" aria-hidden="true"></div>
                        <?php endif; ?>
                    </div>
                </a>

                <!-- Card body -->
                <div class="cg-card-body">

                    <?php if ( $tag ) : ?>
                        <span class="cg-card-tag"><?php echo esc_html( $tag ); ?></span>
                    <?php endif; ?>

                    <h3 class="cg-card-title">
                        <a href="<?php echo esc_url( $link ); ?>">
                            <?php echo esc_html( $title ); ?>
                        </a>
                    </h3>

                    <?php if ( $excerpt ) : ?>
                        <p class="cg-card-excerpt"><?php echo esc_html( $excerpt ); ?></p>
                    <?php endif; ?>

                    <?php if ( ! empty( $badges ) ) : ?>
                        <div class="cg-card-badges">
                            <?php foreach ( $badges as $badge ) :
                                if ( empty( $badge['text'] ) ) { continue; }
                            ?>
                                <span class="cg-badge">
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

                    <a href="<?php echo esc_url( $link ); ?>" class="cg-card-read-more">
                        <?php echo esc_html( $read_more ); ?> &rarr;
                    </a>

                </div>
            </article>
            <?php endforeach; ?>
        </div>

    </div>
</section>
