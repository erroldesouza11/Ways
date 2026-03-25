/**
 * view.js — news-article-grid
 * Infinite scroll: IntersectionObserver watches sentinel at bottom of grid.
 * When sentinel enters viewport, fetches next batch via WP REST API.
 * Uses data- attributes as selectors — no class coupling.
 */

function initArticleGrid( block ) {
    if ( block.dataset.nagInit ) return;
    block.dataset.nagInit = '1';

    const grid     = block.querySelector( '[data-nag-grid]' );
    const sentinel = block.querySelector( '[data-nag-sentinel]' );
    const loadWrap = block.querySelector( '[data-nag-load-wrap]' );
    const spinner  = block.querySelector( '[data-nag-spinner]' );

    if ( ! grid || ! sentinel ) return;

    let offset       = parseInt( block.dataset.offset,   10 ) || 6;
    const perPage    = parseInt( block.dataset.perPage,  10 ) || 6;
    const total      = parseInt( block.dataset.total,    10 ) || 0;
    const category   = parseInt( block.dataset.category, 10 ) || 0;
    // restBase: 'posts' for default post, 'news' for the News CPT.
    const restBase   = block.dataset.restBase || 'posts';
    let   fetching   = false;

    // Build REST URL — uses the site's home URL base.
    function buildUrl() {
        const base = window.location.origin;
        let url = `${ base }/wp-json/wp/v2/${ restBase }?per_page=${ perPage }&offset=${ offset }&orderby=date&order=desc&_embed=1`;
        if ( category > 0 ) url += `&categories=${ category }`;
        return url;
    }

    // Create a card element from a REST post object
    function makeCard( post ) {
        const title     = post.title?.rendered || '';
        const link      = post.link            || '#';
        const excerpt   = stripTags( post.excerpt?.rendered || '' ).substring( 0, 120 ).trimEnd() + '…';
        const dateStr   = post.date ? new Date( post.date ).toLocaleDateString( 'nb-NO', { day: 'numeric', month: 'long', year: 'numeric' } ) : '';
        const mediaArr  = post._embedded?.[ 'wp:featuredmedia' ];
        const imageUrl  = mediaArr?.[ 0 ]?.source_url || '';
        const termsArr  = post._embedded?.[ 'wp:term' ]?.[ 0 ] || [];
        const catName   = termsArr[ 0 ]?.name || '';

        const article = document.createElement( 'article' );
        article.className = 'nag-card';
        article.dataset.nagCard = '';

        article.innerHTML =
            `<a href="${ escAttr( link ) }" class="nag-card-image-link" tabindex="-1" aria-hidden="true">
                <div class="nag-card-image">
                    ${ imageUrl
                        ? `<img src="${ escAttr( imageUrl ) }" alt="${ escAttr( title ) }" loading="lazy" />`
                        : '<div class="nag-card-image-placeholder" aria-hidden="true"></div>'
                    }
                </div>
            </a>
            <div class="nag-card-body">
                <div class="nag-card-meta">
                    ${ catName ? `<span class="nag-tag">${ escHtml( catName ) }</span>` : '' }
                    ${ dateStr ? `<span class="nag-date">${ escHtml( dateStr ) }</span>` : '' }
                </div>
                <h3 class="nag-card-title">
                    <a href="${ escAttr( link ) }">${ escHtml( title ) }</a>
                </h3>
                <p class="nag-card-excerpt">${ escHtml( excerpt ) }</p>
            </div>`;

        return article;
    }

    function stripTags( html ) {
        const div = document.createElement( 'div' );
        div.innerHTML = html;
        return div.textContent || div.innerText || '';
    }

    function escHtml( str ) {
        return String( str )
            .replace( /&/g, '&amp;' )
            .replace( /</g, '&lt;' )
            .replace( />/g, '&gt;' )
            .replace( /"/g, '&quot;' );
    }

    function escAttr( str ) {
        return String( str ).replace( /"/g, '&quot;' );
    }

    // Fetch and append a batch of posts
    async function loadMore() {
        if ( fetching || offset >= total ) return;
        fetching = true;
        if ( spinner ) spinner.style.display = 'block';

        try {
            const res  = await fetch( buildUrl() );
            if ( ! res.ok ) throw new Error( `HTTP ${ res.status }` );
            const posts = await res.json();

            posts.forEach( ( post ) => grid.appendChild( makeCard( post ) ) );
            offset += posts.length;

            // No more posts — remove sentinel and load wrap
            if ( offset >= total || posts.length < perPage ) {
                observer.unobserve( sentinel );
                sentinel.remove();
                if ( loadWrap ) loadWrap.remove();
            }
        } catch ( err ) {
            // Silently fail — sentinel stays so user can trigger again on next scroll
            console.warn( 'news-article-grid: fetch failed', err );
        } finally {
            fetching = false;
            if ( spinner ) spinner.style.display = 'none';
        }
    }

    const observer = new IntersectionObserver(
        ( entries ) => {
            entries.forEach( ( entry ) => {
                if ( entry.isIntersecting ) loadMore();
            } );
        },
        { rootMargin: '200px' } // start fetching 200px before sentinel appears
    );

    observer.observe( sentinel );
}

function initAll() {
    document.querySelectorAll( '[data-news-article-grid]' ).forEach( initArticleGrid );
}

document.readyState === 'loading'
    ? document.addEventListener( 'DOMContentLoaded', initAll )
    : initAll();
