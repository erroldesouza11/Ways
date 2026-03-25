<?php
/**
 * News – Newsletter block render template.
 * Outputs a beige two-column newsletter sign-up form with a WP nonce.
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

$title        = $attributes['title']       ?? 'Hold deg oppdatert';
$description  = $attributes['description'] ?? '';
$button_text  = $attributes['buttonText']  ?? 'Abonner';
$privacy_note = $attributes['privacyNote'] ?? '';
$placeholder  = $attributes['placeholder'] ?? 'din@epost.no';
$nonce        = wp_create_nonce( 'news_newsletter_subscribe' );

$wrapper_attributes = get_block_wrapper_attributes( array( 'class' => 'news-newsletter-block' ) );
?>

<div <?php echo $wrapper_attributes; ?>>
    <section class="nnl-section" data-news-newsletter>
        <div class="nnl-inner">

            <div class="nnl-left">
                <h2 class="nnl-title"><?php echo esc_html( $title ); ?></h2>
                <?php if ( ! empty( $description ) ) : ?>
                    <p class="nnl-desc"><?php echo esc_html( $description ); ?></p>
                <?php endif; ?>
            </div>

            <div class="nnl-right">
                <form class="nnl-form" data-nnl-form
                      data-nonce="<?php echo esc_attr( $nonce ); ?>"
                      novalidate>

                    <div class="nnl-input-row">
                        <input
                            type="email"
                            class="nnl-input"
                            data-nnl-input
                            placeholder="<?php echo esc_attr( $placeholder ); ?>"
                            aria-label="<?php esc_attr_e( 'E-postadresse', 'agent-theme' ); ?>"
                            required
                        />
                        <button type="submit" class="nnl-btn" data-nnl-btn>
                            <?php echo esc_html( $button_text ); ?>
                        </button>
                    </div>

                    <p class="nnl-feedback" data-nnl-feedback aria-live="polite" hidden></p>

                    <?php if ( ! empty( $privacy_note ) ) : ?>
                        <p class="nnl-privacy"><?php echo esc_html( $privacy_note ); ?></p>
                    <?php endif; ?>

                </form>
            </div>

        </div>
    </section>
</div>
