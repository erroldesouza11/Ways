<?php
/**
 * Course Cards Block Render Template
 * 
 * @param array $attributes Block attributes
 * @param string $content Block content
 * @param WP_Block $block Block instance
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Extract attributes
$section_title = $attributes['sectionTitle'] ?? 'VÅRE KURS';
$main_title = $attributes['mainTitle'] ?? 'Kjøretimer designet rundt deg';
$cta_text = $attributes['ctaText'] ?? 'Se alle kurs';
$cta_url = $attributes['ctaUrl'] ?? '#';
$number_of_courses = $attributes['numberOfCourses'] ?? 4;
$course_category = $attributes['courseCategory'] ?? '';
$show_excerpt = $attributes['showExcerpt'] ?? true;
$show_price = $attributes['showPrice'] ?? true;
$show_duration = $attributes['showDuration'] ?? true;
$button_text = $attributes['buttonText'] ?? 'Les mer';

// Query courses
$query_args = array(
    'post_type' => 'course',
    'post_status' => 'publish',
    'posts_per_page' => $number_of_courses,
    'meta_query' => array(
        'relation' => 'OR',
        array(
            'key' => '_course_price',
            'compare' => 'EXISTS'
        ),
        array(
            'key' => '_course_price',
            'compare' => 'NOT EXISTS'
        )
    )
);

// Add category filter if specified
if (!empty($course_category)) {
    $query_args['tax_query'] = array(
        array(
            'taxonomy' => 'course_category',
            'field' => 'term_id',
            'terms' => intval($course_category)
        )
    );
}

$courses_query = new WP_Query($query_args);

// Get block wrapper attributes
$wrapper_attributes = get_block_wrapper_attributes(array(
    'class' => 'course-cards-block'
));
?>

<div <?php echo $wrapper_attributes; ?>>
    <section class="course-section" data-course-cards>
        <div class="course-inner">
        <!-- Header -->
        <div class="course-header">
            <div class="course-header-content">
                <p class="course-subtitle"><?php echo esc_html($section_title); ?></p>
                <h2 class="course-title"><?php echo esc_html($main_title); ?></h2>
            </div>
            <?php if (!empty($cta_text)) : ?>
                <a href="<?php echo esc_url($cta_url); ?>" class="course-cta-button">
                    <span class="course-cta-text"><?php echo esc_html($cta_text); ?></span>
                </a>
            <?php endif; ?>
        </div>
        
        <!-- Course Grid -->
        <div class="course-grid" data-courses-container>
            <?php if ($courses_query->have_posts()) : ?>
                <?php while ($courses_query->have_posts()) : $courses_query->the_post(); ?>
                    <?php
                    $course_id = get_the_ID();
                    $course_price = get_post_meta($course_id, '_course_price', true);
                    $course_duration = get_post_meta($course_id, '_course_duration', true);
                    $course_permalink = get_permalink($course_id);
                    $course_excerpt = get_the_excerpt();
                    $featured_image = get_the_post_thumbnail_url($course_id, 'medium');
                    ?>
                    
                    <article class="course-card">
                        <div class="course-image">
                            <?php if ($featured_image) : ?>
                                <img 
                                    src="<?php echo esc_url($featured_image); ?>" 
                                    alt="<?php echo esc_attr(get_the_title()); ?>"
                                    loading="lazy"
                                />
                            <?php else : ?>
                                <div class="placeholder-image">
                                    <span><?php _e('No Image', 'agent-theme'); ?></span>
                                </div>
                            <?php endif; ?>
                        </div>
                        
                        <div class="course-content">
                            <div class="course-text">
                                <h3 class="course-card-title">
                                    <a href="<?php echo esc_url($course_permalink); ?>">
                                        <?php the_title(); ?>
                                    </a>
                                </h3>
                                <?php if ($show_excerpt && !empty($course_excerpt)) : ?>
                                    <p class="course-description">
                                        <?php echo esc_html($course_excerpt); ?>
                                    </p>
                                <?php endif; ?>
                            </div>
                            
                            <div class="course-footer">
                                <div class="course-price-area">
                                    <?php if ($show_price && !empty($course_price)) : ?>
                                        <div class="course-price-label">Starter fra</div>
                                        <div class="course-price"><?php echo esc_html($course_price); ?></div>
                                    <?php endif; ?>
                                </div>
                                <a href="<?php echo esc_url($course_permalink); ?>" class="course-button">
                                    <span class="course-button-text"><?php echo esc_html($button_text); ?></span>
                                </a>
                            </div>
                        </div>
                    </article>
                    
                <?php endwhile; ?>
                <?php wp_reset_postdata(); ?>
            <?php else : ?>
                <div class="no-courses-message">
                    <p><?php _e('No courses found. Please create some courses first.', 'agent-theme'); ?></p>
                </div>
            <?php endif; ?>
        </div>
        </div><!-- .course-inner -->
    </section>
</div>