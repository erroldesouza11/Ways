<?php
/**
 * Server-side rendering for Latest Blogs block
 */

$section_title   = $attributes['sectionTitle'] ?? 'Nyheter og artikler';
$posts_to_show   = $attributes['postsToShow'] ?? 4;
$cta_text        = $attributes['ctaText'] ?? 'Vis alle blogger';
$cta_url         = $attributes['ctaUrl'] ?? '/blog';

$posts_query = new WP_Query( array(
    'post_type'      => 'post',
    'post_status'    => 'publish',
    'posts_per_page' => $posts_to_show,
    'orderby'        => 'date',
    'order'          => 'desc',
) );

$wrapper_attributes = get_block_wrapper_attributes( array(
    'class' => 'latest-blogs-block',
) );
?>

<div <?php echo $wrapper_attributes; ?>>
    <section class="blog-section" data-latest-blogs>
        <div class="blog-inner">

        <div class="blog-header">
            <h2 class="blog-title"><?php echo esc_html( $section_title ); ?></h2>
            <?php if ( ! empty( $cta_text ) ) : ?>
                <a href="<?php echo esc_url( $cta_url ); ?>" class="blog-cta-button">
                    <?php echo esc_html( $cta_text ); ?>
                </a>
            <?php endif; ?>
        </div>

        <div class="blog-grid">
            <?php if ( $posts_query->have_posts() ) : ?>
                <?php while ( $posts_query->have_posts() ) : $posts_query->the_post(); ?>
                    <?php
                    $post_id        = get_the_ID();
                    $permalink      = get_permalink( $post_id );
                    $featured_image = get_the_post_thumbnail_url( $post_id, 'medium_large' );
                    $excerpt        = get_the_excerpt();
                    ?>
                    <article class="blog-card">
                        <a href="<?php echo esc_url( $permalink ); ?>" class="blog-card-link" tabindex="-1" aria-hidden="true">
                            <div class="blog-image">
                                <?php if ( $featured_image ) : ?>
                                    <img
                                        src="<?php echo esc_url( $featured_image ); ?>"
                                        alt="<?php echo esc_attr( get_the_title() ); ?>"
                                        loading="lazy"
                                    />
                                <?php endif; ?>
                            </div>
                        </a>
                        <div class="blog-content">
                            <h3 class="blog-card-title">
                                <a href="<?php echo esc_url( $permalink ); ?>">
                                    <?php the_title(); ?>
                                </a>
                            </h3>
                            <?php if ( ! empty( $excerpt ) ) : ?>
                                <p class="blog-description"><?php echo esc_html( $excerpt ); ?></p>
                            <?php endif; ?>
                        </div>
                    </article>
                <?php endwhile; ?>
                <?php wp_reset_postdata(); ?>
            <?php else : ?>
                <p class="no-posts"><?php esc_html_e( 'No posts found.', 'agent-theme' ); ?></p>
            <?php endif; ?>
        </div>

        </div>
    </section>
</div>
