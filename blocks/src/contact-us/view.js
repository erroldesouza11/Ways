/**
 * view.js — contact-us
 * Handles AJAX form submission and Leaflet map initialization.
 */

// ── Map ───────────────────────────────────────────────────────────────────────

function initMap( container ) {
    const lat     = container.dataset.lat;
    const lng     = container.dataset.lng;
    const address = container.dataset.address;

    function renderLeaflet( latNum, lngNum ) {
        const map = window.L.map( container, { scrollWheelZoom: false } ).setView( [ latNum, lngNum ], 15 );

        window.L.tileLayer( 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
        } ).addTo( map );

        window.L.marker( [ latNum, lngNum ] ).addTo( map );
    }

    if ( lat && lng ) {
        // Coordinates provided directly — use them
        renderLeaflet( parseFloat( lat ), parseFloat( lng ) );
    } else if ( address ) {
        // Geocode from address via Nominatim (free, no API key)
        const query = encodeURIComponent( address );
        fetch( `https://nominatim.openstreetmap.org/search?q=${ query }&format=json&limit=1`, {
            headers: { 'Accept-Language': 'en' },
        } )
            .then( r => r.json() )
            .then( results => {
                if ( results && results.length ) {
                    renderLeaflet( parseFloat( results[ 0 ].lat ), parseFloat( results[ 0 ].lon ) );
                } else {
                    container.classList.add( 'cu-map--placeholder' );
                }
            } )
            .catch( () => {
                container.classList.add( 'cu-map--placeholder' );
            } );
    } else {
        container.classList.add( 'cu-map--placeholder' );
    }
}

function initMaps( block ) {
    const mapContainer = block.querySelector( '[data-map-container]' );
    if ( ! mapContainer ) { return; }

    // Wait until Leaflet is available (it's loaded async via wp_enqueue_script)
    if ( window.L ) {
        initMap( mapContainer );
    } else {
        const interval = setInterval( () => {
            if ( window.L ) {
                clearInterval( interval );
                initMap( mapContainer );
            }
        }, 100 );
    }
}

// ── Form ──────────────────────────────────────────────────────────────────────

function initContactUs() {
    const blocks = document.querySelectorAll( '[data-contact-us-block]' );

    blocks.forEach( ( block ) => {
        initMaps( block );

        const form     = block.querySelector( '[data-contact-form]' );
        const feedback = block.querySelector( '.cu-form-feedback' );
        const submit   = block.querySelector( '.cu-submit' );
        if ( ! form ) { return; }

        const nonce     = block.dataset.nonce;
        const ajaxUrl   = block.dataset.ajaxUrl;
        const recipient = block.dataset.recipient;

        form.addEventListener( 'submit', async ( e ) => {
            e.preventDefault();

            const name    = form.querySelector( '[name="name"]' )?.value.trim()    || '';
            const phone   = form.querySelector( '[name="phone"]' )?.value.trim()   || '';
            const email   = form.querySelector( '[name="email"]' )?.value.trim()   || '';
            const topic   = form.querySelector( '[name="topic"]' )?.value.trim()   || '';
            const message = form.querySelector( '[name="message"]' )?.value.trim() || '';

            if ( ! name || ! email || ! message ) {
                showFeedback( feedback, 'Vennligst fyll ut alle obligatoriske felt.', 'error' );
                return;
            }

            submit.disabled = true;
            submit.textContent = 'Sender…';

            const body = new URLSearchParams( {
                action:    'contact_us_submit',
                nonce,
                recipient,
                name,
                phone,
                email,
                topic,
                message,
            } );

            try {
                const res  = await fetch( ajaxUrl, { method: 'POST', body } );
                const data = await res.json();

                if ( data.success ) {
                    showFeedback( feedback, data.data?.message || 'Takk! Vi kontakter deg snart.', 'success' );
                    form.reset();
                } else {
                    showFeedback( feedback, data.data?.message || 'Noe gikk galt. Prøv igjen.', 'error' );
                }
            } catch {
                showFeedback( feedback, 'Noe gikk galt. Prøv igjen.', 'error' );
            } finally {
                submit.disabled = false;
                submit.textContent = submit.dataset.label || 'Send Message';
            }
        } );

        // Store original label
        if ( submit ) { submit.dataset.label = submit.textContent; }
    } );
}

function showFeedback( el, message, type ) {
    if ( ! el ) { return; }
    el.textContent = message;
    el.className   = `cu-form-feedback cu-form-feedback--${ type }`;
    el.hidden      = false;
    el.scrollIntoView( { behavior: 'smooth', block: 'nearest' } );
}

document.readyState === 'loading'
    ? document.addEventListener( 'DOMContentLoaded', initContactUs )
    : initContactUs();
