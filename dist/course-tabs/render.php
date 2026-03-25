<?php
/**
 * Course Tabs — server-side render.
 * Tabs are generated from course_category terms.
 * Course data: start date, time, location, price, spots, signup/waitlist URL.
 */

$section_label = $attributes['sectionLabel'] ?? 'KOMMENDE KURS';
$section_title = $attributes['sectionTitle'] ?? 'Meld deg på kurs';
$section_desc  = $attributes['sectionDesc']  ?? '';

// Norwegian month abbreviations
$months_no = ['', 'JAN', 'FEB', 'MAR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DES'];

$courses = get_posts([
    'post_type'      => 'course',
    'post_status'    => 'publish',
    'numberposts'    => -1,
    'meta_key'       => '_course_start_date',
    'orderby'        => 'meta_value',
    'order'          => 'ASC',
]);

if (empty($courses)) {
    return;
}

// Collect all category terms that have courses
$used_term_slugs = [];
$course_data = [];

foreach ($courses as $post) {
    $id             = $post->ID;
    $start_date     = get_post_meta($id, '_course_start_date', true);
    $start_time     = get_post_meta($id, '_course_start_time', true);
    $end_time       = get_post_meta($id, '_course_end_time', true);
    $location       = get_post_meta($id, '_course_location', true);
    $price          = get_post_meta($id, '_course_price', true);
    $spots_raw      = get_post_meta($id, '_course_spots_available', true);
    $signup_url     = get_post_meta($id, '_course_signup_url', true) ?: '#';
    $waitlist_url   = get_post_meta($id, '_course_waitlist_url', true) ?: $signup_url;

    $terms = get_the_terms($id, 'course_category');
    $term_slugs = [];
    $term_names = [];
    if (!is_wp_error($terms) && !empty($terms)) {
        foreach ($terms as $term) {
            $term_slugs[]   = $term->slug;
            $term_names[]   = $term->name;
            $used_term_slugs[$term->slug] = $term->name;
        }
    }

    // Spots logic
    $spots_set  = ($spots_raw !== '' && $spots_raw !== null && $spots_raw !== false);
    $spots_int  = $spots_set ? (int) $spots_raw : null;
    $is_full    = $spots_set && $spots_int === 0;

    // Date parts
    $day   = '';
    $month = '';
    if ($start_date) {
        $ts    = strtotime($start_date);
        $day   = date('j', $ts);
        $month = $months_no[(int) date('n', $ts)];
    }

    // Time range
    $time_range = '';
    if ($start_time && $end_time) {
        $time_range = esc_html($start_time) . ' – ' . esc_html($end_time);
    } elseif ($start_time) {
        $time_range = esc_html($start_time);
    }

    $course_data[] = compact(
        'id', 'start_date', 'day', 'month', 'time_range',
        'location', 'price', 'spots_set', 'spots_int', 'is_full',
        'signup_url', 'waitlist_url', 'term_slugs', 'term_names'
    );
}

$wrapper_attributes = get_block_wrapper_attributes(['data-course-tabs-block' => '']);
?>

<section <?php echo $wrapper_attributes; ?>>
    <div class="ct-inner">

        <!-- Section header -->
        <div class="ct-header">
            <div class="ct-header-left">
                <span class="ct-eyebrow"><?php echo esc_html($section_label); ?></span>
                <h2 class="ct-heading"><?php echo esc_html($section_title); ?></h2>
            </div>
            <?php if ($section_desc) : ?>
                <p class="ct-header-desc"><?php echo esc_html($section_desc); ?></p>
            <?php endif; ?>
        </div>

        <!-- Tab bar -->
        <div class="ct-tabs" role="tablist">
            <button class="ct-tab ct-tab--active" data-tab="all" role="tab" aria-selected="true">
                <?php esc_html_e('Alle kurs', 'agent-theme'); ?>
            </button>
            <?php foreach ($used_term_slugs as $slug => $name) : ?>
                <button class="ct-tab" data-tab="<?php echo esc_attr($slug); ?>" role="tab" aria-selected="false">
                    <?php echo esc_html($name); ?>
                </button>
            <?php endforeach; ?>
        </div>

        <!-- Course list -->
        <div class="ct-list">
            <?php foreach ($course_data as $c) :
                $is_full      = $c['is_full'];
                $spots_set    = $c['spots_set'];
                $spots_int    = $c['spots_int'];
                $cats_attr    = implode(' ', $c['term_slugs']);

                // Pill colour class
                if ($is_full) {
                    $pill_class = 'ct-pill--red';
                    $pill_text  = __('Fullt', 'agent-theme');
                } elseif ($spots_set && $spots_int <= 3) {
                    $pill_class = 'ct-pill--orange';
                    $pill_text  = sprintf(_n('%d plass tilgjengelig', '%d plasser tilgjengelig', $spots_int, 'agent-theme'), $spots_int);
                } elseif ($spots_set) {
                    $pill_class = 'ct-pill--green';
                    $pill_text  = sprintf(_n('%d plass tilgjengelig', '%d plasser tilgjengelig', $spots_int, 'agent-theme'), $spots_int);
                } else {
                    $pill_class = '';
                    $pill_text  = '';
                }
            ?>
            <div class="ct-row<?php echo $is_full ? ' ct-row--full' : ''; ?>"
                 data-categories="<?php echo esc_attr($cats_attr); ?>"
                 role="row">

                <!-- Left: date + info -->
                <div class="ct-row-left">
                    <?php if ($c['day']) : ?>
                    <div class="ct-date">
                        <span class="ct-date-day"><?php echo esc_html($c['day']); ?></span>
                        <span class="ct-date-month"><?php echo esc_html($c['month']); ?></span>
                    </div>
                    <div class="ct-divider" aria-hidden="true"></div>
                    <?php endif; ?>

                    <div class="ct-info">
                        <span class="ct-course-name"><?php echo esc_html(get_the_title($c['id'])); ?></span>
                        <div class="ct-meta">
                            <?php if ($c['time_range']) : ?>
                                <span class="ct-meta-item">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                    <?php echo $c['time_range']; ?>
                                </span>
                            <?php endif; ?>
                            <?php if ($c['location']) : ?>
                                <span class="ct-meta-item">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                                    <?php echo esc_html($c['location']); ?>
                                </span>
                            <?php endif; ?>
                        </div>
                    </div>
                </div>

                <!-- Right: price + spots + button -->
                <div class="ct-row-right">
                    <?php if ($c['price']) : ?>
                    <div class="ct-price">
                        <span class="ct-price-value"><?php echo esc_html($c['price']); ?></span>
                        <span class="ct-price-label"><?php esc_html_e('per person', 'agent-theme'); ?></span>
                    </div>
                    <?php endif; ?>

                    <?php if ($pill_text) : ?>
                    <div class="ct-pill <?php echo esc_attr($pill_class); ?>">
                        <span class="ct-pill-dot" aria-hidden="true"></span>
                        <?php echo esc_html($pill_text); ?>
                    </div>
                    <?php endif; ?>

                    <?php if ($is_full) : ?>
                        <a href="<?php echo esc_url($c['waitlist_url']); ?>" class="ct-btn ct-btn--outline">
                            <?php esc_html_e('Waitlist', 'agent-theme'); ?>
                        </a>
                    <?php else : ?>
                        <a href="<?php echo esc_url($c['signup_url']); ?>" class="ct-btn ct-btn--orange">
                            <?php esc_html_e('Sign Up', 'agent-theme'); ?>
                        </a>
                    <?php endif; ?>
                </div>

            </div>
            <?php endforeach; ?>
        </div>

    </div>
</section>
