/**
 * view.js — booking-form
 * Three-step booking flow: lesson selection → calendar + time slots → contact form.
 * All calendar rendering and AJAX done client-side.
 */
( function () {

    const MONTHS = [ 'January','February','March','April','May','June','July','August','September','October','November','December' ];

    function pad( n ) { return String( n ).padStart( 2, '0' ); }

    function todayStr() {
        const d = new Date();
        return `${ d.getFullYear() }-${ pad( d.getMonth() + 1 ) }-${ pad( d.getDate() ) }`;
    }

    // ── Boot ──────────────────────────────────────────────────────────────────

    function init() {
        document.querySelectorAll( '[data-booking-form]' ).forEach( initBlock );
    }

    function initBlock( block ) {
        const lessonTypes = JSON.parse( block.dataset.lessonTypes || '[]' );

        block._bk = {
            nonce:        block.dataset.nonce,
            ajaxUrl:      block.dataset.ajaxUrl,
            recipient:    block.dataset.recipient,
            submitText:   block.dataset.submitText || 'Bekreft bestillingsforespørsel',
            lessonTypes,
            lesson:       null,
            calYear:      new Date().getFullYear(),
            calMonth:     new Date().getMonth(),
            availDates:   [],
            selectedDate: null,
            dayLabel:     '',
            slots:        [],
            selectedSlot: null,
            today:        todayStr(),
        };

        // Lesson card clicks
        block.querySelectorAll( '[data-lesson-card]' ).forEach( card => {
            card.addEventListener( 'click', () => selectLesson( block, card ) );
            card.addEventListener( 'keydown', e => {
                if ( e.key === 'Enter' || e.key === ' ' ) { e.preventDefault(); selectLesson( block, card ); }
            } );
        } );

        // Continue buttons
        block.querySelectorAll( '[data-continue]' ).forEach( btn => {
            btn.addEventListener( 'click', () => {
                const panelN = parseInt( btn.closest( '[data-panel]' )?.dataset.panel || 1 );
                goToPanel( block, panelN + 1 );
            } );
        } );

        // Back buttons
        block.querySelectorAll( '[data-back]' ).forEach( btn => {
            btn.addEventListener( 'click', () => goToPanel( block, parseInt( btn.dataset.back ) ) );
        } );

        // Calendar navigation
        block.querySelector( '[data-cal-prev]' )?.addEventListener( 'click', () => calNav( block, -1 ) );
        block.querySelector( '[data-cal-next]' )?.addEventListener( 'click', () => calNav( block, +1 ) );

        // Form submit
        block.querySelector( '[data-booking-form-el]' )?.addEventListener( 'submit', e => {
            e.preventDefault();
            submitBooking( block, e.target );
        } );
    }

    // ── Step 1 ────────────────────────────────────────────────────────────────

    function selectLesson( block, card ) {
        const s   = block._bk;
        const id  = parseInt( card.dataset.lessonCard );
        s.lesson  = s.lessonTypes.find( lt => lt.id === id ) || null;

        block.querySelectorAll( '[data-lesson-card]' ).forEach( c => {
            const selected = c === card;
            c.classList.toggle( 'bk-lesson-card--selected', selected );
            c.setAttribute( 'aria-checked', selected ? 'true' : 'false' );
            const badge = c.querySelector( '[data-selected-badge]' );
            if ( badge ) badge.hidden = ! selected;
        } );

        const continueBtn = block.querySelector( '[data-panel="1"] [data-continue]' );
        if ( continueBtn ) { continueBtn.disabled = false; continueBtn.removeAttribute( 'aria-disabled' ); }
    }

    // ── Step transitions ──────────────────────────────────────────────────────

    function goToPanel( block, n ) {
        block.querySelectorAll( '[data-panel]' ).forEach( panel => {
            const show = parseInt( panel.dataset.panel ) === n;
            panel.hidden = ! show;
            panel.setAttribute( 'aria-hidden', show ? 'false' : 'true' );
        } );

        // Step indicators
        block.querySelectorAll( '[data-step-indicator]' ).forEach( step => {
            const sn = parseInt( step.dataset.stepIndicator );
            step.classList.remove( 'bk-step--active', 'bk-step--done' );
            if ( sn === n ) step.classList.add( 'bk-step--active' );
            else if ( sn < n ) step.classList.add( 'bk-step--done' );
        } );

        // Connectors
        block.querySelectorAll( '.bk-step__connector' ).forEach( ( conn, i ) => {
            conn.classList.toggle( 'bk-step__connector--done', i + 2 <= n );
        } );

        if ( n === 2 ) initStep2( block );
        if ( n === 3 ) initStep3( block );

        block.scrollIntoView( { behavior: 'smooth', block: 'start' } );
    }

    // ── Step 2: Calendar ─────────────────────────────────────────────────────

    function initStep2( block ) {
        renderCalendar( block );
        loadAvailDates( block );
    }

    function calNav( block, dir ) {
        const s = block._bk;
        s.calMonth += dir;
        if ( s.calMonth > 11 ) { s.calMonth = 0; s.calYear++; }
        if ( s.calMonth < 0  ) { s.calMonth = 11; s.calYear--; }
        s.availDates   = [];
        s.selectedDate = null;
        s.dayLabel     = '';
        renderCalendar( block );
        loadAvailDates( block );
        clearSlots( block );
    }

    function renderCalendar( block ) {
        const s = block._bk;
        const { calYear, calMonth, availDates, selectedDate, today } = s;

        block.querySelector( '[data-cal-month-label]' ).textContent =
            `${ MONTHS[ calMonth ] } ${ calYear }`;

        const container   = block.querySelector( '[data-cal-days]' );
        const firstDayRaw = new Date( calYear, calMonth, 1 ).getDay(); // 0=Sun
        const offset      = ( firstDayRaw + 6 ) % 7;                   // Mon-first
        const daysInMonth = new Date( calYear, calMonth + 1, 0 ).getDate();
        const prevTotal   = new Date( calYear, calMonth, 0 ).getDate();

        let html = '';

        for ( let i = 0; i < offset; i++ ) {
            html += `<span class="bk-day bk-day--other" aria-hidden="true">${ prevTotal - offset + 1 + i }</span>`;
        }

        for ( let d = 1; d <= daysInMonth; d++ ) {
            const ds      = `${ calYear }-${ pad( calMonth + 1 ) }-${ pad( d ) }`;
            const isPast  = ds < today;
            const isAvail = ! isPast && availDates.includes( ds );
            const isSel   = ds === selectedDate;

            let cls = 'bk-day';
            let attr = '';
            if ( isSel )        { cls += ' bk-day--selected'; attr = `data-date="${ ds }" tabindex="0" role="gridcell" aria-selected="true"`; }
            else if ( isAvail ) { cls += ' bk-day--available'; attr = `data-date="${ ds }" tabindex="0" role="gridcell" aria-selected="false"`; }
            else                { cls += ' bk-day--disabled'; attr = `role="gridcell" aria-disabled="true"`; }

            html += `<span class="${ cls }" ${ attr }>${ d }</span>`;
        }

        const total = Math.ceil( ( offset + daysInMonth ) / 7 ) * 7;
        for ( let i = offset + daysInMonth + 1; i <= total; i++ ) {
            html += `<span class="bk-day bk-day--other" aria-hidden="true">${ i - offset - daysInMonth }</span>`;
        }

        container.innerHTML = html;

        container.querySelectorAll( '[data-date]' ).forEach( cell => {
            cell.addEventListener( 'click', () => selectDay( block, cell.dataset.date ) );
            cell.addEventListener( 'keydown', e => {
                if ( e.key === 'Enter' || e.key === ' ' ) { e.preventDefault(); selectDay( block, cell.dataset.date ); }
            } );
        } );
    }

    function loadAvailDates( block ) {
        const s    = block._bk;
        const month = `${ s.calYear }-${ pad( s.calMonth + 1 ) }`;
        ajax( s, 'bk_get_dates', { month, category: s.lesson?.categorySlug || '' } )
            .then( data => {
                if ( data.success ) {
                    s.availDates = data.data.dates || [];
                    renderCalendar( block );
                }
            } );
    }

    function selectDay( block, dateStr ) {
        const s = block._bk;
        s.selectedDate = dateStr;
        renderCalendar( block );
        setSlotLoading( block );

        ajax( s, 'bk_get_slots', { date: dateStr, category: s.lesson?.categorySlug || '' } )
            .then( data => {
                if ( data.success ) {
                    s.slots        = data.data.slots || [];
                    s.dayLabel     = data.data.dayLabel || '';
                    s.selectedSlot = null;
                    renderSlots( block, s.slots, s.dayLabel );
                    disableContinue( block, 2 );
                }
            } );
    }

    function setSlotLoading( block ) {
        const list = block.querySelector( '[data-slots-list]' );
        const sub  = block.querySelector( '[data-slots-subtitle]' );
        if ( list ) list.innerHTML = '<p class="bk-slots-placeholder bk-slots-placeholder--loading">Laster tilgjengelige tider…</p>';
        if ( sub )  sub.textContent = 'Laster…';
    }

    function clearSlots( block ) {
        const list = block.querySelector( '[data-slots-list]' );
        const sub  = block.querySelector( '[data-slots-subtitle]' );
        if ( list ) list.innerHTML = '<p class="bk-slots-placeholder">Velg en dato fra kalenderen.</p>';
        if ( sub )  sub.textContent = 'Velg en dato for å se tilgjengelige tider';
        disableContinue( block, 2 );
        block._bk.selectedSlot = null;
    }

    function renderSlots( block, slots, dayLabel ) {
        const s    = block._bk;
        const list = block.querySelector( '[data-slots-list]' );
        const sub  = block.querySelector( '[data-slots-subtitle]' );

        const avail = slots.filter( sl => ! sl.isFull );
        sub.textContent = `${ dayLabel } — ${ avail.length } ledig${ avail.length !== 1 ? 'e tider' : ' tid' }`;

        if ( ! slots.length ) {
            list.innerHTML = '<p class="bk-slots-placeholder">Ingen ledige tider på denne datoen.</p>';
            return;
        }

        list.innerHTML = slots.map( sl => {
            const isSel  = s.selectedSlot?.postId === sl.postId;
            const instr  = sl.instructor ? `${ sl.instructor } · ${ s.lesson?.title || '' }` : ( s.lesson?.title || '' );
            const slCls  = 'bk-slot' + ( sl.isFull ? ' bk-slot--full' : '' ) + ( isSel ? ' bk-slot--selected' : '' );
            const btnLbl = sl.isFull ? 'Fullt' : ( isSel ? 'Valgt' : 'Velg' );
            const btnCls = 'bk-slot__btn' + ( isSel ? ' bk-slot__btn--active' : '' );
            const dis    = sl.isFull ? ' disabled aria-disabled="true"' : '';
            return `<div class="${ slCls }" data-slot-id="${ sl.postId }">
                <div class="bk-slot__info">
                    <span class="bk-slot__time">${ sl.time }</span>
                    <span class="bk-slot__instr">${ instr }</span>
                </div>
                <button type="button" class="${ btnCls }"${ dis }>${ btnLbl }</button>
            </div>`;
        } ).join( '' );

        list.querySelectorAll( '[data-slot-id]' ).forEach( el => {
            if ( el.classList.contains( 'bk-slot--full' ) ) { return; }
            el.addEventListener( 'click', () => selectSlot( block, el.dataset.slotId ) );
        } );
    }

    function selectSlot( block, slotId ) {
        const s = block._bk;
        s.selectedSlot = s.slots.find( sl => String( sl.postId ) === String( slotId ) ) || null;
        renderSlots( block, s.slots, s.dayLabel );
        if ( s.selectedSlot ) enableContinue( block, 2 );
    }

    // ── Step 3 ────────────────────────────────────────────────────────────────

    function initStep3( block ) {
        populateSummary( block );
    }

    function populateSummary( block ) {
        const s    = block._bk;
        const rows = block.querySelector( '[data-summary-rows]' );
        if ( ! rows ) { return; }

        const dateLabel  = s.selectedDate ? formatDateLabel( s.selectedDate ) : '—';
        const instructor = s.selectedSlot?.instructor || '';
        const price      = s.lesson?.price || '';

        const items = [
            [ 'Lesson Type', s.lesson?.title || '—' ],
            [ 'Date',        dateLabel ],
            [ 'Time',        s.selectedSlot?.time || '—' ],
        ];
        if ( instructor ) items.push( [ 'Instructor', instructor ] );

        let html = items.map( ( [ lbl, val ] ) =>
            `<div class="bk-sum-row">
                <span class="bk-sum-label">${ lbl }</span>
                <span class="bk-sum-value">${ val }</span>
            </div>`
        ).join( '' );

        if ( price ) {
            html += `<div class="bk-summary__divider"></div>
                <div class="bk-sum-row">
                    <span class="bk-sum-label">Price</span>
                    <span class="bk-sum-value bk-sum-value--price">${ price }</span>
                </div>`;
        }

        rows.innerHTML = html;
    }

    function formatDateLabel( ds ) {
        const d    = new Date( ds + 'T00:00:00' );
        const days = [ 'Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday' ];
        return `${ days[ d.getDay() ] }, ${ MONTHS[ d.getMonth() ] } ${ d.getDate() }`;
    }

    function submitBooking( block, form ) {
        const s        = block._bk;
        const submit   = form.querySelector( '[type="submit"]' );
        const feedback = form.querySelector( '[data-feedback]' );

        const firstName = form.firstName?.value.trim() || '';
        const lastName  = form.lastName?.value.trim()  || '';
        const email     = form.email?.value.trim()     || '';
        const phone     = form.phone?.value.trim()     || '';
        const policy    = form.policy ? form.policy.checked : true;

        if ( ! firstName || ! lastName || ! email || ! phone ) {
            showFeedback( feedback, 'Vennligst fyll ut alle obligatoriske felt.', 'error' );
            return;
        }
        if ( ! policy ) {
            showFeedback( feedback, 'Vennligst godta avbestillingsreglene.', 'error' );
            return;
        }

        submit.disabled    = true;
        submit.textContent = 'Sender…';

        const body = new URLSearchParams( {
            action:      'bk_submit',
            nonce:       s.nonce,
            firstName,
            lastName,
            email,
            phone,
            notes:       form.notes?.value.trim() || '',
            recipient:   s.recipient,
            lessonTitle: s.lesson?.title       || '',
            date:        s.selectedDate        || '',
            time:        s.selectedSlot?.time  || '',
            instructor:  s.selectedSlot?.instructor || '',
            postId:      s.selectedSlot?.postId || 0,
        } );

        fetch( s.ajaxUrl, { method: 'POST', body } )
            .then( r => r.json() )
            .then( data => {
                if ( data.success ) {
                    showFeedback( feedback, data.data?.message || 'Takk! Vi bekrefter bookingen via e-post.', 'success' );
                    form.reset();
                } else {
                    showFeedback( feedback, data.data?.message || 'Noe gikk galt. Prøv igjen.', 'error' );
                }
            } )
            .catch( () => showFeedback( feedback, 'Noe gikk galt. Prøv igjen.', 'error' ) )
            .finally( () => {
                submit.disabled    = false;
                submit.textContent = s.submitText;
            } );
    }

    // ── Utilities ─────────────────────────────────────────────────────────────

    function ajax( s, action, params ) {
        const body = new URLSearchParams( { action, nonce: s.nonce, ...params } );
        return fetch( s.ajaxUrl, { method: 'POST', body } ).then( r => r.json() );
    }

    function enableContinue( block, panelN ) {
        const btn = block.querySelector( `[data-panel="${ panelN }"] [data-continue]` );
        if ( btn ) { btn.disabled = false; btn.removeAttribute( 'aria-disabled' ); }
    }

    function disableContinue( block, panelN ) {
        const btn = block.querySelector( `[data-panel="${ panelN }"] [data-continue]` );
        if ( btn ) { btn.disabled = true; btn.setAttribute( 'aria-disabled', 'true' ); }
    }

    function showFeedback( el, msg, type ) {
        if ( ! el ) { return; }
        el.textContent = msg;
        el.className   = `bk-form-feedback bk-form-feedback--${ type }`;
        el.hidden      = false;
        el.scrollIntoView( { behavior: 'smooth', block: 'nearest' } );
    }

    document.readyState === 'loading'
        ? document.addEventListener( 'DOMContentLoaded', init )
        : init();

} )();
