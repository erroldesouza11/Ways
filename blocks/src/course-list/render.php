<?php
/**
 * Course List — server-side render.
 * Displays all published 'course' CPT entries as full-width horizontal cards.
 * Badge comes from the first course_category term.
 * Highlights (icon+text) come from _course_highlights post meta (JSON).
 * CTA text comes from _course_cta_text; CTA URL is the post permalink.
 */

$section_label = $attributes['sectionLabel'] ?? 'VÅRE KLASSER';
$section_title = $attributes['sectionTitle'] ?? 'Finn riktig kurs for deg';
$section_desc  = $attributes['sectionDesc']  ?? '';

$courses = get_posts( array(
    'post_type'   => 'course',
    'post_status' => 'publish',
    'numberposts' => -1,
    'orderby'     => 'menu_order',
    'order'       => 'ASC',
) );

if ( empty( $courses ) ) {
    return;
}

// ── Inline SVG icons keyed by slug ──────────────────────────────────────────
$cl_icons = [
    'clock'     => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    'book-open' => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    'car'       => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>',
    'shield'    => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    'users'     => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    'calendar'  => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    'check'     => '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
];

$wrapper_attributes = get_block_wrapper_attributes();
?>

<section <?php echo $wrapper_attributes; ?>>
    <div class="cl-inner">

        <!-- Section header -->
        <div class="cl-header">
            <div class="cl-header-left">
                <span class="cl-eyebrow"><?php echo esc_html( $section_label ); ?></span>
                <h2 class="cl-heading"><?php echo esc_html( $section_title ); ?></h2>
            </div>
            <?php if ( $section_desc ) : ?>
                <p class="cl-header-desc"><?php echo esc_html( $section_desc ); ?></p>
            <?php endif; ?>
        </div>

        <!-- Cards stack -->
        <div class="cl-stack">
            <?php foreach ( $courses as $course ) :
                $id         = $course->ID;
                $title      = get_the_title( $id );
                $permalink  = get_permalink( $id );
                $img_url    = get_the_post_thumbnail_url( $id, 'large' );
                $excerpt    = wp_trim_words( get_the_excerpt( $id ), 30, '…' );
                $cta_text   = get_post_meta( $id, '_course_cta_text', true ) ?: 'Se kursdetaljer';

                // Badge from first course_category term
                $terms = get_the_terms( $id, 'course_category' );
                $badge = ( ! is_wp_error( $terms ) && ! empty( $terms ) ) ? $terms[0]->name : '';

                // Highlights
                $raw_hl     = get_post_meta( $id, '_course_highlights', true );
                $highlights = json_decode( $raw_hl ?: '[]', true );
                if ( ! is_array( $highlights ) ) { $highlights = []; }
                $has_highlights = ! empty( array_filter( $highlights, fn($h) => ! empty( $h['text'] ) ) );
            ?>
            <div class="cl-card">

                <!-- Left: image -->
                <div class="cl-card-image">
                    <?php if ( $img_url ) : ?>
                        <img src="<?php echo esc_url( $img_url ); ?>"
                             alt="<?php echo esc_attr( $title ); ?>"
                             loading="lazy">
                    <?php else : ?>
                        <div class="cl-image-placeholder" aria-hidden="true"></div>
                    <?php endif; ?>
                </div>

                <!-- Right: body -->
                <div class="cl-card-body">

                    <?php if ( $badge ) : ?>
                        <div class="cl-card-badge-row">
                            <span class="cl-card-badge"><?php echo esc_html( $badge ); ?></span>
                        </div>
                    <?php endif; ?>

                    <h3 class="cl-card-title"><?php echo esc_html( $title ); ?></h3>

                    <?php if ( $excerpt ) : ?>
                        <p class="cl-card-desc"><?php echo esc_html( $excerpt ); ?></p>
                    <?php endif; ?>

                    <?php if ( $has_highlights ) : ?>
                        <div class="cl-highlights">
                            <?php foreach ( $highlights as $hl ) :
                                if ( empty( $hl['text'] ) ) { continue; }
                                $icon_svg = $cl_icons[ $hl['icon'] ?? 'check' ] ?? $cl_icons['check'];
                            ?>
                                <span class="cl-highlight">
                                    <?php echo $icon_svg; ?>
                                    <?php echo esc_html( $hl['text'] ); ?>
                                </span>
                            <?php endforeach; ?>
                        </div>
                    <?php endif; ?>

                    <a href="<?php echo esc_url( $permalink ); ?>" class="cl-cta-btn">
                        <?php echo esc_html( $cta_text ); ?>
                    </a>

                </div>
            </div>
            <?php endforeach; ?>
        </div>

    </div>
</section>
