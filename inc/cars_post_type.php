<?php
/**
 * Cars Custom Post Type
 *
 * Registers the 'car' CPT with badge repeater meta box.
 * Badges (icon + text) are edited via a meta box on the car edit screen.
 * Meta key: _car_badges (JSON array: [{iconUrl, iconId, text}])
 * Meta key: _car_tag    (short pill label, e.g. "Elektrisk · Automat")
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }

// ── Register CPT ──────────────────────────────────────────────────────────────

function agent_theme_register_cars_cpt() {
    $labels = array(
        'name'                  => _x( 'Biler', 'post type general name', 'agent-theme' ),
        'singular_name'         => _x( 'Bil', 'post type singular name', 'agent-theme' ),
        'menu_name'             => __( 'Biler', 'agent-theme' ),
        'add_new'               => __( 'Legg til bil', 'agent-theme' ),
        'add_new_item'          => __( 'Legg til ny bil', 'agent-theme' ),
        'edit_item'             => __( 'Rediger bil', 'agent-theme' ),
        'new_item'              => __( 'Ny bil', 'agent-theme' ),
        'view_item'             => __( 'Se bil', 'agent-theme' ),
        'search_items'          => __( 'Søk biler', 'agent-theme' ),
        'not_found'             => __( 'Ingen biler funnet.', 'agent-theme' ),
        'not_found_in_trash'    => __( 'Ingen biler i papirkurven.', 'agent-theme' ),
        'all_items'             => __( 'Alle biler', 'agent-theme' ),
        'archives'              => __( 'Bilarkiv', 'agent-theme' ),
        'attributes'            => __( 'Bilattributter', 'agent-theme' ),
    );

    register_post_type(
        'car',
        array(
            'labels'             => $labels,
            'public'             => true,
            'publicly_queryable' => true,
            'show_ui'            => true,
            'show_in_menu'       => true,
            'show_in_nav_menus'  => true,
            'show_in_rest'       => true,
            'rest_base'          => 'cars',
            'has_archive'        => 'biler',
            'rewrite'            => array( 'slug' => 'biler', 'with_front' => false ),
            'supports'           => array( 'title', 'editor', 'thumbnail', 'excerpt', 'custom-fields' ),
            'menu_icon'          => 'dashicons-car',
            'menu_position'      => 6,
            'capability_type'    => 'post',
        )
    );
}
add_action( 'init', 'agent_theme_register_cars_cpt' );

// ── Register meta for REST API ────────────────────────────────────────────────

function agent_theme_register_car_meta() {
    register_post_meta(
        'car',
        '_car_badges',
        array(
            'type'              => 'string',
            'description'       => 'JSON-encoded array of car badges [{iconUrl, iconId, text}]',
            'single'            => true,
            'default'           => '[]',
            'show_in_rest'      => true,
            'sanitize_callback' => 'agent_theme_sanitize_car_badges',
            'auth_callback'     => function() { return current_user_can( 'edit_posts' ); },
        )
    );

    register_post_meta(
        'car',
        '_car_tag',
        array(
            'type'              => 'string',
            'description'       => 'Short tag shown on car card pill (e.g. Elektrisk · Automat)',
            'single'            => true,
            'default'           => '',
            'show_in_rest'      => true,
            'sanitize_callback' => 'sanitize_text_field',
            'auth_callback'     => function() { return current_user_can( 'edit_posts' ); },
        )
    );
}
add_action( 'init', 'agent_theme_register_car_meta' );

/**
 * Sanitize JSON badge array.
 *
 * @param  string $value Raw JSON string.
 * @return string        Sanitised JSON string.
 */
function agent_theme_sanitize_car_badges( $value ) {
    $decoded = json_decode( $value, true );
    if ( ! is_array( $decoded ) ) {
        return '[]';
    }
    $clean = array();
    foreach ( $decoded as $badge ) {
        if ( ! is_array( $badge ) ) {
            continue;
        }
        $clean[] = array(
            'iconUrl' => isset( $badge['iconUrl'] ) ? esc_url_raw( $badge['iconUrl'] ) : '',
            'iconId'  => isset( $badge['iconId'] )  ? absint( $badge['iconId'] )       : 0,
            'text'    => isset( $badge['text'] )     ? sanitize_text_field( $badge['text'] ) : '',
        );
    }
    return wp_json_encode( $clean );
}

// ── Meta box: Badge Repeater ──────────────────────────────────────────────────

function agent_theme_car_badges_meta_box() {
    add_meta_box(
        'agent_theme_car_badges',
        __( 'Car Badges &amp; Tag', 'agent-theme' ),
        'agent_theme_car_badges_meta_box_html',
        'car',
        'normal',
        'high'
    );
}
add_action( 'add_meta_boxes', 'agent_theme_car_badges_meta_box' );

function agent_theme_car_badges_meta_box_html( $post ) {
    wp_nonce_field( 'agent_theme_save_car_badges', 'agent_theme_car_badges_nonce' );

    $tag        = get_post_meta( $post->ID, '_car_tag', true );
    $raw_badges = get_post_meta( $post->ID, '_car_badges', true );
    $badges     = json_decode( $raw_badges ?: '[]', true );
    if ( ! is_array( $badges ) ) {
        $badges = array();
    }
    ?>
    <div id="car-badges-wrap" style="font-family:-apple-system,sans-serif;">

        <p style="margin-bottom:16px;">
            <label for="car_tag_field" style="display:block;font-weight:600;margin-bottom:4px;">
                <?php esc_html_e( 'Card Tag (pill text)', 'agent-theme' ); ?>
            </label>
            <input type="text"
                   id="car_tag_field"
                   name="car_tag"
                   value="<?php echo esc_attr( $tag ); ?>"
                   placeholder="<?php esc_attr_e( 'e.g. Elektrisk · Automat', 'agent-theme' ); ?>"
                   style="width:100%;padding:6px 8px;border:1px solid #8c8f94;border-radius:3px;">
            <span style="color:#666;font-size:12px;"><?php esc_html_e( 'Shown as the coloured pill on car cards.', 'agent-theme' ); ?></span>
        </p>

        <hr style="border:none;border-top:1px solid #ddd;margin:0 0 16px;">

        <p style="font-weight:600;margin:0 0 4px;">
            <?php esc_html_e( 'Badges / Specs', 'agent-theme' ); ?>
        </p>
        <p style="color:#666;font-size:12px;margin:0 0 12px;">
            <?php esc_html_e( 'Upload an icon image and enter text for each badge (e.g. "100% Elektrisk", "Autopilot").', 'agent-theme' ); ?>
        </p>

        <div id="car-badges-list">
            <?php foreach ( $badges as $i => $badge ) : ?>
            <div class="car-badge-row" style="display:flex;align-items:center;gap:10px;margin-bottom:8px;padding:10px;background:#f9f9f9;border:1px solid #ddd;border-radius:4px;">
                <div class="badge-icon-wrap" style="flex-shrink:0;width:48px;height:48px;background:#eee;border-radius:4px;overflow:hidden;display:flex;align-items:center;justify-content:center;">
                    <?php if ( ! empty( $badge['iconUrl'] ) ) : ?>
                        <img src="<?php echo esc_url( $badge['iconUrl'] ); ?>" style="max-width:100%;max-height:100%;object-fit:contain;" alt="">
                    <?php else : ?>
                        <span style="color:#aaa;font-size:20px;">&#128444;</span>
                    <?php endif; ?>
                </div>
                <input type="hidden" class="badge-icon-id"  name="car_badges[<?php echo (int) $i; ?>][iconId]"  value="<?php echo absint( $badge['iconId'] ?? 0 ); ?>">
                <input type="hidden" class="badge-icon-url" name="car_badges[<?php echo (int) $i; ?>][iconUrl]" value="<?php echo esc_attr( $badge['iconUrl'] ?? '' ); ?>">
                <button type="button" class="button badge-upload-btn">
                    <?php esc_html_e( 'Choose Icon', 'agent-theme' ); ?>
                </button>
                <input type="text"
                       class="badge-text-field"
                       name="car_badges[<?php echo (int) $i; ?>][text]"
                       value="<?php echo esc_attr( $badge['text'] ?? '' ); ?>"
                       placeholder="<?php esc_attr_e( 'Badge text', 'agent-theme' ); ?>"
                       style="flex:1;padding:6px 8px;border:1px solid #8c8f94;border-radius:3px;">
                <button type="button" class="button badge-remove-btn" style="flex-shrink:0;">&times; <?php esc_html_e( 'Remove', 'agent-theme' ); ?></button>
            </div>
            <?php endforeach; ?>
        </div>

        <button type="button" id="car-badge-add" class="button button-secondary" style="margin-top:8px;">
            + <?php esc_html_e( 'Add Badge', 'agent-theme' ); ?>
        </button>

    </div>

    <script>
    (function() {
        var list   = document.getElementById('car-badges-list');
        var addBtn = document.getElementById('car-badge-add');
        var rowIdx = <?php echo (int) count( $badges ); ?>;

        function attachRowEvents(row) {
            // Media upload
            row.querySelector('.badge-upload-btn').addEventListener('click', function() {
                var frame = wp.media({
                    title:    'Select Badge Icon',
                    multiple: false,
                    library:  { type: 'image' }
                });
                frame.on('select', function() {
                    var att  = frame.state().get('selection').first().toJSON();
                    row.querySelector('.badge-icon-id').value  = att.id;
                    row.querySelector('.badge-icon-url').value = att.url;
                    var wrap = row.querySelector('.badge-icon-wrap');
                    var img  = wrap.querySelector('img');
                    if (!img) {
                        wrap.innerHTML = '';
                        img = document.createElement('img');
                        img.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;';
                        img.alt = '';
                        wrap.appendChild(img);
                    }
                    img.src = att.url;
                });
                frame.open();
            });

            // Remove row
            row.querySelector('.badge-remove-btn').addEventListener('click', function() {
                list.removeChild(row);
            });
        }

        // Attach to pre-rendered rows
        list.querySelectorAll('.car-badge-row').forEach(attachRowEvents);

        // Add new row
        addBtn.addEventListener('click', function() {
            var row = document.createElement('div');
            row.className = 'car-badge-row';
            row.style.cssText = 'display:flex;align-items:center;gap:10px;margin-bottom:8px;padding:10px;background:#f9f9f9;border:1px solid #ddd;border-radius:4px;';
            row.innerHTML =
                '<div class="badge-icon-wrap" style="flex-shrink:0;width:48px;height:48px;background:#eee;border-radius:4px;overflow:hidden;display:flex;align-items:center;justify-content:center;">'
                +   '<span style="color:#aaa;font-size:20px;">&#128444;</span>'
                + '</div>'
                + '<input type="hidden" class="badge-icon-id"  name="car_badges[' + rowIdx + '][iconId]"  value="0">'
                + '<input type="hidden" class="badge-icon-url" name="car_badges[' + rowIdx + '][iconUrl]" value="">'
                + '<button type="button" class="button badge-upload-btn">Choose Icon</button>'
                + '<input type="text" class="badge-text-field" name="car_badges[' + rowIdx + '][text]"'
                +   ' placeholder="Badge text" style="flex:1;padding:6px 8px;border:1px solid #8c8f94;border-radius:3px;">'
                + '<button type="button" class="button badge-remove-btn" style="flex-shrink:0;">'
                +   '\u00d7 Remove'
                + '</button>';
            list.appendChild(row);
            attachRowEvents(row);
            rowIdx++;
        });
    })();
    </script>
    <?php
}

// ── Save meta box ─────────────────────────────────────────────────────────────

function agent_theme_save_car_badges( $post_id ) {
    if ( ! isset( $_POST['agent_theme_car_badges_nonce'] ) ) {
        return;
    }
    if ( ! wp_verify_nonce( sanitize_key( $_POST['agent_theme_car_badges_nonce'] ), 'agent_theme_save_car_badges' ) ) {
        return;
    }
    if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
        return;
    }
    if ( ! current_user_can( 'edit_post', $post_id ) ) {
        return;
    }
    if ( get_post_type( $post_id ) !== 'car' ) {
        return;
    }

    // Save card tag
    if ( isset( $_POST['car_tag'] ) ) {
        update_post_meta( $post_id, '_car_tag', sanitize_text_field( wp_unslash( $_POST['car_tag'] ) ) );
    }

    // Save badges
    $raw    = isset( $_POST['car_badges'] ) ? (array) wp_unslash( $_POST['car_badges'] ) : array();
    $badges = array();
    foreach ( $raw as $badge ) {
        if ( ! is_array( $badge ) ) {
            continue;
        }
        $text = isset( $badge['text'] ) ? sanitize_text_field( $badge['text'] ) : '';
        if ( '' === $text ) {
            continue; // skip empty rows
        }
        $badges[] = array(
            'iconUrl' => isset( $badge['iconUrl'] ) ? esc_url_raw( $badge['iconUrl'] ) : '',
            'iconId'  => isset( $badge['iconId'] )  ? absint( $badge['iconId'] )       : 0,
            'text'    => $text,
        );
    }
    update_post_meta( $post_id, '_car_badges', wp_json_encode( $badges ) );
}
add_action( 'save_post', 'agent_theme_save_car_badges' );

// ── Flush rewrite rules on theme activation ───────────────────────────────────

function agent_theme_cars_flush_rewrites() {
    agent_theme_register_cars_cpt();
    flush_rewrite_rules();
}
add_action( 'after_switch_theme', 'agent_theme_cars_flush_rewrites' );
