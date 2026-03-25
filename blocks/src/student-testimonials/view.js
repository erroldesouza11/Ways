/**
 * view.js — student-testimonials
 * Vanilla JS slider with 3.25 cards visible on desktop (peek effect).
 * Mobile=1, tablet=2, desktop=3.25
 */

function initTestimonials() {
    document.querySelectorAll('[data-student-testimonials]').forEach(block => {
        const outer   = block.querySelector('.testimonials-slider-outer');
        const track   = block.querySelector('.testimonials-track');
        const prevBtn = block.querySelector('.testimonials-prev');
        const nextBtn = block.querySelector('.testimonials-next');

        if (!track || !prevBtn || !nextBtn) return;

        const cards = Array.from(track.querySelectorAll('.testimonial-card'));
        if (!cards.length) return;

        let currentIndex = 0;

        // 3.25 on desktop gives the peek effect matching the Figma design
        function getSlidesPerView() {
            const w = window.innerWidth;
            if (w < 640)  return 1;
            if (w < 1024) return 2;
            return 3.25;
        }

        // Gap between cards in px — matches CSS gap-5 (20px)
        const GAP = 20;

        function getCardWidth() {
            const spv        = getSlidesPerView();
            const outerWidth = outer.offsetWidth;
            return (outerWidth - GAP * (spv - 1)) / spv;
        }

        // Max index: stop when last full card is visible (don't scroll into the peek)
        function getMaxIndex() {
            const spv = getSlidesPerView();
            // For 3.25: we can scroll until the last full card (index cards.length - 3) is the first visible
            const fullCards = Math.floor(spv);
            return Math.max(0, cards.length - fullCards);
        }

        function applyWidths() {
            const w = getCardWidth();
            cards.forEach(c => {
                c.style.width    = `${w}px`;
                c.style.minWidth = `${w}px`;
            });
        }

        function update(animate = true) {
            const w     = getCardWidth();
            const step  = w + GAP;
            const max   = getMaxIndex();
            if (currentIndex > max) currentIndex = max;

            track.style.transition = animate ? 'transform 0.4s ease' : 'none';
            track.style.transform  = `translateX(-${currentIndex * step}px)`;

            prevBtn.disabled = currentIndex === 0;
            nextBtn.disabled = currentIndex >= max;
            prevBtn.setAttribute('aria-disabled', String(currentIndex === 0));
            nextBtn.setAttribute('aria-disabled', String(currentIndex >= max));
        }

        prevBtn.addEventListener('click', () => {
            if (currentIndex > 0) { currentIndex--; update(); }
        });

        nextBtn.addEventListener('click', () => {
            if (currentIndex < getMaxIndex()) { currentIndex++; update(); }
        });

        // Keyboard
        [prevBtn, nextBtn].forEach(btn => {
            btn.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
            });
        });

        // Touch / swipe
        let touchStartX = 0;
        let touchStartY = 0;
        outer.addEventListener('touchstart', e => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        outer.addEventListener('touchend', e => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
                if (dx < 0 && currentIndex < getMaxIndex()) { currentIndex++; update(); }
                if (dx > 0 && currentIndex > 0)             { currentIndex--; update(); }
            }
        }, { passive: true });

        // Resize
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                applyWidths();
                update(false);
            }, 100);
        });

        // Init
        applyWidths();
        update(false);
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTestimonials);
} else {
    initTestimonials();
}
