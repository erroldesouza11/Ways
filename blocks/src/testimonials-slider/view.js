/**
 * Frontend JavaScript for Instructors Slider
 * Simple image and content replacement without animations
 */

function initInstructorsSlider() {
    const blocks = document.querySelectorAll('[data-instructors-slider="true"]');

    blocks.forEach(block => {
        const prevBtn = block.querySelector('.instructor-nav-prev');
        const nextBtn = block.querySelector('.instructor-nav-next');
        const images = block.querySelectorAll('.instructor-image');
        const contents = block.querySelectorAll('.instructor-content');

        if (!images.length || !contents.length) return;

        let currentIndex = 0;

        function showSlide(index) {
            images.forEach((el, i) => el.classList.toggle('active', i === index));
            contents.forEach((el, i) => el.classList.toggle('active', i === index));
        }

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                currentIndex = (currentIndex - 1 + images.length) % images.length;
                showSlide(currentIndex);
            });
            prevBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); prevBtn.click(); }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                currentIndex = (currentIndex + 1) % images.length;
                showSlide(currentIndex);
            });
            nextBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextBtn.click(); }
            });
        }

        showSlide(0);
    });
}

// Initialize on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initInstructorsSlider);
} else {
    initInstructorsSlider();
}