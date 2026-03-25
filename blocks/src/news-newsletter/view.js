/**
 * view.js — news-newsletter
 * Intercepts form submit, POSTs to admin-ajax.php, shows feedback.
 * Uses data- attributes as selectors — no class coupling.
 */

function initNewsletter( block ) {
    if ( block.dataset.nnlInit ) return;
    block.dataset.nnlInit = '1';

    const form     = block.querySelector( '[data-nnl-form]' );
    const input    = block.querySelector( '[data-nnl-input]' );
    const btn      = block.querySelector( '[data-nnl-btn]' );
    const feedback = block.querySelector( '[data-nnl-feedback]' );

    if ( ! form || ! input || ! btn ) return;

    const nonce    = form.dataset.nonce || '';
    const ajaxUrl  = window.ajaxurl || '/wp-admin/admin-ajax.php';

    function showFeedback( message, state ) {
        if ( ! feedback ) return;
        feedback.textContent = message;
        feedback.dataset.state = state;
        feedback.hidden = false;
    }

    form.addEventListener( 'submit', async function ( e ) {
        e.preventDefault();

        const email = input.value.trim();

        // Basic client-side validation
        if ( ! email || ! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( email ) ) {
            showFeedback( 'Vennligst oppgi en gyldig e-postadresse.', 'error' );
            input.focus();
            return;
        }

        btn.disabled = true;

        const body = new FormData();
        body.append( 'action', 'news_newsletter_subscribe' );
        body.append( 'nonce',  nonce );
        body.append( 'email',  email );

        try {
            const res  = await fetch( ajaxUrl, { method: 'POST', body } );
            const data = await res.json();

            if ( data.success ) {
                showFeedback( data.data?.message || 'Takk! Du er nå abonnert.', 'success' );
                input.value  = '';
                btn.disabled = true; // keep disabled after success
            } else {
                showFeedback( data.data?.message || 'Noe gikk galt. Prøv igjen.', 'error' );
                btn.disabled = false;
            }
        } catch {
            showFeedback( 'Nettverksfeil. Prøv igjen senere.', 'error' );
            btn.disabled = false;
        }
    } );
}

function initAll() {
    document.querySelectorAll( '[data-news-newsletter]' ).forEach( initNewsletter );
}

document.readyState === 'loading'
    ? document.addEventListener( 'DOMContentLoaded', initAll )
    : initAll();
