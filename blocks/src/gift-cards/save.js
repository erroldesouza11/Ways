import { useBlockProps } from '@wordpress/block-editor';

export default function save( { attributes } ) {
    const { sectionEyebrow, sectionTitle, cards } = attributes;

    return (
        <section { ...useBlockProps.save() }>
            <div className="gc-inner">
                <div className="gc-header">
                    <span className="gc-eyebrow">{ sectionEyebrow }</span>
                    <h2 className="gc-heading">{ sectionTitle }</h2>
                </div>
                <div className="gc-grid">
                    { cards.map( card => (
                        <div key={ card.id } className={ `gc-card${ card.isFeatured ? ' gc-card--featured' : '' }` }>
                            { card.badge ? (
                                <span className={ `gc-badge${ card.isFeatured ? ' gc-badge--dark' : ' gc-badge--orange' }` }>
                                    { card.badge }
                                </span>
                            ) : null }
                            <div className="gc-card__img-wrap">
                                { card.imageUrl ? (
                                    <img src={ card.imageUrl } alt="" className="gc-card__img" loading="lazy" />
                                ) : (
                                    <div className="gc-card__img-placeholder" aria-hidden="true" />
                                ) }
                            </div>
                            <div className="gc-card__body">
                                <span className="gc-card__price">{ card.priceAmount }</span>
                                <h3 className="gc-card__name">{ card.name }</h3>
                                <p className="gc-card__desc">{ card.description }</p>
                                { card.ctaText && card.ctaUrl && (
                                    <a
                                        href={ card.ctaUrl }
                                        className={ `gc-card__cta${ card.isFeatured ? ' gc-card__cta--featured' : '' }` }
                                    >
                                        { card.ctaText }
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
