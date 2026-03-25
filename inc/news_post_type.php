<?php
/**
 * News Custom Post Type
 *
 * Registered as 'news', accessible at /nyheter/.
 * Shares the built-in 'category' taxonomy so existing category filters work
 * across both Posts and News in the article-grid and featured blocks.
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

function agent_theme_register_news_cpt() {
    $labels = array(
        'name'                  => _x( 'Nyheter', 'post type general name', 'agent-theme' ),
        'singular_name'         => _x( 'Nyhet', 'post type singular name', 'agent-theme' ),
        'menu_name'             => __( 'Nyheter', 'agent-theme' ),
        'add_new'               => __( 'Legg til nyhet', 'agent-theme' ),
        'add_new_item'          => __( 'Legg til ny nyhet', 'agent-theme' ),
        'edit_item'             => __( 'Rediger nyhet', 'agent-theme' ),
        'new_item'              => __( 'Ny nyhet', 'agent-theme' ),
        'view_item'             => __( 'Se nyhet', 'agent-theme' ),
        'search_items'          => __( 'Søk nyheter', 'agent-theme' ),
        'not_found'             => __( 'Ingen nyheter funnet.', 'agent-theme' ),
        'not_found_in_trash'    => __( 'Ingen nyheter i papirkurven.', 'agent-theme' ),
        'all_items'             => __( 'Alle nyheter', 'agent-theme' ),
        'archives'              => __( 'Nyhetsarkiv', 'agent-theme' ),
        'attributes'            => __( 'Nyhetsattributter', 'agent-theme' ),
    );

    register_post_type(
        'news',
        array(
            'labels'             => $labels,
            'public'             => true,
            'publicly_queryable' => true,
            'show_ui'            => true,
            'show_in_menu'       => true,
            'show_in_nav_menus'  => true,
            'show_in_rest'       => true,   // Enables Gutenberg + REST API
            'rest_base'          => 'news', // /wp-json/wp/v2/news
            'has_archive'        => 'nyheter',
            'rewrite'            => array( 'slug' => 'nyheter', 'with_front' => false ),
            'supports'           => array( 'title', 'editor', 'thumbnail', 'excerpt', 'author', 'custom-fields' ),
            'menu_icon'          => 'dashicons-megaphone',
            'menu_position'      => 5,
            'taxonomies'         => array( 'category' ), // shared with posts
            'capability_type'    => 'post',
        )
    );
}
add_action( 'init', 'agent_theme_register_news_cpt' );

/**
 * Flush rewrite rules on theme activation to register the /nyheter/ slug.
 * Note: Only runs once on activation — safe to keep here.
 */
function agent_theme_news_flush_rewrites() {
    agent_theme_register_news_cpt();
    flush_rewrite_rules();
}
add_action( 'after_switch_theme', 'agent_theme_news_flush_rewrites' );
