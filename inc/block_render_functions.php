<?php 

add_filter( 'post_thumbnail_html', function ( $html, $post_id, $post_thumbnail_id, $size, $attr ) {

    // If a featured image exists, return normal output
    if ( has_post_thumbnail( $post_id ) ) {
        return $html;
    }

    // Path to placeholder image in theme
    $placeholder_url = get_stylesheet_directory_uri() . '/assets/images/placeholder_image.svg';

    // Get alt text (fallback to post title)
    $alt = esc_attr( get_the_title( $post_id ) );

    return sprintf(
        '<img src="%s" alt="%s" class="wp-post-image placeholder-image" />',
        esc_url( $placeholder_url ),
        $alt
    );

}, 10, 5 );