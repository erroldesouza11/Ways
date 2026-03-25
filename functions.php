<?php
/**
 * Coretrek functions and definitions
 *
 * @link https://developer.wordpress.org/themes/basics/theme-functions/
 *
 * @package coretrek
 */
define( 'YOAST_ACTIVE', defined( 'WPSEO_VERSION' ) ? true : false );

// ── Theme Customizer — Blog / Popular Articles ────────────────────────────────
add_action( 'customize_register', function ( WP_Customize_Manager $wp_customize ) {

    $wp_customize->add_section( 'agent_theme_blog', [
        'title'       => __( 'Blog Settings', 'agent-theme' ),
        'description' => __( 'Configure blog-related display options.', 'agent-theme' ),
        'priority'    => 30,
    ] );

    // Setting: comma-separated post IDs for the "Popular Articles" sidebar widget.
    $wp_customize->add_setting( 'agent_theme_popular_article_ids', [
        'default'           => '',
        'sanitize_callback' => 'agent_theme_sanitize_post_ids',
        'transport'         => 'refresh',
    ] );

    $wp_customize->add_control( 'agent_theme_popular_article_ids', [
        'label'       => __( 'Popular Articles (Post IDs)', 'agent-theme' ),
        'description' => __( 'Enter comma-separated post IDs to display in the "Popular Articles" sidebar widget on single post pages. Leave blank to show the 3 most recent posts.', 'agent-theme' ),
        'section'     => 'agent_theme_blog',
        'type'        => 'textarea',
    ] );
} );

/**
 * Sanitize a comma-separated list of post IDs.
 *
 * @param  string $value Raw Customizer input.
 * @return string        Sanitised comma-separated integer IDs.
 */
function agent_theme_sanitize_post_ids( $value ) {
    $ids = array_filter( array_map( 'absint', explode( ',', $value ) ) );
    return implode( ',', $ids );
}

//core module inclusion
require_once __DIR__ . '/inc/theme_setup.php';

//course post type
require_once __DIR__ . '/inc/course_post_type.php';

// news post type
require_once __DIR__ . '/inc/news_post_type.php';

// cars post type
require_once __DIR__ . '/inc/cars_post_type.php';

//sample courses (for development)
require_once __DIR__ . '/inc/sample_courses.php';

//core module inclusion
require_once __DIR__ . '/core/core.php';

//core module inclusion
require_once __DIR__ . '/blocks/blocks.php';

// Header options page + settings
require_once __DIR__ . '/inc/header_settings.php';

// Footer options page + settings
require_once __DIR__ . '/inc/footer_settings.php';

//innholdsside inc file
// require_once __DIR__ . '/inc/innholdsside.php';
//breadcrumb inc file
if ( YOAST_ACTIVE ) {
    require_once __DIR__ . '/inc/breadcrumb.php';
}

// require_once __DIR__ . '/inc/courses_functions.php';
// require_once __DIR__ . '/inc/medlem_functions.php';
// require_once __DIR__ . '/inc/artikkel_functions.php';
// require_once __DIR__ . '/inc/algolia_functions.php';
// require_once __DIR__ . '/inc/product_functions.php';
// require_once __DIR__ . '/inc/category_functions.php';
// require_once __DIR__ . '/inc/user_functions.php';
// require_once __DIR__ . '/inc/block_render_functions.php';

add_action('enqueue_block_assets', 'coretrek_enqueue_scripts_styles');
function coretrek_enqueue_scripts_styles(){
    // Enqueue main theme styles from consolidated dist folder
    if ( file_exists( get_template_directory() . '/dist/styles.css' ) ) {
        wp_enqueue_style('coretrek-style', get_template_directory_uri() . "/dist/styles.css", [], filemtime(get_template_directory() . "/dist/styles.css"), "all");
    }
}

// ── Header menu registration ──────────────────────────────────────────────────
add_action( 'after_setup_theme', 'agent_theme_register_header_menu' );
function agent_theme_register_header_menu() {
    register_nav_menu( 'header-menu', __( 'Header Menu', 'agent-theme' ) );
}

// ── Render header template part ───────────────────────────────────────────────
add_action( 'wp_body_open', 'agent_theme_render_header' );
function agent_theme_render_header() {
    get_template_part( 'parts/header' );
}

// ── Render footer template part ───────────────────────────────────────────────
add_action( 'wp_footer', 'agent_theme_render_footer', 5 );
function agent_theme_render_footer() {
    get_template_part( 'parts/footer' );
}

// ── Enqueue header frontend assets ────────────────────────────────────────────
add_action( 'wp_enqueue_scripts', 'agent_theme_enqueue_header_assets' );
function agent_theme_enqueue_header_assets() {
    // Header CSS — compiled from src/js/index.js (imports styles/header.scss) → dist/main.css
    // Note: dist/main.js is already enqueued by core.php (coretrek-main-script) — no duplicate here.
    if ( file_exists( get_template_directory() . '/dist/main.css' ) ) {
        wp_enqueue_style(
            'agent-theme-header',
            get_template_directory_uri() . '/dist/main.css',
            [],
            filemtime( get_template_directory() . '/dist/main.css' )
        );
    }
}

//register pattern category
function theme_register_pattern_categories() {
    register_block_pattern_category(
        'YTF', 
        array(
            'label' => __( 'YTF', 'coretrek' ) 
        )
    );
}
add_action( 'init', 'theme_register_pattern_categories' );

function coretrek_featured_image_placeholder( $block_content, $block ) {
    // Target the specific block by its name.
    if ( 'core/post-featured-image' !== $block['blockName'] ) {
        return $block_content;
    }
    
    $has_linked_card_class = false;
    
    // Check if the block has the specific className from your template
    if ( isset( $block['attrs']['className'] ) && 
         strpos( $block['attrs']['className'], 'course-featured-image-container' ) !== false ) {
        $has_linked_card_class = true;
    }
    
    // Also check the rendered content for the class
    if ( ! $has_linked_card_class && 
         strpos( $block_content, 'course-featured-image-container' ) !== false ) {
        $has_linked_card_class = true;
    }
    
    if ( ! $has_linked_card_class ) {
        return $block_content;
    }

    // Check if content is empty (no featured image set)
    if ( empty( trim( $block_content ) ) ) {
        // Get the post ID from the block context
        $post_id = isset( $block['context']['postId'] ) ? $block['context']['postId'] : get_the_ID();
        
        // Define the path to your placeholder image.
        $placeholder_url = get_template_directory_uri() . '/assets/images/placeholder_image.svg';
        
        // Get the class name if it exists
        $class_name = isset( $block['attrs']['className'] ) ? esc_attr( $block['attrs']['className'] ) : '';
        
        $date_overlay ='';
        // Add date overlay for courses (excluding single course page)
        if ( get_post_type( $post_id ) === 'courses' && ! is_singular( 'courses' ) ) {
            $course_end_date = get_post_meta( $post_id, 'course_end_date', true );
            if ( $course_end_date ) {
                $date_obj = DateTime::createFromFormat( 'Y-m-d', $course_end_date );
                if ( $date_obj ) {
                    $day = $date_obj->format( 'd' );
                    $month = $date_obj->format( 'M' );
                    
                    $date_overlay = '<div class="course-date-overlay">
                        <div class="date-day">' . $day . '</div>
                        <div class="date-month">' . strtoupper( $month ) . '</div></div>';
                }
            }
        }

        // Create the HTML for your placeholder.
        $block_content = sprintf(
            '<figure class="wp-block-post-featured-image %s">
                <img src="%s" alt="%s" class="wp-image-placeholder" />'.$date_overlay.'
            </figure>',
            $class_name,
            esc_url( $placeholder_url ),
            esc_attr__( 'Default Image Placeholder', 'coretrek' )
        );
        
    }
    
    return $block_content;
}
add_filter( 'render_block', 'coretrek_featured_image_placeholder', 10, 2 );

//localize assets path + ensure media uploader is available in block editor
function coretrek_block_assets() {
    wp_localize_script('wp-blocks', 'coretrekThemeUrl', [
        'assets' => get_template_directory_uri() . '/assets'
    ]);
    // wp_enqueue_media() must also run here so the media modal is available
    // inside the block editor iframe context.
    if ( ! did_action( 'wp_enqueue_media' ) ) {
        wp_enqueue_media();
    }
}
add_action('enqueue_block_editor_assets', 'coretrek_block_assets');

// wp_enqueue_media() must run on admin_enqueue_scripts to initialise
// the WP media modal in the correct scope for the block editor sidebar.
function coretrek_enqueue_media_for_editor() {
    if ( ! did_action( 'wp_enqueue_media' ) ) {
        wp_enqueue_media();
    }
}
add_action( 'admin_enqueue_scripts', 'coretrek_enqueue_media_for_editor' );


function boost_ai_chat_scripts() {
   // Enqueue the Boost.ai chat panel script
    wp_enqueue_script(
        'boost-ai-chatpanel',
        'https://compendia.boost.ai/chatPanel/chatPanel.js',
        array(),
        null, 
        true 
    );
}
add_action('wp_footer', 'boost_ai_chat_scripts');


add_action( 'wp_enqueue_scripts', function () {
	wp_enqueue_style(
		'coretrek-dm-sans',
		'https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800&display=swap',
		[],
		null
	);
	
	wp_enqueue_style(
		'coretrek-poppins',
		'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800&display=swap',
		[],
		null
	);
	
	// Load custom fonts (ABC Maxi Sharp)
	wp_enqueue_style(
		'coretrek-custom-fonts',
		get_template_directory_uri() . '/assets/css/fonts.css',
		[],
		filemtime(get_template_directory() . '/assets/css/fonts.css')
	);
} );


add_action( 'enqueue_block_editor_assets', function () {
	wp_enqueue_style(
		'coretrek-dm-sans-editor',
		'https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800&display=swap',
		[],
		null
	);
	
	wp_enqueue_style(
		'coretrek-poppins-editor',
		'https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800&display=swap',
		[],
		null
	);
	
	// Load custom fonts in editor (ABC Maxi Sharp)
	wp_enqueue_style(
		'coretrek-custom-fonts-editor',
		get_template_directory_uri() . '/assets/css/fonts.css',
		[],
		filemtime(get_template_directory() . '/assets/css/fonts.css')
	);
} );

add_action( 'wp_enqueue_scripts', function () {
	// Enqueue compiled Tailwind CSS for frontend
	wp_enqueue_style(
		'tailwind-css',
		get_template_directory_uri() . '/dist/tailwind.css',
		[],
		filemtime(get_template_directory() . '/dist/tailwind.css')
	);
	
	// Enqueue GSAP for Hero Design block animations
	wp_enqueue_script(
		'gsap',
		'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
		[],
		'3.12.5',
		true
	);
	
	// Enqueue GSAP ScrollTrigger plugin
	wp_enqueue_script(
		'gsap-scrolltrigger',
		'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
		['gsap'],
		'3.12.5',
		true
	);
	
	// Enqueue scroll animations utility
	// wp_enqueue_script(
	// 	'ytf-scroll-animations',
	// 	get_template_directory_uri() . '/assets/js/scroll-animations.js',
	// 	['gsap', 'gsap-scrolltrigger'],
	// 	filemtime(get_template_directory() . '/assets/js/scroll-animations.js'),
	// 	true
	// );
} );

add_action( 'enqueue_block_editor_assets', function () {
	// Enqueue compiled Tailwind CSS for block editor (main window)
	wp_enqueue_style(
		'tailwind-css-editor',
		get_template_directory_uri() . '/dist/tailwind.css',
		[],
		filemtime(get_template_directory() . '/dist/tailwind.css')
	);
} );

// Load Tailwind CSS into the editor iframe canvas
add_action( 'after_setup_theme', function () {
	add_editor_style( 'dist/tailwind.css' );
} );

// Blockstudio LLM file rewrite
add_action('init', function() {
    add_rewrite_rule(
        'blockstudio-llm\.txt$',
        'index.php?blockstudio_llm=1',
        'top'
    );
});

add_filter('query_vars', function($vars) {
    $vars[] = 'blockstudio_llm';
    return $vars;
});

add_action('template_redirect', function() {
    if (get_query_var('blockstudio_llm')) {
        $file = WP_CONTENT_DIR . '/plugins/blockstudio/includes/llm/blockstudio-llm.txt';
        if (file_exists($file)) {
            header('Content-Type: text/plain; charset=utf-8');
            readfile($file);
        }
        exit;
    }
});