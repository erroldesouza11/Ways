<?php
/**
 * Booking Form — server-side render.
 * Three-step form: lesson selection → calendar/slots → contact details.
 */

$step1_heading    = $attributes['step1Heading']    ?? 'Hvilken type kjøretime vil du bestille?';
$step1_subheading = $attributes['step1Subheading'] ?? '';
$step3_heading    = $attributes['step3Heading']    ?? 'Dine opplysninger';
$step3_subheading = $attributes['step3Subheading'] ?? '';
$policy_text      = $attributes['policyText']      ?? '';
$submit_text      = $attributes['submitText']      ?? 'Bekreft bestillingsforespørsel';
$confirm_note     = $attributes['confirmNote']     ?? '';
$recipient        = $attributes['emailRecipient']  ?? '';
$lesson_types     = $attributes['lessonTypes']     ?? [];

if ( ! $recipient || ! is_email( $recipient ) ) {
    $recipient = get_option( 'admin_email' );
}

$nonce = wp_create_nonce( 'booking_form' );

$lesson_icons = [
    'car'       => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v5h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><path d="M15 17H9"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
    'truck'     => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    'book-open' => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    'users'     => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    'star'      => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    'info'      => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    'clock'     => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    'award'     => '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>',
];

$wrapper_attributes = get_block_wrapper_attributes( [
    'data-booking-form'   => '',
    'data-nonce'          => esc_attr( $nonce ),
    'data-ajax-url'       => esc_attr( admin_url( 'admin-ajax.php' ) ),
    'data-recipient'      => esc_attr( $recipient ),
    'data-submit-text'    => esc_attr( $submit_text ),
    'data-lesson-types'   => esc_attr( wp_json_encode( $lesson_types ) ),
] );

$steps = [
    1 => [ 'tag' => __( 'STEG 1', 'agent-theme' ), 'label' => __( 'Velg timetype', 'agent-theme' ) ],
    2 => [ 'tag' => __( 'STEG 2', 'agent-theme' ), 'label' => __( 'Velg dato og tid', 'agent-theme' ) ],
    3 => [ 'tag' => __( 'STEG 3', 'agent-theme' ), 'label' => __( 'Bekreft og bestill', 'agent-theme' ) ],
];
?>

<div <?php echo $wrapper_attributes; ?>>

    <?php /* ── Step bar ── */ ?>
    <div class="bk-stepbar" aria-label="<?php esc_attr_e( 'Bestillingssteg', 'agent-theme' ); ?>">
        <div class="bk-stepbar__inner">
            <?php foreach ( $steps as $n => $step ) : ?>
                <div class="bk-step<?php echo $n === 1 ? ' bk-step--active' : ''; ?>" data-step-indicator="<?php echo $n; ?>">
                    <div class="bk-step__circle" aria-hidden="true"><?php echo $n; ?></div>
                    <div class="bk-step__texts">
                        <span class="bk-step__tag"><?php echo esc_html( $step['tag'] ); ?></span>
                        <span class="bk-step__label"><?php echo esc_html( $step['label'] ); ?></span>
                    </div>
                    <?php if ( $n < 3 ) : ?>
                        <div class="bk-step__connector" aria-hidden="true"></div>
                    <?php endif; ?>
                </div>
            <?php endforeach; ?>
        </div>
    </div>

    <?php /* ── Step 1: Lesson Type ── */ ?>
    <div class="bk-section bk-section--white bk-panel" data-panel="1" aria-hidden="false">
        <div class="bk-inner">
            <div class="bk-s1-header">
                <h2 class="bk-s1-heading"><?php echo esc_html( $step1_heading ); ?></h2>
                <?php if ( $step1_subheading ) : ?>
                    <p class="bk-s1-sub"><?php echo esc_html( $step1_subheading ); ?></p>
                <?php endif; ?>
            </div>

            <div class="bk-lesson-grid" role="radiogroup" aria-label="<?php esc_attr_e( 'Lesson type', 'agent-theme' ); ?>">
                <?php foreach ( $lesson_types as $lt ) :
                    $icon_slug = $lt['icon'] ?? 'car';
                    $icon_svg  = $lesson_icons[ $icon_slug ] ?? $lesson_icons['car'];
                ?>
                    <div class="bk-lesson-card"
                         data-lesson-card="<?php echo esc_attr( $lt['id'] ); ?>"
                         role="radio"
                         aria-checked="false"
                         tabindex="0">
                        <div class="bk-lesson-card__icon-wrap" aria-hidden="true">
                            <?php echo $icon_svg; ?>
                        </div>
                        <div class="bk-lesson-card__texts">
                            <span class="bk-lesson-card__title"><?php echo esc_html( $lt['title'] ?? '' ); ?></span>
                            <span class="bk-lesson-card__desc"><?php echo esc_html( $lt['description'] ?? '' ); ?></span>
                        </div>
                        <span class="bk-lesson-card__badge" data-selected-badge aria-hidden="true">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                            <?php esc_html_e( 'Valgt', 'agent-theme' ); ?>
                        </span>
                    </div>
                <?php endforeach; ?>
            </div>

            <div class="bk-step-footer">
                <button class="bk-btn-primary" data-continue disabled aria-disabled="true">
                    <?php esc_html_e( 'Fortsett', 'agent-theme' ); ?>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </button>
            </div>
        </div>
    </div>

    <?php /* ── Step 2: Calendar & Slots ── */ ?>
    <div class="bk-section bk-section--beige bk-panel" data-panel="2" hidden aria-hidden="true">
        <div class="bk-inner">
            <div class="bk-s2-wrap">

                <?php /* Calendar panel */ ?>
                <div class="bk-cal-panel">
                    <div class="bk-card">
                        <h3 class="bk-card__title"><?php esc_html_e( 'Velg en dato', 'agent-theme' ); ?></h3>
                        <div class="bk-cal-nav">
                            <button class="bk-cal-nav__btn" data-cal-prev aria-label="<?php esc_attr_e( 'Forrige måned', 'agent-theme' ); ?>">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
                            </button>
                            <span class="bk-cal-nav__month" data-cal-month-label></span>
                            <button class="bk-cal-nav__btn bk-cal-nav__btn--primary" data-cal-next aria-label="<?php esc_attr_e( 'Neste måned', 'agent-theme' ); ?>">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
                            </button>
                        </div>
                        <div class="bk-cal-grid">
                            <div class="bk-day-labels" aria-hidden="true">
                                <?php foreach ( [ 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su' ] as $d ) : ?>
                                    <span><?php echo esc_html( $d ); ?></span>
                                <?php endforeach; ?>
                            </div>
                            <div class="bk-cal-days" data-cal-days role="grid" aria-label="<?php esc_attr_e( 'Kalenderdatoer', 'agent-theme' ); ?>"></div>
                        </div>
                        <div class="bk-cal-legend" aria-hidden="true">
                            <span class="bk-legend-item"><span class="bk-legend-dot bk-legend-dot--selected"></span><?php esc_html_e( 'Selected', 'agent-theme' ); ?></span>
                            <span class="bk-legend-item"><span class="bk-legend-dot bk-legend-dot--available"></span><?php esc_html_e( 'Tilgjengelig', 'agent-theme' ); ?></span>
                            <span class="bk-legend-item"><span class="bk-legend-dot bk-legend-dot--none"></span><?php esc_html_e( 'Utilgjengelig', 'agent-theme' ); ?></span>
                        </div>
                    </div>
                </div>

                <?php /* Slots panel */ ?>
                <div class="bk-slots-panel">
                    <div class="bk-slots-header">
                        <h3 class="bk-slots-title"><?php esc_html_e( 'Tilgjengelige tider', 'agent-theme' ); ?></h3>
                        <p class="bk-slots-subtitle" data-slots-subtitle><?php esc_html_e( 'Velg en dato for å se tilgjengelige tider', 'agent-theme' ); ?></p>
                    </div>
                    <div class="bk-slots-list" data-slots-list>
                        <p class="bk-slots-placeholder"><?php esc_html_e( 'Velg en dato fra kalenderen.', 'agent-theme' ); ?></p>
                    </div>
                </div>

            </div>

            <div class="bk-step-footer bk-step-footer--between">
                <button class="bk-btn-ghost" data-back="1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                    <?php esc_html_e( 'Tilbake', 'agent-theme' ); ?>
                </button>
                <button class="bk-btn-primary" data-continue disabled aria-disabled="true">
                    <?php esc_html_e( 'Fortsett', 'agent-theme' ); ?>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                </button>
            </div>
        </div>
    </div>

    <?php /* ── Step 3: Summary + Contact ── */ ?>
    <div class="bk-section bk-section--white bk-panel" data-panel="3" hidden aria-hidden="true">
        <div class="bk-inner">
            <div class="bk-s3-wrap">

                <?php /* Summary card */ ?>
                <div class="bk-summary">
                    <h3 class="bk-summary__title"><?php esc_html_e( 'Bestillingsoversikt', 'agent-theme' ); ?></h3>
                    <div class="bk-summary__divider"></div>
                    <div class="bk-summary__rows" data-summary-rows></div>
                </div>

                <?php /* Contact form */ ?>
                <div class="bk-form-wrap">
                    <h2 class="bk-form-heading"><?php echo esc_html( $step3_heading ); ?></h2>
                    <?php if ( $step3_subheading ) : ?>
                        <p class="bk-form-sub"><?php echo esc_html( $step3_subheading ); ?></p>
                    <?php endif; ?>

                    <form class="bk-form" novalidate data-booking-form-el>
                        <div class="bk-form-row">
                            <div class="bk-field">
                                <label class="bk-label" for="bk-first-name"><?php esc_html_e( 'Fornavn', 'agent-theme' ); ?> <span aria-hidden="true">*</span></label>
                                <input class="bk-input" type="text" id="bk-first-name" name="firstName" placeholder="<?php esc_attr_e( 'First name', 'agent-theme' ); ?>" required autocomplete="given-name" />
                            </div>
                            <div class="bk-field">
                                <label class="bk-label" for="bk-last-name"><?php esc_html_e( 'Etternavn', 'agent-theme' ); ?> <span aria-hidden="true">*</span></label>
                                <input class="bk-input" type="text" id="bk-last-name" name="lastName" placeholder="<?php esc_attr_e( 'Last name', 'agent-theme' ); ?>" required autocomplete="family-name" />
                            </div>
                        </div>
                        <div class="bk-field">
                            <label class="bk-label" for="bk-email"><?php esc_html_e( 'E-postadresse', 'agent-theme' ); ?> <span aria-hidden="true">*</span></label>
                            <input class="bk-input" type="email" id="bk-email" name="email" placeholder="your@email.com" required autocomplete="email" />
                        </div>
                        <div class="bk-field">
                            <label class="bk-label" for="bk-phone"><?php esc_html_e( 'Telefonnummer', 'agent-theme' ); ?> <span aria-hidden="true">*</span></label>
                            <input class="bk-input" type="tel" id="bk-phone" name="phone" placeholder="+47 000 00 000" required autocomplete="tel" />
                        </div>
                        <div class="bk-field">
                            <label class="bk-label" for="bk-notes"><?php esc_html_e( 'Tilleggsmerknader', 'agent-theme' ); ?></label>
                            <textarea class="bk-input bk-textarea" id="bk-notes" name="notes" rows="4" placeholder="<?php esc_attr_e( 'Anything we should know? (e.g. previous experience, specific areas to focus on…)', 'agent-theme' ); ?>"></textarea>
                        </div>
                        <?php if ( $policy_text ) : ?>
                        <label class="bk-policy">
                            <input type="checkbox" name="policy" required />
                            <span><?php echo esc_html( $policy_text ); ?></span>
                        </label>
                        <?php endif; ?>
                        <div class="bk-form-feedback" role="alert" aria-live="polite" hidden data-feedback></div>
                        <button type="submit" class="bk-btn-primary bk-btn-submit">
                            <?php echo esc_html( $submit_text ); ?>
                        </button>
                        <?php if ( $confirm_note ) : ?>
                            <p class="bk-confirm-note"><?php echo esc_html( $confirm_note ); ?></p>
                        <?php endif; ?>
                    </form>
                </div>

            </div>

            <div class="bk-step-footer">
                <button class="bk-btn-ghost" data-back="2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                    <?php esc_html_e( 'Tilbake', 'agent-theme' ); ?>
                </button>
            </div>
        </div>
    </div>

</div>
