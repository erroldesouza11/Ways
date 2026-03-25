<?php
/**
 * Contact Us — server-side render.
 * Renders the two-column contact section + AJAX form.
 * Nonce and ajaxurl are injected via data attributes for view.js.
 */

$section_label  = $attributes['sectionLabel']   ?? 'WAYS TRAFIKKSKOLE';
$section_title  = $attributes['sectionTitle']   ?? 'Vi er her for å hjelpe';
$section_desc   = $attributes['sectionDesc']    ?? '';
$phone          = $attributes['phone']          ?? '';
$email_addr     = $attributes['email']          ?? '';
$address        = $attributes['address']        ?? 'Storgata 73, 3rd floor · Lillehammer';
$response_time  = $attributes['responseTime']   ?? '';
$map_lat        = $attributes['mapLat']         ?? '61.1153';
$map_lng        = $attributes['mapLng']         ?? '10.4649';
$form_title     = $attributes['formTitle']      ?? 'Send oss en melding';
$form_subtitle  = $attributes['formSubtitle']   ?? '';
$topic_options  = $attributes['topicOptions']   ?? ['Kjøretime', 'Gratis introduksjonsmøte', 'Kurs og priser', 'Annet'];
$submit_text    = $attributes['submitText']     ?? 'Send Message';
$privacy_note   = $attributes['privacyNote']    ?? '';
$recipient      = $attributes['emailRecipient'] ?? get_option('admin_email');

$nonce = wp_create_nonce('contact_us_submit');

$detail_rows = [
    ['icon' => 'phone',   'label' => __('Telefon', 'agent-theme'),  'value' => $phone,         'href' => $phone   ? 'tel:+47' . preg_replace('/\s+/', '', $phone) : ''],
    ['icon' => 'mail',    'label' => __('E-post', 'agent-theme'),   'value' => $email_addr,    'href' => $email_addr ? 'mailto:' . $email_addr : ''],
    ['icon' => 'map-pin', 'label' => __('Adresse', 'agent-theme'),  'value' => $address,       'href' => ''],
    ['icon' => 'clock',   'label' => __('Svartid', 'agent-theme'),  'value' => $response_time, 'href' => ''],
];

$detail_icons = [
    'phone'   => '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.65 3.47 2 2 0 0 1 3.62 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    'mail'    => '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    'map-pin' => '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    'clock'   => '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
];

// Enqueue Leaflet in <head> so it is guaranteed to be ready before view.js runs.
// wp_script_is guard prevents double-enqueue if two instances are on the same page.
if ( ! wp_script_is( 'leaflet', 'enqueued' ) ) {
    wp_enqueue_style(
        'leaflet',
        'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
        [],
        '1.9.4'
    );
    wp_enqueue_script(
        'leaflet',
        'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
        [],
        '1.9.4',
        false  // false = output in <head>, not footer — ensures window.L is ready before view.js
    );
}

$wrapper_attributes = get_block_wrapper_attributes([
    'data-contact-us-block' => '',
    'data-nonce'            => esc_attr($nonce),
    'data-ajax-url'         => esc_attr(admin_url('admin-ajax.php')),
    'data-recipient'        => esc_attr($recipient),
]);
?>

<section <?php echo $wrapper_attributes; ?>>
    <div class="cu-inner">

        <!-- Left column: info -->
        <div class="cu-left">
            <div class="cu-section-header">
                <span class="cu-eyebrow"><?php echo esc_html($section_label); ?></span>
                <h2 class="cu-heading"><?php echo esc_html($section_title); ?></h2>
            </div>
            <?php if ($section_desc) : ?>
                <p class="cu-desc"><?php echo esc_html($section_desc); ?></p>
            <?php endif; ?>

            <div class="cu-details">
                <?php foreach ($detail_rows as $row) :
                    if (!$row['value']) { continue; }
                ?>
                    <div class="cu-detail-row">
                        <div class="cu-detail-icon-bg" aria-hidden="true">
                            <?php echo $detail_icons[$row['icon']]; ?>
                        </div>
                        <div class="cu-detail-texts">
                            <span class="cu-detail-label"><?php echo esc_html($row['label']); ?></span>
                            <?php if ($row['href']) : ?>
                                <a href="<?php echo esc_url($row['href']); ?>" class="cu-detail-value">
                                    <?php echo esc_html($row['value']); ?>
                                </a>
                            <?php else : ?>
                                <span class="cu-detail-value"><?php echo esc_html($row['value']); ?></span>
                            <?php endif; ?>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>

            <div
                class="cu-map"
                data-map-container
                data-lat="<?php echo esc_attr($map_lat); ?>"
                data-lng="<?php echo esc_attr($map_lng); ?>"
                data-address="<?php echo esc_attr($address); ?>"
                aria-label="<?php esc_attr_e('Map', 'agent-theme'); ?>"
                role="region"
            ></div>
        </div>

        <!-- Right column: form -->
        <div class="cu-right">
            <h3 class="cu-form-title"><?php echo esc_html($form_title); ?></h3>
            <?php if ($form_subtitle) : ?>
                <p class="cu-form-subtitle"><?php echo esc_html($form_subtitle); ?></p>
            <?php endif; ?>

            <form class="cu-form" novalidate data-contact-form>
                <div class="cu-form-row">
                    <div class="cu-field">
                        <label class="cu-label" for="cu-name"><?php esc_html_e('Fullt navn', 'agent-theme'); ?> <span aria-hidden="true">*</span></label>
                        <input class="cu-input" type="text" id="cu-name" name="name" placeholder="<?php esc_attr_e('Ditt fulle navn', 'agent-theme'); ?>" required autocomplete="name" />
                    </div>
                    <div class="cu-field">
                        <label class="cu-label" for="cu-phone"><?php esc_html_e('Telefonnummer', 'agent-theme'); ?></label>
                        <input class="cu-input" type="tel" id="cu-phone" name="phone" placeholder="+47 000 00 000" autocomplete="tel" />
                    </div>
                </div>

                <div class="cu-field">
                    <label class="cu-label" for="cu-email"><?php esc_html_e('E-postadresse', 'agent-theme'); ?> <span aria-hidden="true">*</span></label>
                    <input class="cu-input" type="email" id="cu-email" name="email" placeholder="your@email.com" required autocomplete="email" />
                </div>

                <div class="cu-field">
                    <label class="cu-label" for="cu-topic"><?php esc_html_e('Emne', 'agent-theme'); ?></label>
                    <div class="cu-select-wrap">
                        <select class="cu-input cu-select" id="cu-topic" name="topic">
                            <option value=""><?php esc_html_e('Velg et emne…', 'agent-theme'); ?></option>
                            <?php foreach ($topic_options as $opt) : ?>
                                <option value="<?php echo esc_attr($opt); ?>"><?php echo esc_html($opt); ?></option>
                            <?php endforeach; ?>
                        </select>
                        <svg class="cu-select-arrow" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
                    </div>
                </div>

                <div class="cu-field">
                    <label class="cu-label" for="cu-message"><?php esc_html_e('Melding', 'agent-theme'); ?> <span aria-hidden="true">*</span></label>
                    <textarea class="cu-input cu-textarea" id="cu-message" name="message" rows="5" placeholder="<?php esc_attr_e('Skriv meldingen din her…', 'agent-theme'); ?>" required></textarea>
                </div>

                <div class="cu-form-feedback" role="alert" aria-live="polite" hidden></div>

                <button type="submit" class="cu-submit">
                    <?php echo esc_html($submit_text); ?>
                </button>

                <?php if ($privacy_note) : ?>
                    <p class="cu-privacy"><?php echo esc_html($privacy_note); ?></p>
                <?php endif; ?>
            </form>
        </div>

    </div>
</section>
