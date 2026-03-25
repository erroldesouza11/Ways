<?php
/**
 * Post Sidebar — server-side render.
 * Popular Articles from Theme Customizer + WordPress Categories.
 */

// ── Popular Articles ──────────────────────────────────────────────────────────
$raw_ids      = get_theme_mod( 'agent_theme_popular_article_ids', '' );
$popular_ids  = array_filter( array_map( 'absint', explode( ',', $raw_ids ) ) );

// Fallback: 3 most recent posts when no IDs are configured.
if ( empty( $popular_ids ) ) {
    $fallback = get_posts( [
        'numberposts' => 3,
        'post_status' => 'publish',
        'fields'      => 'ids',
    ] );
    $popular_ids = $fallback ?: [];
}

// Limit to 5 items.
$popular_ids = array_slice( $popular_ids, 0, 5 );

// ── Categories ────────────────────────────────────────────────────────────────
$categories = get_categories( [
    'orderby'    => 'count',
    'order'      => 'DESC',
    'hide_empty' => true,
    'number'     => 8,
] );

$wrapper_attributes = get_block_wrapper_attributes( [ 'class' => 'psb-block' ] );
?>

<aside <?php echo $wrapper_attributes; ?>>

    <!-- ── Popular Articles ──────────────────────────────────────────── -->
    <?php if ( ! empty( $popular_ids ) ) : ?>
        <div class="psb-widget psb-popular">
            <h3 class="psb-widget-title">Populære artikler</h3>

            <ul class="psb-popular-list">
                <?php foreach ( $popular_ids as $pid ) :
                    $p_title   = get_the_title( $pid );
                    $p_link    = get_permalink( $pid );
                    $p_date    = get_the_date( 'j. F Y', $pid );
                    $p_thumb   = get_the_post_thumbnail_url( $pid, 'thumbnail' );
                    if ( ! $p_title ) continue; // skip invalid IDs
                ?>
                    <li class="psb-popular-item">
                        <a href="<?php echo esc_url( $p_link ); ?>" class="psb-popular-link">
                            <div class="psb-popular-thumb">
                                <?php if ( $p_thumb ) : ?>
                                    <img src="<?php echo esc_url( $p_thumb ); ?>"
                                         alt="<?php echo esc_attr( $p_title ); ?>"
                                         loading="lazy"
                                         width="64" height="64" />
                                <?php else : ?>
                                    <div class="psb-popular-thumb-fallback" aria-hidden="true"></div>
                                <?php endif; ?>
                            </div>
                            <div class="psb-popular-info">
                                <span class="psb-popular-title"><?php echo esc_html( $p_title ); ?></span>
                                <span class="psb-popular-date"><?php echo esc_html( $p_date ); ?></span>
                            </div>
                        </a>
                    </li>
                <?php endforeach; ?>
            </ul>
        </div>
    <?php endif; ?>

    <!-- ── Categories ────────────────────────────────────────────────── -->
    <?php if ( ! empty( $categories ) ) : ?>
        <div class="psb-widget psb-categories">
            <h3 class="psb-widget-title">Kategorier</h3>

            <ul class="psb-cat-list">
                <?php foreach ( $categories as $cat ) : ?>
                    <li class="psb-cat-item">
                        <a href="<?php echo esc_url( get_category_link( $cat->term_id ) ); ?>"
                           class="psb-cat-name">
                            <?php echo esc_html( $cat->name ); ?>
                        </a>
                        <span class="psb-cat-count"><?php echo absint( $cat->count ); ?></span>
                    </li>
                <?php endforeach; ?>
            </ul>
        </div>
    <?php endif; ?>

</aside>
