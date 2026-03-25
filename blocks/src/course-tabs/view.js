/**
 * view.js — course-tabs
 * Handles tab switching: filters course rows by data-categories attribute.
 */

function initCourseTabs() {
    const blocks = document.querySelectorAll( '[data-course-tabs-block]' );

    blocks.forEach( ( block ) => {
        const tabs = block.querySelectorAll( '[data-tab]' );
        const rows = block.querySelectorAll( '[data-categories]' );

        tabs.forEach( ( tab ) => {
            tab.addEventListener( 'click', () => {
                const target = tab.dataset.tab;

                // Update tab active states
                tabs.forEach( ( t ) => {
                    const isActive = t === tab;
                    t.classList.toggle( 'ct-tab--active', isActive );
                    t.setAttribute( 'aria-selected', isActive ? 'true' : 'false' );
                } );

                // Show/hide rows
                rows.forEach( ( row ) => {
                    if ( target === 'all' ) {
                        row.classList.remove( 'ct-row--hidden' );
                    } else {
                        const cats = row.dataset.categories ? row.dataset.categories.split( ' ' ) : [];
                        row.classList.toggle( 'ct-row--hidden', ! cats.includes( target ) );
                    }
                } );
            } );

            // Keyboard support
            tab.addEventListener( 'keydown', ( e ) => {
                if ( e.key === 'Enter' || e.key === ' ' ) {
                    e.preventDefault();
                    tab.click();
                }
            } );
        } );
    } );
}

document.readyState === 'loading'
    ? document.addEventListener( 'DOMContentLoaded', initCourseTabs )
    : initCourseTabs();
