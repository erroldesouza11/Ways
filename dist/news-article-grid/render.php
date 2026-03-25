<?php
/**
 * News – Article Grid block render template.
 * Initial render: first N posts. view.js loads more via REST API on scroll.
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

$posts_per_load = absint( $attributes['postsPerLoad'] ?? 6 );
$category_id    = absint( $attributes['categoryId']   ?? 0 );
$load_more_text = $attributes['loadMoreText'] ?? 'Last inn flere artikler';
$post_type      = in_array( $attributes['postType'] ?? 'post', array( 'post', 'news' ), true )
                  ? $attributes['postType']
                  : 'post';

// REST base: 'posts' for post, 'news' for news CPT.
$rest_base = ( $post_type === 'news' ) ? 'news' : 'posts';

$query_args = array(
    'post_type'      => $post_type,
    'post_status'    => 'publish',
    'posts_per_page' => $posts_per_load,
    'orderby'        => 'date',
    'order'          => 'desc',
);

if ( $category_id > 0 ) {
    $query_args['cat'] = $category_id;
}

$q          = new WP_Query( $query_args );
$total      = (int) $q->found_posts;
$has_more   = $total > $posts_per_load;

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'news-article-grid-block' ) );

if ( ! function_exists( 'nag_render_card' ) ) :
function nag_render_card( $post_id, $read_more_text = 'Les mer' ) {
    $image_url  = get_the_post_thumbnail_url( $post_id, 'medium_large' );
    $permalink  = get_permalink( $post_id );
    $title      = get_the_title( $post_id );
    $date       = get_the_date( 'j. F Y', $post_id );
    $excerpt    = wp_trim_words( get_the_excerpt( $post_id ), 18, '…' );
    $categories = get_the_category( $post_id );
    $cat_name   = ! empty( $categories ) ? $categories[0]->name : '';
    ?>
    <article class="nag-card" data-nag-card>
        <a href="<?php echo esc_url( $permalink ); ?>" class="nag-card-image-link" tabindex="-1" aria-hidden="true">
            <div class="nag-card-image">
                <?php if ( $image_url ) : ?>
                    <img src="<?php echo esc_url( $image_url ); ?>"
                         alt="<?php echo esc_attr( $title ); ?>"
                         loading="lazy" />
                <?php else : ?>
                    <div class="nag-card-image-placeholder" aria-hidden="true"></div>
                <?php endif; ?>
            </div>
        </a>
        <div class="nag-card-body">
            <div class="nag-card-meta">
                <?php if ( $cat_name ) : ?>
                    <span class="nag-tag"><?php echo esc_html( $cat_name ); ?></span>
                <?php endif; ?>
                <span class="nag-date"><?php echo esc_html( $date ); ?></span>
            </div>
            <h3 class="nag-card-title">
                <a href="<?php echo esc_url( $permalink ); ?>"><?php echo esc_html( $title ); ?></a>
            </h3>
            <p class="nag-card-excerpt"><?php echo esc_html( $excerpt ); ?></p>
        </div>
    </article>
    <?php
}
endif;
?>

<div <?php echo $wrapper_attributes; ?>>
    <section class="nag-section" data-news-article-grid
        data-per-page="<?php echo esc_attr( $posts_per_load ); ?>"
        data-offset="<?php echo esc_attr( $posts_per_load ); ?>"
        data-total="<?php echo esc_attr( $total ); ?>"
        data-category="<?php echo esc_attr( $category_id ); ?>"
        data-post-type="<?php echo esc_attr( $post_type ); ?>"
        data-rest-base="<?php echo esc_attr( $rest_base ); ?>">

        <div class="nag-inner">

            <div class="nag-grid" data-nag-grid>
                <?php
                if ( $q->have_posts() ) {
                    while ( $q->have_posts() ) {
                        $q->the_post();
                        nag_render_card( get_the_ID() );
                    }
                    wp_reset_postdata();
                }
                ?>
            </div>

            <?php if ( $has_more ) : ?>
                <div class="nag-load-sentinel" data-nag-sentinel aria-hidden="true"></div>
                <div class="nag-load-wrap" data-nag-load-wrap>
                    <span class="nag-loading-text" data-nag-loading-text><?php echo esc_html( $load_more_text ); ?></span>
                    <span class="nag-spinner" data-nag-spinner aria-hidden="true"></span>
                </div>
            <?php endif; ?>

        </div>
    </section>
</div>
