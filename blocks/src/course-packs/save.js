import { useBlockProps, RichText } from '@wordpress/block-editor';

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
);

export default function save( { attributes } ) {
    const { sectionLabel, sectionTitle, sectionDesc, packs } = attributes;
    const blockProps = useBlockProps.save();

    return (
        <section { ...blockProps }>
            <div className="cp-inner">

                <div className="cp-header">
                    <div className="cp-header-left">
                        <RichText.Content tagName="span" className="cp-eyebrow" value={ sectionLabel } />
                        <RichText.Content tagName="h2" className="cp-heading" value={ sectionTitle } />
                    </div>
                    <RichText.Content tagName="p" className="cp-header-desc" value={ sectionDesc } />
                </div>

                <div className="cp-grid">
                    { packs.map( ( pack ) => (
                        <div key={ pack.id } className={ `cp-card${ pack.isFeatured ? ' cp-card--featured' : '' }` }>

                            <div className="cp-card-header">
                                <span className="cp-badge">
                                    { pack.isFeatured ? pack.featuredLabel || pack.badge : pack.badge }
                                </span>
                                <h3 className="cp-card-name">{ pack.name }</h3>
                                <p className="cp-card-desc">{ pack.description }</p>
                            </div>

                            <div className="cp-price">
                                { pack.priceFrom && <span className="cp-price-from">fra</span> }
                                <span className="cp-price-amount">{ pack.priceAmount }</span>
                                <span className="cp-price-currency">kr</span>
                            </div>

                            <div className="cp-card-body">
                                <p className="cp-includes-label">Inkludert:</p>
                                { ( pack.items || [] ).map( ( item, i ) => (
                                    <div key={ i } className="cp-item">
                                        <CheckIcon />
                                        <span>{ item }</span>
                                    </div>
                                ) ) }
                                { pack.ctaText && pack.ctaUrl && (
                                    <a
                                        href={ pack.ctaUrl }
                                        className={ `cp-cta${ pack.isFeatured ? ' cp-cta--orange' : ' cp-cta--outline' }` }
                                    >
                                        { pack.ctaText }
                                    </a>
                                ) }
                            </div>

                        </div>
                    ) ) }
                </div>

            </div>
        </section>
    );
}
