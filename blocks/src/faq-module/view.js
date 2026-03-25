/**
 * view.js — FAQ Module
 * Accordion open/close with smooth max-height animation.
 * Uses data- attributes as selectors — never Tailwind class names.
 */

function initFaqModule() {
    document.querySelectorAll('[data-faq-module]').forEach(block => {
        if (block.dataset.faqInit) return;
        block.dataset.faqInit = '1';

        // Set watermark background at runtime (avoids webpack asset resolution)
        const watermark = block.querySelector('[data-faq-watermark]');
        if (watermark && typeof coretrekThemeUrl !== 'undefined') {
            watermark.style.backgroundImage = `url(${coretrekThemeUrl.assets}/images/ways-w-orange.png)`;
        }

        const items = block.querySelectorAll('[data-faq-item]');

        items.forEach(item => {
            const toggle = item.querySelector('[data-faq-toggle]');
            const answer = item.querySelector('.faq-answer');
            if (!toggle || !answer) return;

            // Initial open state padding (grid-template-rows handles height via CSS)
            if (item.classList.contains('is-open')) {
                answer.style.paddingBottom = '16px';
            }

            toggle.addEventListener('click', () => handleToggle(item, toggle, answer, items));
            toggle.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleToggle(item, toggle, answer, items);
                }
            });
        });
    });
}

function handleToggle(item, toggle, answer, allItems) {
    const isOpen = item.classList.contains('is-open');

    // Close all items first
    allItems.forEach(other => {
        if (other.classList.contains('is-open')) {
            const otherToggle = other.querySelector('[data-faq-toggle]');
            const otherAnswer = other.querySelector('.faq-answer');
            other.classList.remove('is-open');
            if (otherToggle) otherToggle.setAttribute('aria-expanded', 'false');
            if (otherAnswer) {
                otherAnswer.setAttribute('aria-hidden', 'true');
                otherAnswer.style.paddingBottom = '0';
            }
        }
    });

    // Open clicked item if it was closed
    if (!isOpen) {
        item.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        answer.setAttribute('aria-hidden', 'false');
        answer.style.paddingBottom = '16px';
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFaqModule);
} else {
    initFaqModule();
}
