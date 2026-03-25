/**
 * Header — hamburger toggle + ribbon slider
 * Uses data- attributes as hooks, never class names.
 */
(function () {
    'use strict';

    // ── Hamburger / mobile nav ──────────────────────────────────────────────

    function initMobileNav() {
        const toggle    = document.querySelector('[data-header-toggle]');
        const mobileNav = document.querySelector('[data-mobile-nav]');

        if (!toggle || !mobileNav) return;

        var siteHeader = document.querySelector('.site-header');

        // Prevent background scroll on iOS Safari without moving the body.
        // Allow touch-scroll inside the nav drawer itself.
        function preventBodyScroll(e) {
            if (!mobileNav.contains(e.target)) {
                e.preventDefault();
            }
        }

        function openNav() {
            var headerH = siteHeader ? siteHeader.offsetHeight : 0;
            // Position drawer below the header — never covers the hamburger
            mobileNav.style.top    = headerH + 'px';
            mobileNav.style.height = 'calc(100vh - ' + headerH + 'px)';

            // Prevent background scroll on iOS via touchmove only.
            // Do NOT set overflow:hidden on html/body — it breaks position:sticky on the header.
            document.addEventListener('touchmove', preventBodyScroll, { passive: false });

            mobileNav.classList.add('is-open');
            toggle.classList.add('is-open');
            toggle.setAttribute('aria-expanded', 'true');
            mobileNav.setAttribute('aria-hidden', 'false');
        }

        function closeNav() {
            document.documentElement.style.overflow = '';
            document.body.style.overflow            = '';
            document.removeEventListener('touchmove', preventBodyScroll);
            mobileNav.style.top    = '';
            mobileNav.style.height = '';

            mobileNav.classList.remove('is-open');
            toggle.classList.remove('is-open');
            toggle.setAttribute('aria-expanded', 'false');
            mobileNav.setAttribute('aria-hidden', 'true');
        }

        toggle.addEventListener('click', function (e) {
            e.stopPropagation();
            mobileNav.classList.contains('is-open') ? closeNav() : openNav();
        });

        // Close on outside click
        document.addEventListener('click', function (e) {
            if (
                mobileNav.classList.contains('is-open') &&
                !mobileNav.contains(e.target) &&
                !toggle.contains(e.target)
            ) {
                closeNav();
            }
        });

        // Close on Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && mobileNav.classList.contains('is-open')) {
                closeNav();
                toggle.focus();
            }
        });

        // Close when a nav link is clicked
        mobileNav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', closeNav);
        });
    }

    // ── Ribbon slider (mobile only) ─────────────────────────────────────────

    function initRibbonSlider() {
        const slider = document.querySelector('[data-ribbon-slider]');
        if (!slider) return;

        const slides = slider.querySelectorAll('.header-ribbon__slide');
        if (slides.length <= 1) return;

        let current  = 0;
        let interval = null;

        function showSlide(index) {
            slides[current].classList.remove('is-active');
            slides[current].setAttribute('aria-hidden', 'true');
            current = (index + slides.length) % slides.length;
            slides[current].classList.add('is-active');
            slides[current].setAttribute('aria-hidden', 'false');
        }

        function startSlider() {
            if (window.innerWidth > 768 || interval) return;
            interval = setInterval(function () { showSlide(current + 1); }, 3500);
        }

        function stopSlider() {
            clearInterval(interval);
            interval = null;
        }

        startSlider();

        let resizeTimer;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                stopSlider();
                startSlider();
            }, 200);
        });

        slider.addEventListener('mouseenter', stopSlider);
        slider.addEventListener('focusin',    stopSlider);
        slider.addEventListener('mouseleave', startSlider);
        slider.addEventListener('focusout',   startSlider);
    }

    // ── Init ────────────────────────────────────────────────────────────────

    function init() {
        initMobileNav();
        initRibbonSlider();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
