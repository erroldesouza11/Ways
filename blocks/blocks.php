<?php
/*
    Module Name: Coretrek Basic
    Description: Module that adds Coretrek blocks
    Version: 3.0
    Author: Coretrek
*/


/**
 * Include Basic Blocks Category
 */
// require_once __DIR__ . '/templates/author-title.php';
// require_once __DIR__ . '/templates/case-logo.php';
// require_once __DIR__ . '/templates/breadcrumbs.php';
// require_once __DIR__ . '/templates/logo.php';
// require_once __DIR__ . '/templates/share.php';
// require_once __DIR__ . '/templates/post-featured-video.php';
// require_once __DIR__ . '/templates/post-reading-time.php';
// require_once __DIR__ . '/templates/service-icon.php';

function register_ytf_blocks() {
	// Automatically register all blocks in the dist directory
	$dist_dir = get_template_directory() . '/dist';
	
	if ( is_dir( $dist_dir ) ) {
		$block_dirs = array_filter( glob( $dist_dir . '/*' ), 'is_dir' );
		
		foreach ( $block_dirs as $block_dir ) {
			$block_json_path = $block_dir . '/block.json';
			
			// Only register if block.json exists
			if ( file_exists( $block_json_path ) ) {
				$block_name = basename( $block_dir );
				
				// Special handling for course-cards block with render callback
				if ( $block_name === 'course-cards' ) {
					register_block_type( $block_dir, array(
						'render_callback' => 'render_course_cards_block'
					) );
				} else {
					register_block_type( $block_dir );
				}
			}
		}
	}
}

/**
 * Render callback for course-cards block
 */
function render_course_cards_block( $attributes, $content, $block ) {
	ob_start();
	include get_template_directory() . '/blocks/src/course-cards/render.php';
	return ob_get_clean();
}

add_action( 'init', 'register_ytf_blocks' );

// ── Newsletter AJAX handler ────────────────────────────────────────────────────

/**
 * Handle newsletter subscription from the news-newsletter block.
 * Stores subscriber emails in wp_options as a JSON array.
 */
function agent_theme_newsletter_subscribe() {
    check_ajax_referer( 'news_newsletter_subscribe', 'nonce' );

    $email = sanitize_email( wp_unslash( $_POST['email'] ?? '' ) );

    if ( ! is_email( $email ) ) {
        wp_send_json_error( array( 'message' => 'Ugyldig e-postadresse.' ) );
    }

    $subscribers = (array) get_option( 'agent_theme_newsletter_subscribers', array() );

    if ( in_array( $email, $subscribers, true ) ) {
        wp_send_json_success( array( 'message' => 'Du er allerede abonnert!' ) );
    }

    $subscribers[] = $email;
    update_option( 'agent_theme_newsletter_subscribers', $subscribers );

    wp_send_json_success( array( 'message' => 'Takk! Du er nå abonnert.' ) );
}

add_action( 'wp_ajax_news_newsletter_subscribe',        'agent_theme_newsletter_subscribe' );
add_action( 'wp_ajax_nopriv_news_newsletter_subscribe', 'agent_theme_newsletter_subscribe' );

// ── Contact Us AJAX handler ────────────────────────────────────────────────────

/**
 * Handle contact form submission from the contact-us block.
 * Sends an email to the configured recipient (or admin email as fallback).
 */
function agent_theme_contact_us_submit() {
    check_ajax_referer( 'contact_us_submit', 'nonce' );

    $name      = sanitize_text_field( wp_unslash( $_POST['name']      ?? '' ) );
    $email     = sanitize_email(      wp_unslash( $_POST['email']     ?? '' ) );
    $phone     = sanitize_text_field( wp_unslash( $_POST['phone']     ?? '' ) );
    $topic     = sanitize_text_field( wp_unslash( $_POST['topic']     ?? '' ) );
    $message   = sanitize_textarea_field( wp_unslash( $_POST['message']  ?? '' ) );
    $recipient = sanitize_email(      wp_unslash( $_POST['recipient'] ?? '' ) );

    if ( ! $name || ! is_email( $email ) || ! $message ) {
        wp_send_json_error( array( 'message' => 'Vennligst fyll ut alle obligatoriske felt.' ) );
    }

    if ( ! $recipient || ! is_email( $recipient ) ) {
        $recipient = get_option( 'admin_email' );
    }

    $subject = sprintf( '[Kontaktskjema] %s — %s', $topic ?: 'Ingen emne', $name );

    $body  = "Navn: {$name}\n";
    $body .= "E-post: {$email}\n";
    if ( $phone ) { $body .= "Telefon: {$phone}\n"; }
    if ( $topic ) { $body .= "Emne: {$topic}\n"; }
    $body .= "\nMelding:\n{$message}";

    $headers = array(
        'Content-Type: text/plain; charset=UTF-8',
        "Reply-To: {$name} <{$email}>",
    );

    // Always save submission to the database so no data is lost even if email fails.
    $submissions   = (array) get_option( 'agent_theme_contact_submissions', array() );
    $submissions[] = array(
        'time'      => current_time( 'mysql' ),
        'name'      => $name,
        'email'     => $email,
        'phone'     => $phone,
        'topic'     => $topic,
        'message'   => $message,
        'recipient' => $recipient,
    );
    update_option( 'agent_theme_contact_submissions', $submissions );

    // Attempt to send email — failure does not block the response.
    wp_mail( $recipient, $subject, $body, $headers );

    wp_send_json_success( array( 'message' => 'Takk! Vi kontakter deg snart.' ) );
}

add_action( 'wp_ajax_contact_us_submit',        'agent_theme_contact_us_submit' );
add_action( 'wp_ajax_nopriv_contact_us_submit', 'agent_theme_contact_us_submit' );

// ── Booking Form AJAX handlers ─────────────────────────────────────────────────

/**
 * Return dates in a given YYYY-MM month that have at least one available course slot.
 * Optionally filtered by course_category slug.
 */
function agent_theme_bk_get_dates() {
    check_ajax_referer( 'booking_form', 'nonce' );

    $month    = sanitize_text_field( wp_unslash( $_POST['month']    ?? '' ) ); // YYYY-MM
    $category = sanitize_text_field( wp_unslash( $_POST['category'] ?? '' ) );

    if ( ! preg_match( '/^\d{4}-\d{2}$/', $month ) ) {
        wp_send_json_error( array( 'message' => 'Invalid month.' ) );
    }

    $args = array(
        'post_type'      => 'course',
        'post_status'    => 'publish',
        'posts_per_page' => -1,
        'meta_query'     => array(
            array( 'key' => '_course_start_date', 'value' => $month, 'compare' => 'LIKE' ),
        ),
    );

    if ( $category ) {
        $args['tax_query'] = array(
            array( 'taxonomy' => 'course_category', 'field' => 'slug', 'terms' => $category ),
        );
    }

    $query = new WP_Query( $args );
    $dates = array();

    foreach ( $query->posts as $post ) {
        $date  = get_post_meta( $post->ID, '_course_start_date', true );
        $spots = get_post_meta( $post->ID, '_course_spots_available', true );
        // Exclude fully-booked: spots = '0' means full; empty/null means unlimited
        $is_full = ( $spots !== '' && $spots !== null && (int) $spots === 0 );
        if ( ! $is_full && $date ) {
            $dates[] = $date;
        }
    }

    wp_send_json_success( array( 'dates' => array_values( array_unique( $dates ) ) ) );
}

/**
 * Return time slots for a specific YYYY-MM-DD date, optionally filtered by category.
 */
function agent_theme_bk_get_slots() {
    check_ajax_referer( 'booking_form', 'nonce' );

    $date     = sanitize_text_field( wp_unslash( $_POST['date']     ?? '' ) );
    $category = sanitize_text_field( wp_unslash( $_POST['category'] ?? '' ) );

    if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
        wp_send_json_error( array( 'message' => 'Invalid date.' ) );
    }

    $args = array(
        'post_type'      => 'course',
        'post_status'    => 'publish',
        'posts_per_page' => -1,
        'meta_key'       => '_course_start_time',
        'orderby'        => 'meta_value',
        'order'          => 'ASC',
        'meta_query'     => array(
            array( 'key' => '_course_start_date', 'value' => $date, 'compare' => '=' ),
        ),
    );

    if ( $category ) {
        $args['tax_query'] = array(
            array( 'taxonomy' => 'course_category', 'field' => 'slug', 'terms' => $category ),
        );
    }

    $query = new WP_Query( $args );
    $slots = array();

    foreach ( $query->posts as $post ) {
        $start  = get_post_meta( $post->ID, '_course_start_time',      true );
        $end    = get_post_meta( $post->ID, '_course_end_time',        true );
        $instr  = get_post_meta( $post->ID, '_course_instructor',      true );
        $spots  = get_post_meta( $post->ID, '_course_spots_available', true );
        $is_full = ( $spots !== '' && $spots !== null && (int) $spots === 0 );

        $time_label = $start;
        if ( $end ) { $time_label .= ' – ' . $end; }

        $slots[] = array(
            'postId'     => $post->ID,
            'time'       => $time_label,
            'startTime'  => $start,
            'instructor' => $instr ?: '',
            'spotsLeft'  => ( $spots === '' || $spots === null ) ? null : (int) $spots,
            'isFull'     => $is_full,
        );
    }

    $ts        = strtotime( $date );
    $day_label = $ts ? date_i18n( 'l, F j', $ts ) : $date;

    wp_send_json_success( array( 'slots' => $slots, 'dayLabel' => $day_label ) );
}

/**
 * Submit a booking request and send confirmation email.
 */
function agent_theme_bk_submit() {
    check_ajax_referer( 'booking_form', 'nonce' );

    $first_name  = sanitize_text_field(      wp_unslash( $_POST['firstName']   ?? '' ) );
    $last_name   = sanitize_text_field(      wp_unslash( $_POST['lastName']    ?? '' ) );
    $email       = sanitize_email(           wp_unslash( $_POST['email']       ?? '' ) );
    $phone       = sanitize_text_field(      wp_unslash( $_POST['phone']       ?? '' ) );
    $notes       = sanitize_textarea_field(  wp_unslash( $_POST['notes']       ?? '' ) );
    $lesson      = sanitize_text_field(      wp_unslash( $_POST['lessonTitle'] ?? '' ) );
    $date        = sanitize_text_field(      wp_unslash( $_POST['date']        ?? '' ) );
    $time        = sanitize_text_field(      wp_unslash( $_POST['time']        ?? '' ) );
    $instructor  = sanitize_text_field(      wp_unslash( $_POST['instructor']  ?? '' ) );
    $recipient   = sanitize_email(           wp_unslash( $_POST['recipient']   ?? '' ) );

    if ( ! $first_name || ! $last_name || ! is_email( $email ) || ! $phone ) {
        wp_send_json_error( array( 'message' => 'Vennligst fyll ut alle obligatoriske felt.' ) );
    }

    if ( ! $recipient || ! is_email( $recipient ) ) {
        $recipient = get_option( 'admin_email' );
    }

    $subject  = sprintf( '[Booking] %s — %s %s', $lesson, $first_name, $last_name );
    $body     = "Ny bookingforespørsel\n\n";
    $body    .= "Navn: $first_name $last_name\n";
    $body    .= "E-post: $email\n";
    $body    .= "Telefon: $phone\n\n";
    $body    .= "Timetype: $lesson\n";
    $body    .= "Dato: $date\n";
    $body    .= "Tid: $time\n";
    if ( $instructor ) { $body .= "Instruktør: $instructor\n"; }
    if ( $notes )      { $body .= "\nMerknad:\n$notes"; }

    $headers = array(
        'Content-Type: text/plain; charset=UTF-8',
        "Reply-To: $first_name $last_name <$email>",
    );

    // Always save submission to the database so no data is lost even if email fails.
    $bookings   = (array) get_option( 'agent_theme_booking_submissions', array() );
    $bookings[] = array(
        'time'        => current_time( 'mysql' ),
        'firstName'   => $first_name,
        'lastName'    => $last_name,
        'email'       => $email,
        'phone'       => $phone,
        'notes'       => $notes,
        'lessonTitle' => $lesson,
        'date'        => $date,
        'time_slot'   => $time,
        'instructor'  => $instructor,
        'recipient'   => $recipient,
    );
    update_option( 'agent_theme_booking_submissions', $bookings );

    // Attempt to send email — failure does not block the response.
    wp_mail( $recipient, $subject, $body, $headers );

    wp_send_json_success( array( 'message' => 'Takk! Vi bekrefter bookingen din via e-post eller telefon snart.' ) );
}

add_action( 'wp_ajax_bk_get_dates',        'agent_theme_bk_get_dates' );
add_action( 'wp_ajax_nopriv_bk_get_dates', 'agent_theme_bk_get_dates' );
add_action( 'wp_ajax_bk_get_slots',        'agent_theme_bk_get_slots' );
add_action( 'wp_ajax_nopriv_bk_get_slots', 'agent_theme_bk_get_slots' );
add_action( 'wp_ajax_bk_submit',           'agent_theme_bk_submit' );
add_action( 'wp_ajax_nopriv_bk_submit',    'agent_theme_bk_submit' );

// ── Admin: Submissions inbox ───────────────────────────────────────────────────

function agent_theme_submissions_menu() {
    add_menu_page(
        __( 'Form Submissions', 'agent-theme' ),
        __( 'Submissions', 'agent-theme' ),
        'manage_options',
        'agent-theme-submissions',
        'agent_theme_submissions_page',
        'dashicons-email-alt',
        30
    );
}
add_action( 'admin_menu', 'agent_theme_submissions_menu' );

function agent_theme_submissions_page() {
    if ( ! current_user_can( 'manage_options' ) ) { return; }

    // Handle clear actions.
    if ( isset( $_POST['clear_contact'] ) && check_admin_referer( 'agent_theme_clear_submissions' ) ) {
        delete_option( 'agent_theme_contact_submissions' );
    }
    if ( isset( $_POST['clear_booking'] ) && check_admin_referer( 'agent_theme_clear_submissions' ) ) {
        delete_option( 'agent_theme_booking_submissions' );
    }

    $contacts = array_reverse( (array) get_option( 'agent_theme_contact_submissions', array() ) );
    $bookings = array_reverse( (array) get_option( 'agent_theme_booking_submissions', array() ) );

    echo '<div class="wrap"><h1>' . esc_html__( 'Form Submissions', 'agent-theme' ) . '</h1>';
    echo '<form method="post" style="display:inline">';
    wp_nonce_field( 'agent_theme_clear_submissions' );

    // Contact submissions.
    echo '<h2>' . esc_html__( 'Contact Us', 'agent-theme' ) . ' (' . count( $contacts ) . ')</h2>';
    if ( $contacts ) {
        echo '<table class="widefat striped"><thead><tr><th>Time</th><th>Name</th><th>Email</th><th>Phone</th><th>Topic</th><th>Message</th></tr></thead><tbody>';
        foreach ( $contacts as $row ) {
            echo '<tr>';
            echo '<td>' . esc_html( $row['time'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['name'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['email'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['phone'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['topic'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['message'] ?? '' ) . '</td>';
            echo '</tr>';
        }
        echo '</tbody></table>';
        submit_button( __( 'Clear contact submissions', 'agent-theme' ), 'secondary', 'clear_contact', false );
    } else {
        echo '<p>' . esc_html__( 'No contact submissions yet.', 'agent-theme' ) . '</p>';
    }

    // Booking submissions.
    echo '<h2 style="margin-top:2em">' . esc_html__( 'Booking Requests', 'agent-theme' ) . ' (' . count( $bookings ) . ')</h2>';
    if ( $bookings ) {
        echo '<table class="widefat striped"><thead><tr><th>Time</th><th>Name</th><th>Email</th><th>Phone</th><th>Lesson</th><th>Date</th><th>Time Slot</th><th>Instructor</th><th>Notes</th></tr></thead><tbody>';
        foreach ( $bookings as $row ) {
            echo '<tr>';
            echo '<td>' . esc_html( $row['time'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( ( $row['firstName'] ?? '' ) . ' ' . ( $row['lastName'] ?? '' ) ) . '</td>';
            echo '<td>' . esc_html( $row['email'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['phone'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['lessonTitle'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['date'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['time_slot'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['instructor'] ?? '' ) . '</td>';
            echo '<td>' . esc_html( $row['notes'] ?? '' ) . '</td>';
            echo '</tr>';
        }
        echo '</tbody></table>';
        submit_button( __( 'Clear booking submissions', 'agent-theme' ), 'secondary', 'clear_booking', false );
    } else {
        echo '<p>' . esc_html__( 'No booking submissions yet.', 'agent-theme' ) . '</p>';
    }

    echo '</form></div>';
}

// function unregister_wp_core_patterns() {
// 	// let's remove native patterns
// 	remove_theme_support( 'core-block-patterns' );
// 	unregister_block_pattern_category( 'buttons' );
// 	unregister_block_pattern_category( 'columns' );
// 	unregister_block_pattern_category( 'gallery' );
// 	unregister_block_pattern_category( 'header' );
// 	unregister_block_pattern_category( 'text' );
// 	unregister_block_pattern_category( 'uncategorized' );
// }

// add_action( 'after_setup_theme', 'unregister_wp_core_patterns' );

add_filter( 'block_categories_all', function( $categories, $post ) {
    //add helper category
    $categories[] = array(
		'slug'  => 'helper',
		'title' => 'Hjelper'
	);

    // add category to first
    return array_merge(
        [
            [
                'slug'  => 'ytf',
                'title' => __( 'YTF', 'ytf' ),
            ],
        ],
        $categories
    );
}, 10, 2 );