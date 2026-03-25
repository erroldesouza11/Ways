<?php
/**
 * Header template part
 * Figma nodes 1:952 (ribbon) + 1:939 (main header)
 *
 * Mobile behaviour:
 *  - Ribbon: auto-sliding ticker (one notice at a time)
 *  - Lang switcher: visible beside hamburger
 *  - Mobile drawer: nav links + CTA button (no lang switcher)
 */

$opts    = agent_theme_get_header_options();
$notices = $opts['notices'] ?? [];

// Filter out empty notices
$notices = array_values( array_filter( $notices, fn( $n ) => ! empty( $n['text'] ) ) );

$menu_slug = $opts['menu_location'] ?? '';
?>
<header class="site-header" role="banner">

    <?php if ( ! empty( $notices ) ) : ?>
    <!-- ── Notices Ribbon ──────────────────────────────────────────────── -->
    <div class="header-ribbon" role="complementary" aria-label="<?php esc_attr_e( 'Site notices', 'agent-theme' ); ?>" data-ribbon>

        <!-- Desktop: 3-column static layout -->
        <div class="header-ribbon__inner header-ribbon__inner--desktop test-deploy">
            <?php
            $slots = [ 'left', 'center', 'right' ];
            foreach ( $slots as $i => $slot ) :
                $notice = $notices[ $i ] ?? null;
            ?>
            <div class="header-ribbon__item header-ribbon__item--<?php echo esc_attr( $slot ); ?>">
                <?php if ( $notice ) :
                    $text = esc_html( $notice['text'] );
                    $url  = ! empty( $notice['url'] ) ? esc_url( $notice['url'] ) : '';
                    if ( $url ) : ?><a href="<?php echo $url; ?>" class="header-ribbon__link"><?php echo $text; ?></a><?php
                    else : ?><span><?php echo $text; ?></span><?php
                    endif;
                endif; ?>
            </div>
            <?php endforeach; ?>
        </div>

        <!-- Mobile: slider (one notice at a time, auto-advances) -->
        <div class="header-ribbon__inner header-ribbon__inner--mobile" aria-live="polite" data-ribbon-slider>
            <?php foreach ( $notices as $i => $notice ) :
                $text = esc_html( $notice['text'] );
                $url  = ! empty( $notice['url'] ) ? esc_url( $notice['url'] ) : '';
            ?>
            <div class="header-ribbon__slide<?php echo $i === 0 ? ' is-active' : ''; ?>" aria-hidden="<?php echo $i === 0 ? 'false' : 'true'; ?>">
                <?php if ( $url ) : ?><a href="<?php echo $url; ?>" class="header-ribbon__link"><?php echo $text; ?></a><?php
                else : ?><span><?php echo $text; ?></span><?php
                endif; ?>
            </div>
            <?php endforeach; ?>
        </div>

    </div>
    <?php endif; ?>

    <!-- ── Main Header ────────────────────────────────────────────────── -->
    <div class="header-main">
        <div class="header-main__inner">

            <!-- Logo -->
            <a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="header-logo" aria-label="<?php echo esc_attr( $opts['logo_alt'] ); ?>">
                <?php if ( ! empty( $opts['logo_url'] ) ) : ?>
                    <img
                        src="<?php echo esc_url( $opts['logo_url'] ); ?>"
                        alt="<?php echo esc_attr( $opts['logo_alt'] ); ?>"
                        width="<?php echo esc_attr( $opts['logo_width'] ); ?>"
                        loading="eager"
                        class="header-logo__img"
                    />
                <?php else : ?>
                    <span class="header-logo__text"><?php echo esc_html( $opts['logo_alt'] ?: 'Ways' ); ?></span>
                <?php endif; ?>
            </a>

            <!-- Desktop nav -->
            <nav class="header-nav" aria-label="<?php esc_attr_e( 'Primary menu', 'agent-theme' ); ?>">
                <?php if ( $menu_slug ) :
                    wp_nav_menu( [
                        'menu'        => $menu_slug,
                        'container'   => false,
                        'menu_class'  => 'header-nav__list',
                        'fallback_cb' => false,
                        'depth'       => 1,
                    ] );
                endif; ?>
            </nav>

            <!-- Right actions -->
            <div class="header-actions">

                <!-- Lang switcher — desktop + mobile (beside hamburger) -->
                <?php if ( $opts['show_lang'] ) : ?>
                <button
                    class="header-lang"
                    type="button"
                    aria-label="<?php esc_attr_e( 'Select language', 'agent-theme' ); ?>"
                    aria-haspopup="true"
                    aria-expanded="false"
                    data-header-lang
                >
                    <span class="header-lang__label"><?php echo esc_html( $opts['lang_label'] ); ?></span>
                    <svg width="8" height="4" viewBox="0 0 8 4" fill="none" aria-hidden="true">
                        <path d="M0.5 0.5L4 3.5L7.5 0.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
                <?php endif; ?>

                <!-- Desktop CTA -->
                <?php if ( ! empty( $opts['cta_text'] ) && ! empty( $opts['cta_url'] ) ) : ?>
                <a
                    href="<?php echo esc_url( $opts['cta_url'] ); ?>"
                    class="header-cta"
                    target="<?php echo esc_attr( $opts['cta_target'] ); ?>"
                    <?php echo $opts['cta_target'] === '_blank' ? 'rel="noopener noreferrer"' : ''; ?>
                >
                    <?php echo esc_html( $opts['cta_text'] ); ?>
                </a>
                <?php endif; ?>

                <!-- Hamburger (mobile only) -->
                <button
                    class="header-hamburger"
                    type="button"
                    aria-label="<?php esc_attr_e( 'Toggle menu', 'agent-theme' ); ?>"
                    aria-expanded="false"
                    aria-controls="header-mobile-nav"
                    data-header-toggle
                >
                    <span class="header-hamburger__bar"></span>
                    <span class="header-hamburger__bar"></span>
                    <span class="header-hamburger__bar"></span>
                </button>

            </div>
        </div>

        <!-- Mobile nav drawer — nav links + CTA, no lang switcher -->
        <nav
            class="header-mobile-nav"
            id="header-mobile-nav"
            aria-label="<?php esc_attr_e( 'Mobile menu', 'agent-theme' ); ?>"
            aria-hidden="true"
            data-mobile-nav
        >
            <?php if ( $menu_slug ) :
                wp_nav_menu( [
                    'menu'        => $menu_slug,
                    'container'   => false,
                    'menu_class'  => 'header-mobile-nav__list',
                    'fallback_cb' => false,
                ] );
            endif; ?>

            <?php if ( ! empty( $opts['cta_text'] ) && ! empty( $opts['cta_url'] ) ) : ?>
            <div class="header-mobile-nav__cta-wrap">
                <a
                    href="<?php echo esc_url( $opts['cta_url'] ); ?>"
                    class="header-mobile-nav__cta"
                    target="<?php echo esc_attr( $opts['cta_target'] ); ?>"
                    <?php echo $opts['cta_target'] === '_blank' ? 'rel="noopener noreferrer"' : ''; ?>
                >
                    <?php echo esc_html( $opts['cta_text'] ); ?>
                </a>
            </div>
            <?php endif; ?>
        </nav>

    </div><!-- /.header-main -->

</header>
