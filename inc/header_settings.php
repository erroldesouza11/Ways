<?php
/**
 * Header Settings — Options page + sub-page
 * Provides: notices ribbon repeater, logo upload, menu selection, CTA button config
 */

// ── Register options pages ────────────────────────────────────────────────────

add_action( 'admin_menu', 'agent_theme_register_options_pages' );
function agent_theme_register_options_pages() {
    // Top-level options page
    add_menu_page(
        __( 'Theme Options', 'agent-theme' ),
        __( 'Theme Options', 'agent-theme' ),
        'manage_options',
        'agent-theme-options',
        'agent_theme_options_page',
        'dashicons-admin-customizer',
        60
    );

    // Header sub-page
    add_submenu_page(
        'agent-theme-options',
        __( 'Header Settings', 'agent-theme' ),
        __( 'Header', 'agent-theme' ),
        'manage_options',
        'agent-theme-header',
        'agent_theme_header_settings_page'
    );
}

// ── Register settings ─────────────────────────────────────────────────────────

add_action( 'admin_init', 'agent_theme_register_header_settings' );
function agent_theme_register_header_settings() {
    register_setting( 'agent_theme_header_group', 'agent_theme_header_options', [
        'sanitize_callback' => 'agent_theme_sanitize_header_options',
    ] );
}

function agent_theme_sanitize_header_options( $input ) {
    $output = [];

    // Logo
    $output['logo_url']    = isset( $input['logo_url'] ) ? esc_url_raw( $input['logo_url'] ) : '';
    $output['logo_id']     = isset( $input['logo_id'] ) ? absint( $input['logo_id'] ) : 0;
    $output['logo_alt']    = isset( $input['logo_alt'] ) ? sanitize_text_field( $input['logo_alt'] ) : 'Logo';
    $output['logo_width']  = isset( $input['logo_width'] ) ? absint( $input['logo_width'] ) : 80;

    // Menu
    $output['menu_location'] = isset( $input['menu_location'] ) ? sanitize_text_field( $input['menu_location'] ) : '';

    // CTA Button
    $output['cta_text']   = isset( $input['cta_text'] ) ? sanitize_text_field( $input['cta_text'] ) : 'Se kurs';
    $output['cta_url']    = isset( $input['cta_url'] ) ? esc_url_raw( $input['cta_url'] ) : '';
    $output['cta_target'] = isset( $input['cta_target'] ) && $input['cta_target'] === '_blank' ? '_blank' : '_self';

    // Language switcher placeholder
    $output['show_lang'] = isset( $input['show_lang'] ) ? (bool) $input['show_lang'] : true;
    $output['lang_label'] = isset( $input['lang_label'] ) ? sanitize_text_field( $input['lang_label'] ) : 'No';

    // Notices ribbon
    $output['notices'] = [];
    if ( isset( $input['notices'] ) && is_array( $input['notices'] ) ) {
        foreach ( $input['notices'] as $notice ) {
            if ( empty( $notice['text'] ) ) continue;
            $output['notices'][] = [
                'text' => sanitize_text_field( $notice['text'] ),
                'url'  => isset( $notice['url'] ) ? esc_url_raw( $notice['url'] ) : '',
            ];
        }
    }

    return $output;
}

// ── Helper: get options with defaults ─────────────────────────────────────────

function agent_theme_get_header_options() {
    $defaults = [
        'logo_url'       => '',
        'logo_id'        => 0,
        'logo_alt'       => 'Ways',
        'logo_width'     => 80,
        'menu_location'  => 'header-menu',
        'cta_text'       => 'Se kurs',
        'cta_url'        => '/kurs',
        'cta_target'     => '_self',
        'show_lang'      => true,
        'lang_label'     => 'No',
        'notices'        => [
            [ 'text' => 'Klasser på: Man – Fre ukentlig', 'url' => '' ],
            [ 'text' => 'Få en gratis 10-minutters demotime. Bestill nå!', 'url' => '' ],
            [ 'text' => 'Kontakt oss: +47 912 34 567', 'url' => '' ],
        ],
    ];
    $saved = get_option( 'agent_theme_header_options', [] );
    return wp_parse_args( $saved, $defaults );
}

// ── Enqueue media uploader on settings page ───────────────────────────────────

add_action( 'admin_enqueue_scripts', 'agent_theme_header_admin_scripts' );
function agent_theme_header_admin_scripts( $hook ) {
    if ( ! in_array( $hook, [ 'theme-options_page_agent-theme-header', 'toplevel_page_agent-theme-options' ], true ) ) {
        return;
    }
    wp_enqueue_media();
    wp_enqueue_script(
        'agent-theme-header-admin',
        get_template_directory_uri() . '/assets/js/header-admin.js',
        [ 'jquery' ],
        filemtime( get_template_directory() . '/assets/js/header-admin.js' ),
        true
    );
}

// ── Top-level page (redirect to header sub-page) ──────────────────────────────

function agent_theme_options_page() {
    ?>
    <div class="wrap">
        <h1><?php esc_html_e( 'Theme Options', 'agent-theme' ); ?></h1>
        <p><?php esc_html_e( 'Use the sub-menu to configure theme settings.', 'agent-theme' ); ?></p>
    </div>
    <?php
}

// ── Header settings page ──────────────────────────────────────────────────────

function agent_theme_header_settings_page() {
    if ( ! current_user_can( 'manage_options' ) ) return;

    $opts = agent_theme_get_header_options();

    // Get all registered nav menus for the dropdown
    $menus = get_terms( [ 'taxonomy' => 'nav_menu', 'hide_empty' => false ] );
    ?>
    <div class="wrap">
        <h1><?php esc_html_e( 'Header Settings', 'agent-theme' ); ?></h1>

        <?php settings_errors( 'agent_theme_header_options' ); ?>

        <form method="post" action="options.php">
            <?php settings_fields( 'agent_theme_header_group' ); ?>

            <h2><?php esc_html_e( 'Logo', 'agent-theme' ); ?></h2>
            <table class="form-table">
                <tr>
                    <th><?php esc_html_e( 'Header Logo', 'agent-theme' ); ?></th>
                    <td>
                        <div id="logo-preview-wrap" style="margin-bottom:10px;">
                            <?php if ( $opts['logo_url'] ) : ?>
                                <img id="logo-preview" src="<?php echo esc_url( $opts['logo_url'] ); ?>" style="max-height:60px;display:block;margin-bottom:8px;" />
                            <?php else : ?>
                                <img id="logo-preview" src="" style="max-height:60px;display:none;margin-bottom:8px;" />
                            <?php endif; ?>
                        </div>
                        <input type="hidden" name="agent_theme_header_options[logo_url]" id="logo-url" value="<?php echo esc_attr( $opts['logo_url'] ); ?>" />
                        <input type="hidden" name="agent_theme_header_options[logo_id]" id="logo-id" value="<?php echo esc_attr( $opts['logo_id'] ); ?>" />
                        <button type="button" class="button" id="logo-upload-btn"><?php esc_html_e( 'Upload / Select Logo', 'agent-theme' ); ?></button>
                        <button type="button" class="button" id="logo-remove-btn" style="<?php echo $opts['logo_url'] ? '' : 'display:none;'; ?>"><?php esc_html_e( 'Remove', 'agent-theme' ); ?></button>
                    </td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Logo Alt Text', 'agent-theme' ); ?></th>
                    <td><input type="text" name="agent_theme_header_options[logo_alt]" value="<?php echo esc_attr( $opts['logo_alt'] ); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Logo Width (px)', 'agent-theme' ); ?></th>
                    <td><input type="number" name="agent_theme_header_options[logo_width]" value="<?php echo esc_attr( $opts['logo_width'] ); ?>" min="20" max="400" style="width:80px;" /></td>
                </tr>
            </table>

            <h2><?php esc_html_e( 'Navigation Menu', 'agent-theme' ); ?></h2>
            <table class="form-table">
                <tr>
                    <th><?php esc_html_e( 'Select Menu', 'agent-theme' ); ?></th>
                    <td>
                        <select name="agent_theme_header_options[menu_location]">
                            <option value=""><?php esc_html_e( '— Select a menu —', 'agent-theme' ); ?></option>
                            <?php foreach ( $menus as $menu ) : ?>
                                <option value="<?php echo esc_attr( $menu->slug ); ?>" <?php selected( $opts['menu_location'], $menu->slug ); ?>>
                                    <?php echo esc_html( $menu->name ); ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                        <p class="description"><?php esc_html_e( 'Choose which menu to display in the header.', 'agent-theme' ); ?></p>
                    </td>
                </tr>
            </table>

            <h2><?php esc_html_e( 'CTA Button', 'agent-theme' ); ?></h2>
            <table class="form-table">
                <tr>
                    <th><?php esc_html_e( 'Button Text', 'agent-theme' ); ?></th>
                    <td><input type="text" name="agent_theme_header_options[cta_text]" value="<?php echo esc_attr( $opts['cta_text'] ); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Button URL', 'agent-theme' ); ?></th>
                    <td><input type="url" name="agent_theme_header_options[cta_url]" value="<?php echo esc_attr( $opts['cta_url'] ); ?>" class="regular-text" placeholder="https://" /></td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Open in new tab', 'agent-theme' ); ?></th>
                    <td>
                        <label>
                            <input type="checkbox" name="agent_theme_header_options[cta_target]" value="_blank" <?php checked( $opts['cta_target'], '_blank' ); ?> />
                            <?php esc_html_e( 'Yes', 'agent-theme' ); ?>
                        </label>
                    </td>
                </tr>
            </table>

            <h2><?php esc_html_e( 'Language Switcher', 'agent-theme' ); ?></h2>
            <table class="form-table">
                <tr>
                    <th><?php esc_html_e( 'Show Language Switcher', 'agent-theme' ); ?></th>
                    <td>
                        <label>
                            <input type="checkbox" name="agent_theme_header_options[show_lang]" value="1" <?php checked( $opts['show_lang'] ); ?> />
                            <?php esc_html_e( 'Show', 'agent-theme' ); ?>
                        </label>
                    </td>
                </tr>
                <tr>
                    <th><?php esc_html_e( 'Default Language Label', 'agent-theme' ); ?></th>
                    <td><input type="text" name="agent_theme_header_options[lang_label]" value="<?php echo esc_attr( $opts['lang_label'] ); ?>" style="width:80px;" /></td>
                </tr>
            </table>

            <h2><?php esc_html_e( 'Notices Ribbon', 'agent-theme' ); ?></h2>
            <p class="description"><?php esc_html_e( 'Add notices displayed in the top ribbon. Drag to reorder.', 'agent-theme' ); ?></p>

            <div id="notices-repeater" style="max-width:700px;">
                <?php
                $notices = $opts['notices'];
                if ( empty( $notices ) ) $notices = [ [ 'text' => '', 'url' => '' ] ];
                foreach ( $notices as $i => $notice ) :
                ?>
                <div class="notice-row" style="display:flex;gap:10px;align-items:center;margin-bottom:8px;background:#f9f9f9;padding:10px;border:1px solid #ddd;border-radius:4px;">
                    <span class="dashicons dashicons-menu" style="cursor:move;color:#999;flex-shrink:0;"></span>
                    <input
                        type="text"
                        name="agent_theme_header_options[notices][<?php echo $i; ?>][text]"
                        value="<?php echo esc_attr( $notice['text'] ); ?>"
                        placeholder="<?php esc_attr_e( 'Notice text…', 'agent-theme' ); ?>"
                        style="flex:1;"
                        class="regular-text"
                    />
                    <input
                        type="url"
                        name="agent_theme_header_options[notices][<?php echo $i; ?>][url]"
                        value="<?php echo esc_attr( $notice['url'] ); ?>"
                        placeholder="<?php esc_attr_e( 'Link URL (optional)', 'agent-theme' ); ?>"
                        style="width:200px;"
                    />
                    <button type="button" class="button notice-remove-btn" style="flex-shrink:0;"><?php esc_html_e( 'Remove', 'agent-theme' ); ?></button>
                </div>
                <?php endforeach; ?>
            </div>

            <button type="button" class="button" id="add-notice-btn" style="margin-top:8px;">
                + <?php esc_html_e( 'Add Notice', 'agent-theme' ); ?>
            </button>

            <br><br>
            <?php submit_button(); ?>
        </form>
    </div>

    <script>
    jQuery(function($) {
        // ── Logo uploader ──────────────────────────────────────────────────
        var mediaFrame;
        $('#logo-upload-btn').on('click', function(e) {
            e.preventDefault();
            if (mediaFrame) { mediaFrame.open(); return; }
            mediaFrame = wp.media({ title: 'Select Logo', button: { text: 'Use this logo' }, multiple: false });
            mediaFrame.on('select', function() {
                var attachment = mediaFrame.state().get('selection').first().toJSON();
                $('#logo-url').val(attachment.url);
                $('#logo-id').val(attachment.id);
                $('#logo-preview').attr('src', attachment.url).show();
                $('#logo-remove-btn').show();
            });
            mediaFrame.open();
        });
        $('#logo-remove-btn').on('click', function() {
            $('#logo-url').val('');
            $('#logo-id').val('0');
            $('#logo-preview').attr('src','').hide();
            $(this).hide();
        });

        // ── Notices repeater ───────────────────────────────────────────────
        function reindexNotices() {
            $('#notices-repeater .notice-row').each(function(i) {
                $(this).find('input[type="text"]').attr('name', 'agent_theme_header_options[notices][' + i + '][text]');
                $(this).find('input[type="url"]').attr('name', 'agent_theme_header_options[notices][' + i + '][url]');
            });
        }

        $('#add-notice-btn').on('click', function() {
            var idx = $('#notices-repeater .notice-row').length;
            var row = '<div class="notice-row" style="display:flex;gap:10px;align-items:center;margin-bottom:8px;background:#f9f9f9;padding:10px;border:1px solid #ddd;border-radius:4px;">' +
                '<span class="dashicons dashicons-menu" style="cursor:move;color:#999;flex-shrink:0;"></span>' +
                '<input type="text" name="agent_theme_header_options[notices][' + idx + '][text]" placeholder="Notice text…" style="flex:1;" class="regular-text" />' +
                '<input type="url" name="agent_theme_header_options[notices][' + idx + '][url]" placeholder="Link URL (optional)" style="width:200px;" />' +
                '<button type="button" class="button notice-remove-btn">Remove</button>' +
                '</div>';
            $('#notices-repeater').append(row);
        });

        $(document).on('click', '.notice-remove-btn', function() {
            $(this).closest('.notice-row').remove();
            reindexNotices();
        });

        // Sortable drag-to-reorder
        if ($.fn.sortable) {
            $('#notices-repeater').sortable({ handle: '.dashicons-menu', update: reindexNotices });
        }
    });
    </script>
    <?php
}
