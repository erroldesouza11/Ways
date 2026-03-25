<?php
/**
 * Course Custom Post Type
 * 
 * Registers the 'course' custom post type for driving courses
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

/**
 * Register Course Custom Post Type
 */
function agent_theme_register_course_post_type() {
    $labels = array(
        'name'                  => _x('Courses', 'Post type general name', 'agent-theme'),
        'singular_name'         => _x('Course', 'Post type singular name', 'agent-theme'),
        'menu_name'             => _x('Courses', 'Admin Menu text', 'agent-theme'),
        'name_admin_bar'        => _x('Course', 'Add New on Toolbar', 'agent-theme'),
        'add_new'               => __('Add New', 'agent-theme'),
        'add_new_item'          => __('Add New Course', 'agent-theme'),
        'new_item'              => __('New Course', 'agent-theme'),
        'edit_item'             => __('Edit Course', 'agent-theme'),
        'view_item'             => __('View Course', 'agent-theme'),
        'all_items'             => __('All Courses', 'agent-theme'),
        'search_items'          => __('Search Courses', 'agent-theme'),
        'parent_item_colon'     => __('Parent Courses:', 'agent-theme'),
        'not_found'             => __('No courses found.', 'agent-theme'),
        'not_found_in_trash'    => __('No courses found in Trash.', 'agent-theme'),
        'featured_image'        => _x('Course Featured Image', 'Overrides the "Featured Image" phrase', 'agent-theme'),
        'set_featured_image'    => _x('Set course image', 'Overrides the "Set featured image" phrase', 'agent-theme'),
        'remove_featured_image' => _x('Remove course image', 'Overrides the "Remove featured image" phrase', 'agent-theme'),
        'use_featured_image'    => _x('Use as course image', 'Overrides the "Use as featured image" phrase', 'agent-theme'),
        'archives'              => _x('Course archives', 'The post type archive label', 'agent-theme'),
        'insert_into_item'      => _x('Insert into course', 'Overrides the "Insert into post" phrase', 'agent-theme'),
        'uploaded_to_this_item' => _x('Uploaded to this course', 'Overrides the "Uploaded to this post" phrase', 'agent-theme'),
        'filter_items_list'     => _x('Filter courses list', 'Screen reader text for the filter links', 'agent-theme'),
        'items_list_navigation' => _x('Courses list navigation', 'Screen reader text for the pagination', 'agent-theme'),
        'items_list'            => _x('Courses list', 'Screen reader text for the items list', 'agent-theme'),
    );

    $args = array(
        'labels'             => $labels,
        'public'             => true,
        'publicly_queryable' => true,
        'show_ui'            => true,
        'show_in_menu'       => true,
        'show_in_rest'       => true, // Enable Gutenberg editor
        'query_var'          => true,
        'rewrite'            => array('slug' => 'course'),
        'capability_type'    => 'post',
        'has_archive'        => true,
        'hierarchical'       => false,
        'menu_position'      => 20,
        'menu_icon'          => 'dashicons-welcome-learn-more',
        'supports'           => array('title', 'editor', 'excerpt', 'thumbnail', 'custom-fields'),
        'taxonomies'         => array('course_category'),
        'show_in_nav_menus'  => true,
    );

    register_post_type('course', $args);
}
add_action('init', 'agent_theme_register_course_post_type');

/**
 * Register Course Category Taxonomy
 */
function agent_theme_register_course_taxonomy() {
    $labels = array(
        'name'              => _x('Course Categories', 'taxonomy general name', 'agent-theme'),
        'singular_name'     => _x('Course Category', 'taxonomy singular name', 'agent-theme'),
        'search_items'      => __('Search Course Categories', 'agent-theme'),
        'all_items'         => __('All Course Categories', 'agent-theme'),
        'parent_item'       => __('Parent Course Category', 'agent-theme'),
        'parent_item_colon' => __('Parent Course Category:', 'agent-theme'),
        'edit_item'         => __('Edit Course Category', 'agent-theme'),
        'update_item'       => __('Update Course Category', 'agent-theme'),
        'add_new_item'      => __('Add New Course Category', 'agent-theme'),
        'new_item_name'     => __('New Course Category Name', 'agent-theme'),
        'menu_name'         => __('Categories', 'agent-theme'),
    );

    $args = array(
        'hierarchical'      => true,
        'labels'            => $labels,
        'show_ui'           => true,
        'show_admin_column' => true,
        'show_in_rest'      => true,
        'query_var'         => true,
        'rewrite'           => array('slug' => 'course-category'),
    );

    register_taxonomy('course_category', array('course'), $args);
}
add_action('init', 'agent_theme_register_course_taxonomy');

/**
 * Add Course Meta Fields
 */
function agent_theme_add_course_meta_fields() {
    add_meta_box(
        'course_details',
        __('Course Details', 'agent-theme'),
        'agent_theme_course_meta_callback',
        'course',
        'normal',
        'high'
    );
}
add_action('add_meta_boxes', 'agent_theme_add_course_meta_fields');

/**
 * Course Meta Box Callback
 */
function agent_theme_course_meta_callback($post) {
    wp_nonce_field('agent_theme_course_meta_nonce', 'course_meta_nonce');

    $price      = get_post_meta($post->ID, '_course_price', true);
    $duration   = get_post_meta($post->ID, '_course_duration', true);
    $difficulty = get_post_meta($post->ID, '_course_difficulty', true);
    $instructor = get_post_meta($post->ID, '_course_instructor', true);
    $cta_text   = get_post_meta($post->ID, '_course_cta_text', true);

    $raw_hl    = get_post_meta($post->ID, '_course_highlights', true);
    $highlights = json_decode($raw_hl ?: '[]', true);
    if (!is_array($highlights)) { $highlights = []; }
    // Ensure exactly 3 rows
    for ($i = count($highlights); $i < 3; $i++) {
        $highlights[] = ['icon' => 'clock', 'text' => ''];
    }

    $icon_options = [
        'clock'     => __('Clock', 'agent-theme'),
        'book-open' => __('Book (open)', 'agent-theme'),
        'car'       => __('Car', 'agent-theme'),
        'shield'    => __('Shield', 'agent-theme'),
        'users'     => __('Users', 'agent-theme'),
        'calendar'  => __('Calendar', 'agent-theme'),
        'check'     => __('Check', 'agent-theme'),
    ];
    ?>
    <table class="form-table">
        <tr>
            <th scope="row"><label for="course_price"><?php _e('Price', 'agent-theme'); ?></label></th>
            <td>
                <input type="text" id="course_price" name="course_price" value="<?php echo esc_attr($price); ?>" class="regular-text" placeholder="e.g., 2490 kr" />
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_duration"><?php _e('Duration', 'agent-theme'); ?></label></th>
            <td>
                <input type="text" id="course_duration" name="course_duration" value="<?php echo esc_attr($duration); ?>" class="regular-text" placeholder="e.g., 45 min" />
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_difficulty"><?php _e('Difficulty Level', 'agent-theme'); ?></label></th>
            <td>
                <select id="course_difficulty" name="course_difficulty">
                    <option value=""><?php _e('Select difficulty', 'agent-theme'); ?></option>
                    <option value="beginner" <?php selected($difficulty, 'beginner'); ?>><?php _e('Beginner', 'agent-theme'); ?></option>
                    <option value="intermediate" <?php selected($difficulty, 'intermediate'); ?>><?php _e('Intermediate', 'agent-theme'); ?></option>
                    <option value="advanced" <?php selected($difficulty, 'advanced'); ?>><?php _e('Advanced', 'agent-theme'); ?></option>
                </select>
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_instructor"><?php _e('Instructor', 'agent-theme'); ?></label></th>
            <td>
                <input type="text" id="course_instructor" name="course_instructor" value="<?php echo esc_attr($instructor); ?>" class="regular-text" />
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_cta_text"><?php _e('CTA Button Text', 'agent-theme'); ?></label></th>
            <td>
                <input type="text" id="course_cta_text" name="course_cta_text" value="<?php echo esc_attr($cta_text ?: 'Se kursdetaljer'); ?>" class="regular-text" />
                <p class="description"><?php _e('Text for the "read more" button on the course card.', 'agent-theme'); ?></p>
            </td>
        </tr>
        <tr>
            <th scope="row"><?php _e('Highlights (max 3)', 'agent-theme'); ?></th>
            <td>
                <?php for ($i = 0; $i < 3; $i++) :
                    $hl_icon = $highlights[$i]['icon'] ?? 'clock';
                    $hl_text = $highlights[$i]['text'] ?? '';
                ?>
                <div style="display:flex;gap:8px;margin-bottom:8px;align-items:center;">
                    <select name="course_highlights[<?php echo $i; ?>][icon]" style="flex:0 0 140px;">
                        <?php foreach ($icon_options as $slug => $label) : ?>
                            <option value="<?php echo esc_attr($slug); ?>" <?php selected($hl_icon, $slug); ?>><?php echo esc_html($label); ?></option>
                        <?php endforeach; ?>
                    </select>
                    <input type="text" name="course_highlights[<?php echo $i; ?>][text]" value="<?php echo esc_attr($hl_text); ?>" class="regular-text" placeholder="<?php esc_attr_e('Highlight text…', 'agent-theme'); ?>" />
                </div>
                <?php endfor; ?>
            </td>
        </tr>
    </table>
    <?php
}

/**
 * Save Course Meta Fields
 */
function agent_theme_save_course_meta($post_id) {
    // Check if nonce is valid
    if (!isset($_POST['course_meta_nonce']) || !wp_verify_nonce($_POST['course_meta_nonce'], 'agent_theme_course_meta_nonce')) {
        return;
    }

    // Check if user has permission to edit
    if (!current_user_can('edit_post', $post_id)) {
        return;
    }

    // Check if not an autosave
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) {
        return;
    }

    // Save meta fields
    if (isset($_POST['course_price'])) {
        update_post_meta($post_id, '_course_price', sanitize_text_field($_POST['course_price']));
    }
    if (isset($_POST['course_duration'])) {
        update_post_meta($post_id, '_course_duration', sanitize_text_field($_POST['course_duration']));
    }
    if (isset($_POST['course_difficulty'])) {
        update_post_meta($post_id, '_course_difficulty', sanitize_text_field($_POST['course_difficulty']));
    }
    if (isset($_POST['course_instructor'])) {
        update_post_meta($post_id, '_course_instructor', sanitize_text_field($_POST['course_instructor']));
    }
    if (isset($_POST['course_cta_text'])) {
        update_post_meta($post_id, '_course_cta_text', sanitize_text_field($_POST['course_cta_text']));
    }
    if (isset($_POST['course_highlights']) && is_array($_POST['course_highlights'])) {
        $highlights = [];
        $allowed_icons = ['clock', 'book-open', 'car', 'shield', 'users', 'calendar', 'check'];
        foreach (array_slice($_POST['course_highlights'], 0, 3) as $hl) {
            $icon = in_array($hl['icon'] ?? '', $allowed_icons, true) ? $hl['icon'] : 'clock';
            $highlights[] = [
                'icon' => $icon,
                'text' => sanitize_text_field($hl['text'] ?? ''),
            ];
        }
        update_post_meta($post_id, '_course_highlights', wp_json_encode($highlights));
    }
}
add_action('save_post', 'agent_theme_save_course_meta');

// ── Schedule Meta Box ──────────────────────────────────────────────────────────

function agent_theme_add_course_schedule_meta_box() {
    add_meta_box(
        'course_schedule',
        __('Course Schedule', 'agent-theme'),
        'agent_theme_course_schedule_callback',
        'course',
        'normal',
        'high'
    );
}
add_action('add_meta_boxes', 'agent_theme_add_course_schedule_meta_box');

function agent_theme_course_schedule_callback($post) {
    wp_nonce_field('agent_theme_course_schedule_nonce', 'course_schedule_nonce');

    $start_date       = get_post_meta($post->ID, '_course_start_date', true);
    $start_time       = get_post_meta($post->ID, '_course_start_time', true);
    $end_time         = get_post_meta($post->ID, '_course_end_time', true);
    $location         = get_post_meta($post->ID, '_course_location', true);
    $instructor       = get_post_meta($post->ID, '_course_instructor', true);
    $spots_available  = get_post_meta($post->ID, '_course_spots_available', true);
    $signup_url       = get_post_meta($post->ID, '_course_signup_url', true);
    $waitlist_url     = get_post_meta($post->ID, '_course_waitlist_url', true);
    ?>
    <table class="form-table">
        <tr>
            <th scope="row"><label for="course_start_date"><?php _e('Start Date', 'agent-theme'); ?></label></th>
            <td>
                <input type="date" id="course_start_date" name="course_start_date" value="<?php echo esc_attr($start_date); ?>" class="regular-text" />
                <p class="description"><?php _e('The date this course session runs.', 'agent-theme'); ?></p>
            </td>
        </tr>
        <tr>
            <th scope="row"><label><?php _e('Time', 'agent-theme'); ?></label></th>
            <td style="display:flex;gap:12px;align-items:center;">
                <input type="time" id="course_start_time" name="course_start_time" value="<?php echo esc_attr($start_time); ?>" />
                <span>–</span>
                <input type="time" id="course_end_time" name="course_end_time" value="<?php echo esc_attr($end_time); ?>" />
                <p class="description" style="margin:0;"><?php _e('e.g. 15:45 – 18:30', 'agent-theme'); ?></p>
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_location"><?php _e('Location', 'agent-theme'); ?></label></th>
            <td>
                <input type="text" id="course_location" name="course_location" value="<?php echo esc_attr($location); ?>" class="regular-text" placeholder="e.g. Storgata 73, Lillehammer" />
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_instructor"><?php _e('Instructor', 'agent-theme'); ?></label></th>
            <td>
                <input type="text" id="course_instructor" name="course_instructor" value="<?php echo esc_attr($instructor); ?>" class="regular-text" placeholder="e.g. Nathalia" />
                <p class="description"><?php _e('Shown in the booking calendar time slots.', 'agent-theme'); ?></p>
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_spots_available"><?php _e('Spots Available', 'agent-theme'); ?></label></th>
            <td>
                <input type="number" id="course_spots_available" name="course_spots_available" value="<?php echo esc_attr($spots_available); ?>" min="0" class="small-text" />
                <p class="description"><?php _e('Set to 0 for "Fullt". Leave empty if unlimited/no tracking.', 'agent-theme'); ?></p>
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_signup_url"><?php _e('Sign Up URL', 'agent-theme'); ?></label></th>
            <td>
                <input type="url" id="course_signup_url" name="course_signup_url" value="<?php echo esc_attr($signup_url); ?>" class="regular-text" placeholder="https://…" />
            </td>
        </tr>
        <tr>
            <th scope="row"><label for="course_waitlist_url"><?php _e('Waitlist URL', 'agent-theme'); ?></label></th>
            <td>
                <input type="url" id="course_waitlist_url" name="course_waitlist_url" value="<?php echo esc_attr($waitlist_url); ?>" class="regular-text" placeholder="https://… (optional, falls back to Sign Up URL)" />
            </td>
        </tr>
    </table>
    <?php
}

function agent_theme_save_course_schedule($post_id) {
    if (!isset($_POST['course_schedule_nonce']) || !wp_verify_nonce($_POST['course_schedule_nonce'], 'agent_theme_course_schedule_nonce')) {
        return;
    }
    if (!current_user_can('edit_post', $post_id)) { return; }
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) { return; }

    $fields = [
        '_course_start_date'      => 'sanitize_text_field',
        '_course_start_time'      => 'sanitize_text_field',
        '_course_end_time'        => 'sanitize_text_field',
        '_course_location'        => 'sanitize_text_field',
        '_course_instructor'      => 'sanitize_text_field',
        '_course_signup_url'      => 'esc_url_raw',
        '_course_waitlist_url'    => 'esc_url_raw',
    ];
    foreach ($fields as $meta_key => $sanitizer) {
        $post_key = ltrim($meta_key, '_');
        if (isset($_POST[$post_key])) {
            update_post_meta($post_id, $meta_key, $sanitizer($_POST[$post_key]));
        }
    }
    if (isset($_POST['course_spots_available']) && $_POST['course_spots_available'] !== '') {
        update_post_meta($post_id, '_course_spots_available', absint($_POST['course_spots_available']));
    } elseif (isset($_POST['course_spots_available'])) {
        delete_post_meta($post_id, '_course_spots_available');
    }
}
add_action('save_post', 'agent_theme_save_course_schedule');

/**
 * Helper function to get course price
 */
function agent_theme_get_course_price($post_id = null) {
    if (!$post_id) {
        $post_id = get_the_ID();
    }
    return get_post_meta($post_id, '_course_price', true);
}

/**
 * Helper function to get course duration
 */
function agent_theme_get_course_duration($post_id = null) {
    if (!$post_id) {
        $post_id = get_the_ID();
    }
    return get_post_meta($post_id, '_course_duration', true);
}

/**
 * Helper function to get course difficulty
 */
function agent_theme_get_course_difficulty($post_id = null) {
    if (!$post_id) {
        $post_id = get_the_ID();
    }
    return get_post_meta($post_id, '_course_difficulty', true);
}

/**
 * Helper function to get course instructor
 */
function agent_theme_get_course_instructor($post_id = null) {
    if (!$post_id) {
        $post_id = get_the_ID();
    }
    return get_post_meta($post_id, '_course_instructor', true);
}