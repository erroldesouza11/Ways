<?php
/**
 * News – Featured Article block render template.
 * Queries the selected post (or latest post if none selected).
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

$section_title   = $attributes['sectionTitle']  ?? 'Fremhevet artikkel';
$view_all_text   = $attributes['viewAllText']   ?? 'Se alle artikler';
$view_all_url    = $attributes['viewAllUrl']    ?? '/nyheter';
$selected_id     = intval( $attributes['selectedPostId'] ?? 0 );
$read_more_text  = $attributes['readMoreText']  ?? 'Les mer';
$post_type       = in_array( $attributes['postType'] ?? 'post', array( 'post', 'news' ), true )
                   ? $attributes['postType']
                   : 'post';

// Resolve the post/news to feature.
if ( $selected_id > 0 ) {
    $post = get_post( $selected_id );
    // Guard: ensure resolved item belongs to the selected post type.
    if ( $post && $post->post_type !== $post_type ) {
        $post = null;
    }
} else {
    $posts = get_posts( array( 'numberposts' => 1, 'post_type' => $post_type, 'post_status' => 'publish' ) );
    $post  = $posts[0] ?? null;
}

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'news-featured-block' ) );
?>

<div <?php echo $wrapper_attributes; ?>>
    <section class="nf-section" data-news-featured>
        <div class="nf-inner">

            <?php /* ── Header row ── */ ?>
            <div class="nf-header">
                <h2 class="nf-section-title"><?php echo esc_html( $section_title ); ?></h2>
                <?php if ( ! empty( $view_all_text ) ) : ?>
                    <a href="<?php echo esc_url( $view_all_url ); ?>" class="nf-view-all">
                        <?php echo esc_html( $view_all_text ); ?>
                    </a>
                <?php endif; ?>
            </div>

            <?php if ( $post ) :
                $image_url  = get_the_post_thumbnail_url( $post->ID, 'large' );
                $permalink  = get_permalink( $post->ID );
                $date       = get_the_date( 'j. F Y', $post->ID );
                $excerpt    = wp_trim_words( get_the_excerpt( $post->ID ), 28, '…' );
                $categories = get_the_category( $post->ID );
                $cat_name   = ! empty( $categories ) ? $categories[0]->name : '';
            ?>
            <a href="<?php echo esc_url( $permalink ); ?>" class="nf-card" aria-label="<?php echo esc_attr( get_the_title( $post->ID ) ); ?>">

                <?php /* ── Left: image ── */ ?>
                <div class="nf-card-image">
                    <?php if ( $image_url ) : ?>
                        <img src="<?php echo esc_url( $image_url ); ?>"
                             alt="<?php echo esc_attr( get_the_title( $post->ID ) ); ?>"
                             loading="lazy" />
                    <?php else : ?>
                        <div class="nf-card-image-placeholder" aria-hidden="true"></div>
                    <?php endif; ?>
                </div>

                <?php /* ── Right: body ── */ ?>
                <div class="nf-card-body">

                    <div class="nf-card-meta">
                        <?php if ( $cat_name ) : ?>
                            <span class="nf-tag"><?php echo esc_html( $cat_name ); ?></span>
                        <?php endif; ?>
                        <span class="nf-date"><?php echo esc_html( $date ); ?></span>
                    </div>

                    <h3 class="nf-card-heading">
                        <?php echo esc_html( get_the_title( $post->ID ) ); ?>
                    </h3>

                    <p class="nf-card-excerpt">
                        <?php echo esc_html( $excerpt ); ?>
                    </p>

                    <span class="nf-cta-btn">
                        <?php echo esc_html( $read_more_text ); ?>
                    </span>

                </div>
            </a>
            <?php else : ?>
            <p class="nf-no-post"><?php esc_html_e( 'No post found. Select a post in the block settings.', 'agent-theme' ); ?></p>
            <?php endif; ?>

        </div>
    </section>
</div>
