<?php
/**
 * Sample Course Data
 * 
 * Creates sample courses for testing the course cards block
 * This file should be included only during development/testing
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Create sample courses
 */
function agent_theme_create_sample_courses() {
    // Check if we already have courses
    $existing_courses = get_posts(array(
        'post_type' => 'course',
        'posts_per_page' => 1,
        'post_status' => 'any'
    ));
    
    if (!empty($existing_courses)) {
        return; // Don't create if courses already exist
    }
    
    $sample_courses = array(
        array(
            'title' => 'Trafikalt Grunnkurs (Trafikalt Grunnkurs)',
            'excerpt' => 'Ditt første skritt for å få lisensen din. Lær trafikkregler, førstehjelp og hvordan du holder deg trygg som ny sjåfør.',
            'price' => '2490 kr',
            'duration' => '45 min',
            'difficulty' => 'beginner',
            'instructor' => 'Lars Hansen'
        ),
        array(
            'title' => 'Manuelle eller automatiske kjøretimer (Klasse B)',
            'excerpt' => 'En-til-en instruksjon med sertifiserte instruktører i vår moderne bilpark.',
            'price' => '830 kr',
            'duration' => '45 min',
            'difficulty' => 'intermediate',
            'instructor' => 'Maria Olsen'
        ),
        array(
            'title' => 'Trinn-for-trinn-lisensprogram (Trinn 1–4)',
            'excerpt' => 'Følg Norges offisielle treningsstige for å bli en trygg og dyktig sjåfør – inkludert kjøring i trafikken, teori, sikkerhetsløype og nattkjøring.',
            'price' => '3690 kr',
            'duration' => '180 min',
            'difficulty' => 'advanced',
            'instructor' => 'Erik Andersen'
        ),
        array(
            'title' => 'BE / B96 Tilhengerlisens',
            'excerpt' => 'Trenger du å taue trygt og lovlig? Vi tilbyr full BE- og B96-opplæring.',
            'price' => '1200 kr',
            'duration' => '75 min',
            'difficulty' => 'intermediate',
            'instructor' => 'Kari Nordahl'
        )
    );
    
    foreach ($sample_courses as $course_data) {
        // Create the course post
        $post_id = wp_insert_post(array(
            'post_title' => $course_data['title'],
            'post_excerpt' => $course_data['excerpt'],
            'post_content' => '<p>' . $course_data['excerpt'] . '</p><p>Dette kurset gir deg den nødvendige kunnskapen og ferdighetene for å bli en trygg sjåfør.</p>',
            'post_status' => 'publish',
            'post_type' => 'course',
            'post_author' => 1
        ));
        
        if ($post_id && !is_wp_error($post_id)) {
            // Add meta fields
            update_post_meta($post_id, '_course_price', $course_data['price']);
            update_post_meta($post_id, '_course_duration', $course_data['duration']);
            update_post_meta($post_id, '_course_difficulty', $course_data['difficulty']);
            update_post_meta($post_id, '_course_instructor', $course_data['instructor']);
        }
    }
}

// Hook to create sample courses on theme activation or when visiting admin
add_action('after_switch_theme', 'agent_theme_create_sample_courses');
add_action('admin_init', 'agent_theme_create_sample_courses');