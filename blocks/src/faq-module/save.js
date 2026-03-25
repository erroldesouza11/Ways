import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const {
        sectionTitle,
        faqItems,
        ctaText,
        ctaUrl,
        sideImage,
        sideImageAlt,
        watermarkUrl
    } = attributes;

    const blockProps = useBlockProps.save({
        className: 'faq-module-block'
    });

    const chevronSvg = (
        <svg width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden="true">
            <path d="M1 1L9 9L17 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    );

    return (
        <div {...blockProps}>
            <section
                className="relative w-full bg-white overflow-hidden"
                data-faq-module
            >
                {/* Ways-W watermark — 374×374px, 20% opacity, bottom-right */}
                { watermarkUrl && (
                    <div className="faq-watermark" aria-hidden="true" data-faq-watermark>
                        <img src={watermarkUrl} alt="" width="374" height="374" style={{  display: 'block' }} />
                    </div>
                )}

                <div className="faq-inner">
                    {/* Left column */}
                    <div className="faq-left">

                        <RichText.Content
                            tagName="h2"
                            className="faq-heading font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)]"
                            value={sectionTitle}
                        />

                        <ul className="faq-list">
                            {faqItems.map((item) => (
                                <li
                                    key={item.id}
                                    className={`faq-item${item.isOpen ? ' is-open' : ''}`}
                                    data-faq-item
                                >
                                    <button
                                        className="faq-question font-[family-name:var(--wp--preset--font-family--poppins)]"
                                        data-faq-toggle
                                        aria-expanded={item.isOpen ? 'true' : 'false'}
                                        aria-controls={`faq-answer-${item.id}`}
                                    >
                                        <span className="faq-question-text">{item.question}</span>
                                        <span className="faq-chevron" aria-hidden="true">
                                            {chevronSvg}
                                        </span>
                                    </button>
                                    <div
                                        className="faq-answer"
                                        id={`faq-answer-${item.id}`}
                                        aria-hidden={item.isOpen ? 'false' : 'true'}
                                    >
                                        <p className="faq-answer-text font-[family-name:var(--wp--preset--font-family--poppins)]">
                                            {item.answer}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        { ctaText && ctaUrl && (
                            <a
                                href={ctaUrl}
                                className="faq-cta font-[family-name:var(--wp--preset--font-family--poppins)]"
                            >
                                <RichText.Content tagName="span" value={ctaText} />
                            </a>
                        ) }

                    </div>

                    {/* Right column — image */}
                    <div className="faq-right">
                        {sideImage && (
                            <img
                                src={sideImage}
                                alt={sideImageAlt}
                                loading="lazy"
                                className="faq-image"
                            />
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}
