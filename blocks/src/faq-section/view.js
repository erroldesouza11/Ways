/**
 * view.js — faq-section
 * Accordion open/close behaviour. Toggles `hidden` attribute on answer
 * and `.faq-item--open` class on the item for chevron rotation.
 */

function initFaqSection() {
    const lists = document.querySelectorAll( '[data-faq-list]' );

    lists.forEach( ( list ) => {
        const items = list.querySelectorAll( '[data-faq-item]' );

        items.forEach( ( item ) => {
            const trigger = item.querySelector( '[data-faq-trigger]' );
            const answer  = item.querySelector( '[data-faq-answer]' );
            if ( ! trigger || ! answer ) { return; }

            trigger.addEventListener( 'click', () => {
                const isOpen = ! answer.hidden;

                if ( isOpen ) {
                    answer.hidden = true;
                    item.classList.remove( 'faq-item--open' );
                    trigger.setAttribute( 'aria-expanded', 'false' );
                } else {
                    answer.hidden = false;
                    item.classList.add( 'faq-item--open' );
                    trigger.setAttribute( 'aria-expanded', 'true' );
                }
            } );
        } );
    } );
}

document.readyState === 'loading'
    ? document.addEventListener( 'DOMContentLoaded', initFaqSection )
    : initFaqSection();
