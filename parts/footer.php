<?php
/**
 * Footer template part — Figma node 1:1016
 * Dark bg, 2-col layout: contact info left, contact form right
 * max-width 1260px, padding 0 90px
 */

$opts = agent_theme_get_footer_options();

// ── Form submission handling ──────────────────────────────────────────────────
$form_errors  = [];
$form_success = false;

if ( isset( $_POST['footer_contact_nonce'] ) &&
     wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['footer_contact_nonce'] ) ), 'footer_contact_submit' ) ) {

    $name    = sanitize_text_field( wp_unslash( $_POST['footer_name'] ?? '' ) );
    $phone   = sanitize_text_field( wp_unslash( $_POST['footer_phone'] ?? '' ) );
    $email   = sanitize_email( wp_unslash( $_POST['footer_email'] ?? '' ) );
    $message = sanitize_textarea_field( wp_unslash( $_POST['footer_message'] ?? '' ) );

    if ( empty( $name ) )
        $form_errors['name'] = __( 'Navn er påkrevd.', 'agent-theme' );

    if ( empty( $phone ) ) {
        $form_errors['phone'] = __( 'Mobilnummer er påkrevd.', 'agent-theme' );
    } elseif ( ! preg_match( '/^\+?[\d\s\-]{7,20}$/', $phone ) ) {
        $form_errors['phone'] = __( 'Ugyldig telefonnummer.', 'agent-theme' );
    }

    if ( empty( $email ) ) {
        $form_errors['email'] = __( 'E-post er påkrevd.', 'agent-theme' );
    } elseif ( ! is_email( $email ) ) {
        $form_errors['email'] = __( 'Ugyldig e-postadresse.', 'agent-theme' );
    }

    if ( empty( $message ) )
        $form_errors['message'] = __( 'Melding er påkrevd.', 'agent-theme' );

    if ( empty( $form_errors ) ) {
        $to      = ! empty( $opts['contact_email'] ) ? $opts['contact_email'] : get_option( 'admin_email' );
        $subject = __( 'Ny kontaktmelding fra nettstedet', 'agent-theme' );
        $body    = sprintf( "Navn: %s\nMobilnummer: %s\nE-post: %s\n\nMelding:\n%s", $name, $phone, $email, $message );
        wp_mail( $to, $subject, $body, [ 'Reply-To: ' . $email ] );
        $form_success = true;
    }
}

$address_text  = $opts['address_text'] ?? '';
$address_url   = $opts['address_url'] ?? '';
$phone_number  = $opts['phone_number'] ?? '';
$contact_email = $opts['contact_email'] ?? '';
$copyright     = ! empty( $opts['copyright_text'] ) ? $opts['copyright_text'] : '&copy; ' . gmdate( 'Y' ) . '. Alle rettigheter reservert | Ways Trafikkskole';
$logo_url      = $opts['logo_url'] ?? '';
$logo_alt      = $opts['logo_alt'] ?? 'Ways';
$logo_width    = absint( $opts['logo_width'] ?? 120 );
?>
<footer class="site-footer" role="contentinfo">

    <!-- ── Main footer body ──────────────────────────────────────────── -->
    <div class="footer-body">
        <div class="footer-body__inner">

            <!-- Left column: brand + contact details -->
            <div class="footer-info">

                <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="footer-logo" aria-label="<?php echo esc_attr( $logo_alt ); ?>">
                    <?php if ( $logo_url ) : ?>
                        <img src="<?php echo esc_url( $logo_url ); ?>" alt="<?php echo esc_attr( $logo_alt ); ?>" width="<?php echo esc_attr( $logo_width ); ?>" loading="lazy" class="footer-logo__img" />
                    <?php else : ?>
                        <span class="footer-logo__text"><?php echo esc_html( $logo_alt ); ?></span>
                    <?php endif; ?>
                </a>

                <div class="footer-contact-block">
                    <h3 class="footer-contact-block__heading"><?php esc_html_e( 'Kontakt', 'agent-theme' ); ?></h3>

                    <?php if ( $address_text ) : ?>
                    <div class="footer-contact-block__row">
                        <!-- Pin icon -->
                        <svg class="footer-contact-block__icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M8 1.5C5.515 1.5 3.5 3.515 3.5 6c0 3.75 4.5 8.5 4.5 8.5s4.5-4.75 4.5-8.5c0-2.485-2.015-4.5-4.5-4.5zm0 6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" fill="currentColor"/>
                        </svg>
                        <div class="footer-contact-block__text">
                            <?php if ( $address_url ) : ?>
                                <a href="<?php echo esc_url( $address_url ); ?>" target="_blank" rel="noopener noreferrer" class="footer-contact-block__link">
                                    <?php echo nl2br( esc_html( $address_text ) ); ?>
                                </a>
                            <?php else : ?>
                                <?php echo nl2br( esc_html( $address_text ) ); ?>
                            <?php endif; ?>
                        </div>
                    </div>
                    <?php endif; ?>

                    <?php if ( $phone_number ) : ?>
                    <div class="footer-contact-block__row">
                        <!-- Phone icon -->
                        <svg class="footer-contact-block__icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.6 17.6 0 0 0 4.168 6.608 17.6 17.6 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.678.678 0 0 0-.58-.122l-2.19.547a1.745 1.745 0 0 1-1.657-.459L5.482 8.062a1.745 1.745 0 0 1-.46-1.657l.548-2.19a.678.678 0 0 0-.122-.58L3.654 1.328z" fill="currentColor"/>
                        </svg>
                        <a href="tel:<?php echo esc_attr( preg_replace( '/\s+/', '', $phone_number ) ); ?>" class="footer-contact-block__link">
                            <?php echo esc_html( $phone_number ); ?>
                        </a>
                    </div>
                    <?php endif; ?>

                    <?php if ( $contact_email ) : ?>
                    <div class="footer-contact-block__row">
                        <!-- Envelope icon -->
                        <svg class="footer-contact-block__icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1H2zm13 2.383-4.708 2.825L15 11.105V5.383zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741zM1 11.105l4.708-2.897L1 5.383v5.722z" fill="currentColor"/>
                        </svg>
                        <a href="mailto:<?php echo esc_attr( $contact_email ); ?>" class="footer-contact-block__link">
                            <?php echo esc_html( $contact_email ); ?>
                        </a>
                    </div>
                    <?php endif; ?>
                </div>

            </div><!-- /.footer-info -->

            <!-- Right column: contact form -->
            <div class="footer-form-wrap">
                <h3 class="footer-form-wrap__heading"><?php esc_html_e( 'Kontakt oss', 'agent-theme' ); ?></h3>

                <?php if ( $form_success ) : ?>
                    <div class="footer-form__success" role="alert">
                        <?php esc_html_e( 'Takk! Vi tar kontakt snart.', 'agent-theme' ); ?>
                    </div>
                <?php else : ?>

                <form class="footer-form" method="post" action="<?php echo esc_url( get_permalink() ); ?>#footer-form" id="footer-form" novalidate>
                    <?php wp_nonce_field( 'footer_contact_submit', 'footer_contact_nonce' ); ?>

                    <!-- Row 1: Navn + Mobilnummer -->
                    <div class="footer-form__row footer-form__row--two-col">

                        <div class="footer-form__field <?php echo isset( $form_errors['name'] ) ? 'has-error' : ''; ?>">
                            <label for="footer-name" class="footer-form__label"><?php esc_html_e( 'Navn', 'agent-theme' ); ?></label>
                            <input
                                type="text"
                                id="footer-name"
                                name="footer_name"
                                class="footer-form__input"
                                placeholder="<?php esc_attr_e( 'Navnet ditt', 'agent-theme' ); ?>"
                                value="<?php echo isset( $_POST['footer_name'] ) ? esc_attr( sanitize_text_field( wp_unslash( $_POST['footer_name'] ) ) ) : ''; ?>"
                                autocomplete="name"
                                aria-required="true"
                                aria-describedby="<?php echo isset( $form_errors['name'] ) ? 'footer-name-error' : ''; ?>"
                            />
                            <?php if ( isset( $form_errors['name'] ) ) : ?>
                                <span id="footer-name-error" class="footer-form__error" role="alert"><?php echo esc_html( $form_errors['name'] ); ?></span>
                            <?php endif; ?>
                        </div>

                        <div class="footer-form__field <?php echo isset( $form_errors['phone'] ) ? 'has-error' : ''; ?>">
                            <label for="footer-phone" class="footer-form__label"><?php esc_html_e( 'Mobilnummer.', 'agent-theme' ); ?></label>
                            <input
                                type="tel"
                                id="footer-phone"
                                name="footer_phone"
                                class="footer-form__input"
                                placeholder="<?php esc_attr_e( '+47-xxx-xx-xxx', 'agent-theme' ); ?>"
                                value="<?php echo isset( $_POST['footer_phone'] ) ? esc_attr( sanitize_text_field( wp_unslash( $_POST['footer_phone'] ) ) ) : ''; ?>"
                                autocomplete="tel"
                                aria-required="true"
                                aria-describedby="<?php echo isset( $form_errors['phone'] ) ? 'footer-phone-error' : ''; ?>"
                            />
                            <?php if ( isset( $form_errors['phone'] ) ) : ?>
                                <span id="footer-phone-error" class="footer-form__error" role="alert"><?php echo esc_html( $form_errors['phone'] ); ?></span>
                            <?php endif; ?>
                        </div>

                    </div><!-- /.footer-form__row--two-col -->

                    <!-- Row 2: E-post -->
                    <div class="footer-form__field <?php echo isset( $form_errors['email'] ) ? 'has-error' : ''; ?>">
                        <label for="footer-email" class="footer-form__label"><?php esc_html_e( 'E-post', 'agent-theme' ); ?></label>
                        <input
                            type="email"
                            id="footer-email"
                            name="footer_email"
                            class="footer-form__input"
                            placeholder="<?php esc_attr_e( 'f.eks. xyz@gmail.com', 'agent-theme' ); ?>"
                            value="<?php echo isset( $_POST['footer_email'] ) ? esc_attr( sanitize_email( wp_unslash( $_POST['footer_email'] ) ) ) : ''; ?>"
                            autocomplete="email"
                            aria-required="true"
                            aria-describedby="<?php echo isset( $form_errors['email'] ) ? 'footer-email-error' : ''; ?>"
                        />
                        <?php if ( isset( $form_errors['email'] ) ) : ?>
                            <span id="footer-email-error" class="footer-form__error" role="alert"><?php echo esc_html( $form_errors['email'] ); ?></span>
                        <?php endif; ?>
                    </div>

                    <!-- Row 3: Message -->
                    <div class="footer-form__field <?php echo isset( $form_errors['message'] ) ? 'has-error' : ''; ?>">
                        <label for="footer-message" class="footer-form__label"><?php esc_html_e( 'Si hei!', 'agent-theme' ); ?></label>
                        <textarea
                            id="footer-message"
                            name="footer_message"
                            class="footer-form__input footer-form__textarea"
                            placeholder="<?php esc_attr_e( 'Din melding', 'agent-theme' ); ?>"
                            rows="4"
                            aria-required="true"
                            aria-describedby="<?php echo isset( $form_errors['message'] ) ? 'footer-message-error' : ''; ?>"
                        ><?php echo isset( $_POST['footer_message'] ) ? esc_textarea( sanitize_textarea_field( wp_unslash( $_POST['footer_message'] ) ) ) : ''; ?></textarea>
                        <?php if ( isset( $form_errors['message'] ) ) : ?>
                            <span id="footer-message-error" class="footer-form__error" role="alert"><?php echo esc_html( $form_errors['message'] ); ?></span>
                        <?php endif; ?>
                    </div>

                    <button type="submit" class="footer-form__submit">
                        <?php esc_html_e( 'Send melding', 'agent-theme' ); ?>
                    </button>

                </form>

                <?php endif; ?>
            </div><!-- /.footer-form-wrap -->

        </div><!-- /.footer-body__inner -->
    </div><!-- /.footer-body -->

    <!-- ── Copyright bar ─────────────────────────────────────────────── -->
    <div class="footer-bar">
        <div class="footer-bar__inner">
            <p class="footer-bar__copy"><?php echo wp_kses_post( $copyright ); ?></p>
        </div>
    </div>

</footer>
