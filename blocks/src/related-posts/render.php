<?php
/**
 * Related Posts — server-side render.
 * Shows 3 posts sharing the current post's first category.
 * Falls back to 3 most-recent posts when no matches are found.
 */

global $post;

$section_label = $attributes['sectionLabel'] ?? 'RELATERTE ARTIKLER';
$section_title = $attributes['sectionTitle'] ?? 'Du vil kanskje også like';
$read_more     = $attributes['readMoreText']  ?? 'Les mer';

// Resolve related posts.
$related_posts = [];

if ( $post ) {
    // Auto-detect current post type so this block works on both single.html
    // (post) and single-news.html (news).
    $current_post_type = get_post_type( $post->ID );
    $current_post_type = in_array( $current_post_type, array( 'post', 'news' ), true )
                         ? $current_post_type
                         : 'post';

    $categories = get_the_category( $post->ID );
    $cat_ids    = $categories ? wp_list_pluck( $categories, 'term_id' ) : [];

    $query_args = [
        'post_type'      => $current_post_type,
        'post_status'    => 'publish',
        'posts_per_page' => 3,
        'post__not_in'   => [ $post->ID ],
        'orderby'        => 'date',
        'order'          => 'DESC',
    ];

    if ( ! empty( $cat_ids ) ) {
        $query_args['category__in'] = $cat_ids;
    }

    $rel_query     = new WP_Query( $query_args );
    $related_posts = $rel_query->posts;
    wp_reset_postdata();
}

// Nothing found at all — bail silently.
if ( empty( $related_posts ) ) {
    return;
}

$wrapper_attributes = get_block_wrapper_attributes( [ 'class' => 'rp-block' ] );
?>

<section <?php echo $wrapper_attributes; ?>>
    <div class="rp-inner">

        <!-- Section header -->
        <div class="rp-header">
            <span class="rp-eyebrow"><?php echo esc_html( $section_label ); ?></span>
            <h2 class="rp-heading"><?php echo esc_html( $section_title ); ?></h2>
        </div>

        <!-- Cards row -->
        <div class="rp-grid">
            <?php foreach ( $related_posts as $rp ) :
                $rp_id      = $rp->ID;
                $rp_link    = get_permalink( $rp_id );
                $rp_title   = get_the_title( $rp_id );
                $rp_img     = get_the_post_thumbnail_url( $rp_id, 'medium_large' );
                $rp_date    = get_the_date( 'j. F Y', $rp_id );
                $rp_cats    = get_the_category( $rp_id );
                $rp_cat     = ! empty( $rp_cats ) ? $rp_cats[0]->name : '';
                $rp_excerpt = wp_trim_words( get_the_excerpt( $rp_id ), 14, '…' );
            ?>
                <article class="rp-card">
                    <!-- Card image -->
                    <a href="<?php echo esc_url( $rp_link ); ?>"
                       class="rp-card-img-link"
                       tabindex="-1" aria-hidden="true">
                        <div class="rp-card-img">
                            <?php if ( $rp_img ) : ?>
                                <img src="<?php echo esc_url( $rp_img ); ?>"
                                     alt="<?php echo esc_attr( $rp_title ); ?>"
                                     loading="lazy" />
                            <?php else : ?>
                                <div class="rp-card-img-placeholder" aria-hidden="true"></div>
                            <?php endif; ?>
                        </div>
                    </a>

                    <!-- Card body -->
                    <div class="rp-card-body">
                        <div class="rp-card-meta">
                            <?php if ( $rp_cat ) : ?>
                                <span class="rp-card-tag"><?php echo esc_html( $rp_cat ); ?></span>
                            <?php endif; ?>
                            <span class="rp-card-date"><?php echo esc_html( $rp_date ); ?></span>
                        </div>

                        <h3 class="rp-card-title">
                            <a href="<?php echo esc_url( $rp_link ); ?>">
                                <?php echo esc_html( $rp_title ); ?>
                            </a>
                        </h3>

                        <?php if ( $rp_excerpt ) : ?>
                            <p class="rp-card-excerpt"><?php echo esc_html( $rp_excerpt ); ?></p>
                        <?php endif; ?>

                        <a href="<?php echo esc_url( $rp_link ); ?>" class="rp-card-read-more">
                            <?php echo esc_html( $read_more ); ?> &rarr;
                        </a>
                    </div>
                </article>
            <?php endforeach; ?>
        </div>

    </div>
</section>
