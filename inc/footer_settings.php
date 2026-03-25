<?php
/**
 * Footer Settings — sub-page under Theme Options
 * Provides: logo upload, address, phone, email, copyright text
 */

// ── Register footer sub-page ──────────────────────────────────────────────────

add_action( 'admin_menu', 'agent_theme_register_footer_submenu' );
function agent_theme_register_footer_submenu() {
    add_submenu_page(
        'agent-theme-options',
        __( 'Footer Settings', 'agent-theme' ),
        __( 'Footer', 'agent-theme' ),
        'manage_options',
        'agent-theme-footer',
        'agent_theme_footer_settings_page'
    );
}

// ── Register settings ─────────────────────────────────────────────────────────

add_action( 'admin_init', 'agent_theme_register_footer_settings' );
function agent_theme_register_footer_settings() {
    register_setting( 'agent_theme_footer_group', 'agent_theme_footer_options', [
        'sanitize_callback' => 'agent_theme_sanitize_footer_options',
    ] );
}

function agent_theme_sanitize_footer_options( $input ) {
    $output = [];

    // Logo
    $output['logo_url']   = isset( $input['logo_url'] ) ? esc_url_raw( $input['logo_url'] ) : '';
    $output['logo_id']    = isset( $input['logo_id'] ) ? absint( $input['logo_id'] ) : 0;
    $output['logo_alt']   = isset( $input['logo_alt'] ) ? sanitize_text_field( $input['logo_alt'] ) : 'Ways';
    $output['logo_width'] = isset( $input['logo_width'] ) ? absint( $input['logo_width'] ) : 120;

    // Contact details
    $output['address_text']  = isset( $input['address_text'] ) ? sanitize_textarea_field( $input['address_text'] ) : '';
    $output['address_url']   = isset( $input['address_url'] ) ? esc_url_raw( $input['address_url'] ) : '';
    $output['phone_number']  = isset( $input['phone_number'] ) ? sanitize_text_field( $input['phone_number'] ) : '';
    $output['contact_email'] = isset( $input['contact_email'] ) ? sanitize_email( $input['contact_email'] ) : '';

    // Copyright
    $output['copyright_text'] = isset( $input['copyright_text'] ) ? wp_kses_post( $input['copyright_text'] ) : '';

    return $output;
}

// ── Helper: get options with defaults ─────────────────────────────────────────

function agent_theme_get_footer_options() {
    $defaults = [
        'logo_url'        => '',
        'logo_id'         => 0,
        'logo_alt'        => 'Ways',
        'logo_width'      => 120,
        'address_text'    => "Besøksadresser\nStorgata 73\n2609 Lillehammer",
        'address_url'     => 'https://maps.google.com/?q=Storgata+73+2609+Lillehammer',
        'phone_number'    => '94 00 98 07',
        'contact_email'   => 'nathalia@ways-trafikkskole.nr',
        'copyright_text'  => '&copy; ' . gmdate( 'Y' ) . '. Alle rettigheter reservert | Ways Trafikkskole',
    ];
    $saved = get_option( 'agent_theme_footer_options', [] );
    return wp_parse_args( $saved, $defaults );
}

// ── Enqueue media uploader on footer settings page ────────────────────────────

add_action( 'admin_enqueue_scripts', 'agent_theme_footer_admin_scripts' );
function agent_theme_footer_admin_scripts( $hook ) {
    if ( 'theme-options_page_agent-theme-footer' !== $hook ) return;
    wp_enqueue_media();
    wp_enqueue_script(
        'agent-theme-footer-admin',
        get_template_directory_uri() . '/assets/js/footer-admin.js',
        [ 'jquery' ],
        filemtime( get_template_directory() . '/assets/js/footer-admin.js' ),
        true
    );
}

// ── Footer settings page ──────────────────────────────────────────────────────

function agent_theme_footer_settings_page() {
    if ( ! current_user_can( 'manage_options' ) ) return;
    $opts = agent_theme_get_footer_options();
    ?>
    <div class="wrap">
        <h1><?php esc_html_e( 'Footer Settings', 'agent-theme' ); ?></h1>
        <?php settings_errors( 'agent_theme_footer_options' ); ?>

        <form method="post" action="options.php">
            <?php settings_fields( 'agent_theme_footer_group' ); ?>

            <!-- Logo -->
            <h2><?php esc_html_e( 'Footer Logo', 'agent-theme' ); ?></h2>
            <table class="form-table">
                <tr>
                    <th><?php esc_html_e( 'Logo', 'agent-theme' ); ?></th>
                    <td>
                        <div style="margin-bottom:10px;">
                            <img id="footer-logo-preview" src="<?php echo esc_url( $opts['logo_url'] ); ?>" style="max-height:60px;display:<?php echo $opts['logo_url'] ? 'block' : 'none'; ?>;margin-bottom:8px;" />
                        </div>
                        <input type="hidden" name="agent_theme_footer_options[logo_url]" id="footer-logo-url" value="<?php echo esc_attr( $opts['logo_url'] ); ?>" />
                        <input type="hidden" name="agent_theme_footer_options[logo_id]" id="footer-logo-id" value="<?php echo esc_attr( $opts['logo_id'] ); ?>" />
                        <button type="button" class="button" id="footer-logo-upload-btn"><?php esc_html_e( 'Upload / Select Logo', 'agent-theme' ); ?></button>
                        <button type="button" class="button" id="footer-logo-remove-btn" style="<?php echo $opts['logo_url'] ? '' : 'display:none;'; ?>"><?php esc_html_e( 'Remove', 'agent-theme' ); ?></button>
                    </td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Logo Alt Text', 'agent-theme' ); ?></th>
                    <td><input type="text" name="agent_theme_footer_options[logo_alt]" value="<?php echo esc_attr( $opts['logo_alt'] ); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Logo Width (px)', 'agent-theme' ); ?></th>
                    <td><input type="number" name="agent_theme_footer_options[logo_width]" value="<?php echo esc_attr( $opts['logo_width'] ); ?>" min="20" max="400" style="width:80px;" /></td>
                </tr>
            </table>

            <!-- Contact details -->
            <h2><?php esc_html_e( 'Contact Details', 'agent-theme' ); ?></h2>
            <table class="form-table">
                <tr>
                    <th><?php esc_html_e( 'Address', 'agent-theme' ); ?></th>
                    <td>
                        <textarea name="agent_theme_footer_options[address_text]" rows="3" class="regular-text"><?php echo esc_textarea( $opts['address_text'] ); ?></textarea>
                        <p class="description"><?php esc_html_e( 'Use line breaks for multi-line address.', 'agent-theme' ); ?></p>
                    </td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Address Google Maps URL', 'agent-theme' ); ?></th>
                    <td>
                        <input type="url" name="agent_theme_footer_options[address_url]" value="<?php echo esc_attr( $opts['address_url'] ); ?>" class="regular-text" placeholder="https://maps.google.com/..." />
                        <p class="description"><?php esc_html_e( 'Address will link to this URL when clicked.', 'agent-theme' ); ?></p>
                    </td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Phone Number', 'agent-theme' ); ?></th>
                    <td>
                        <input type="text" name="agent_theme_footer_options[phone_number]" value="<?php echo esc_attr( $opts['phone_number'] ); ?>" class="regular-text" placeholder="+47 00 00 00 00" />
                        <p class="description"><?php esc_html_e( 'Displayed with a phone icon and linked via tel:.', 'agent-theme' ); ?></p>
                    </td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Contact Email', 'agent-theme' ); ?></th>
                    <td>
                        <input type="email" name="agent_theme_footer_options[contact_email]" value="<?php echo esc_attr( $opts['contact_email'] ); ?>" class="regular-text" placeholder="post@example.no" />
                        <p class="description"><?php esc_html_e( 'Displayed with an envelope icon and linked via mailto:. Also used as the form submission recipient.', 'agent-theme' ); ?></p>
                    </td>
                </tr>
            </table>

            <!-- Copyright -->
            <h2><?php esc_html_e( 'Copyright', 'agent-theme' ); ?></h2>
            <table class="form-table">
                <tr>
                    <th><?php esc_html_e( 'Copyright Text', 'agent-theme' ); ?></th>
                    <td>
                        <input type="text" name="agent_theme_footer_options[copyright_text]" value="<?php echo esc_attr( $opts['copyright_text'] ); ?>" class="large-text" />
                        <p class="description"><?php esc_html_e( 'Displayed in the bottom bar. HTML allowed (e.g. &amp;copy;).', 'agent-theme' ); ?></p>
                    </td>
                </tr>
            </table>

            <?php submit_button(); ?>
        </form>
    </div>

    <script>
    jQuery(function($) {
        var mediaFrame;
        $('#footer-logo-upload-btn').on('click', function(e) {
            e.preventDefault();
            if (mediaFrame) { mediaFrame.open(); return; }
            mediaFrame = wp.media({ title: 'Select Footer Logo', button: { text: 'Use this logo' }, multiple: false });
            mediaFrame.on('select', function() {
                var att = mediaFrame.state().get('selection').first().toJSON();
                $('#footer-logo-url').val(att.url);
                $('#footer-logo-id').val(att.id);
                $('#footer-logo-preview').attr('src', att.url).show();
                $('#footer-logo-remove-btn').show();
            });
            mediaFrame.open();
        });
        $('#footer-logo-remove-btn').on('click', function() {
            $('#footer-logo-url').val('');
            $('#footer-logo-id').val('0');
            $('#footer-logo-preview').attr('src','').hide();
            $(this).hide();
        });
    });
    </script>
    <?php
}
