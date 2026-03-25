<?php
/**
 * Post Article Header — server-side render.
 * Shows breadcrumb, category pill, centred title, author meta and full-width hero image.
 */

global $post;

if ( ! $post ) {
    return;
}

// postType attribute lets the template tell us whether this is a blog post,
// a news article, or a car — used for the breadcrumb parent label and URL.
$attr_post_type   = $attributes['postType'] ?? 'post';
$actual_post_type = get_post_type( $post->ID );
$is_news          = ( $attr_post_type === 'news' || $actual_post_type === 'news' );
$is_car           = ( $attr_post_type === 'car'  || $actual_post_type === 'car' );

$post_id     = $post->ID;
$title       = get_the_title( $post_id );
$categories  = get_the_category( $post_id );
$cat         = ! empty( $categories ) ? $categories[0] : null;
$date        = get_the_date( 'j. F Y', $post_id );
$author_id   = (int) $post->post_author;
$author_name = get_the_author_meta( 'display_name', $author_id );
$avatar_url  = get_avatar_url( $author_id, [ 'size' => 80 ] );
$word_count  = str_word_count( wp_strip_all_tags( apply_filters( 'the_content', $post->post_content ) ) );
$read_time   = max( 1, (int) ceil( $word_count / 200 ) );
$hero_url    = get_the_post_thumbnail_url( $post_id, 'large' );

$wrapper_attributes = get_block_wrapper_attributes( [ 'class' => 'pah-block' ] );
?>

<div <?php echo $wrapper_attributes; ?>>

    <!-- ── Article Header ─────────────────────────────────────────────── -->
    <div class="pah-header">

        <!-- Breadcrumb -->
        <nav class="pah-breadcrumb" aria-label="Breadcrumb">
            <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="pah-bc-link">Hjem</a>
            <span class="pah-bc-sep" aria-hidden="true">/</span>
            <?php if ( $is_news ) : ?>
                <a href="<?php echo esc_url( home_url( '/nyheter' ) ); ?>" class="pah-bc-link">Nyheter</a>
            <?php elseif ( $is_car ) : ?>
                <a href="<?php echo esc_url( home_url( '/biler' ) ); ?>" class="pah-bc-link">Biler</a>
            <?php else : ?>
                <a href="<?php echo esc_url( home_url( '/blogg' ) ); ?>" class="pah-bc-link">Blogg</a>
            <?php endif; ?>
            <span class="pah-bc-sep" aria-hidden="true">/</span>
            <span class="pah-bc-current"><?php echo esc_html( $title ); ?></span>
        </nav>

        <!-- Category tag -->
        <?php if ( $cat ) : ?>
            <a href="<?php echo esc_url( get_category_link( $cat->term_id ) ); ?>"
               class="pah-tag">
                <?php echo esc_html( $cat->name ); ?>
            </a>
        <?php endif; ?>

        <!-- Title -->
        <h1 class="pah-title"><?php echo esc_html( $title ); ?></h1>

        <!-- Author + date + reading time -->
        <div class="pah-meta">
            <?php if ( $avatar_url ) : ?>
                <img src="<?php echo esc_url( $avatar_url ); ?>"
                     alt="<?php echo esc_attr( $author_name ); ?>"
                     class="pah-avatar"
                     width="40" height="40"
                     loading="lazy" />
            <?php endif; ?>
            <div class="pah-meta-info">
                <span class="pah-author-name"><?php echo esc_html( $author_name ); ?></span>
                <span class="pah-date-time">
                    <?php echo esc_html( $date ); ?>
                    &middot;
                    <?php /* translators: %d reading time in minutes */
                    printf( esc_html__( '%d min lesetid', 'agent-theme' ), $read_time ); ?>
                </span>
            </div>
        </div>

    </div><!-- /.pah-header -->

    <!-- ── Hero Image ─────────────────────────────────────────────────── -->
    <?php if ( $hero_url ) : ?>
        <div class="pah-hero">
            <img src="<?php echo esc_url( $hero_url ); ?>"
                 alt="<?php echo esc_attr( $title ); ?>"
                 class="pah-hero-img"
                 loading="eager"
                 decoding="async" />
        </div>
    <?php endif; ?>

</div><!-- /.pah-block -->
