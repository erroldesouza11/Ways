import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { sectionTitle, testimonials, quotesIconUrl } = attributes;

    const blockProps = useBlockProps.save({
        className: 'student-testimonials-block'
    });

    return (
        <div {...blockProps}>
            <section
                className="w-full py-[72px] px-6 sm:px-8 lg:px-[90px]"
                data-student-testimonials
            >
                <div className="max-w-[1260px] mx-auto">

                    {/* Header row: title left, nav arrows right */}
                    <div className="flex justify-between items-center mb-10" data-testimonials-header>
                        <RichText.Content
                            tagName="h2"
                            className="text-[var(--wp--preset--color--text-dark)] text-[36px] font-bold font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] leading-[1.1] tracking-[-0.015em]"
                            value={sectionTitle}
                        />

                        {/* Navigation arrows */}
                        <div className="flex gap-3 items-center" data-testimonials-nav>
                            <button
                                className="testimonials-prev w-10 h-10 rounded-full border border-[var(--wp--preset--color--grey-light)] bg-transparent flex items-center justify-center text-[var(--wp--preset--color--text-gray)] cursor-pointer transition-colors duration-200"
                                aria-label="Forrige"
                                type="button"
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                            <button
                                className="testimonials-next w-10 h-10 rounded-full border border-[var(--wp--preset--color--grey-light)] bg-transparent flex items-center justify-center text-[var(--wp--preset--color--text-gray)] cursor-pointer transition-colors duration-200"
                                aria-label="Neste"
                                type="button"
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Slider track */}
                    <div className="testimonials-slider-outer" data-testimonials-slider>
                        <div className="testimonials-track flex gap-5">
                            {testimonials.map((t) => (
                                <div
                                    key={t.id}
                                    className="testimonial-card flex-shrink-0 bg-[var(--wp--preset--color--white)] rounded-[8px] p-6 flex flex-col justify-between relative overflow-hidden"
                                >
                                    {/* Quote text */}
                                    <RichText.Content
                                        tagName="p"
                                        className="text-[var(--wp--preset--color--text-gray)] text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] font-normal leading-[1.4] mb-6 relative z-10"
                                        value={t.quote}
                                    />

                                    {/* Author row + quote mark */}
                                    <div className="flex items-center justify-between relative z-10">
                                        <div className="flex items-center gap-3">
                                            {/* Avatar */}
                                            <div className="w-11 h-11 rounded-full overflow-hidden bg-[var(--wp--preset--color--grey-light)] flex-shrink-0">
                                                {t.avatar ? (
                                                    <img
                                                        src={t.avatar}
                                                        alt={t.name}
                                                        loading="lazy"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-[var(--wp--preset--color--text-gray)] text-[16px] font-semibold font-[family-name:var(--wp--preset--font-family--poppins)]">
                                                        {t.name ? t.name.charAt(0) : '?'}
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <RichText.Content
                                                    tagName="p"
                                                    className="text-[var(--wp--preset--color--text-dark)] text-[14px] font-semibold font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.3] mb-0"
                                                    value={t.name}
                                                />
                                                <RichText.Content
                                                    tagName="p"
                                                    className="text-[var(--wp--preset--color--text-gray)] text-[12px] font-normal font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.3] mb-0"
                                                    value={t.location}
                                                />
                                            </div>
                                        </div>

                                        {/* Decorative quote mark — from quotes.svg asset (block-level attribute) */}
                                        <div className="quote-mark-icon flex-shrink-0" aria-hidden="true">
                                            {quotesIconUrl ? (
                                                <img src={quotesIconUrl} alt="" width="52" height="44" loading="lazy" />
                                            ) : (
                                                <svg width="52" height="44" viewBox="0 0 52 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <path d="M0 44V26.4C0 11.8133 8.53333 3.41333 25.6 1.21333L27.2 5.01333C19.6267 6.61333 15.84 10.72 15.84 17.3333H24V44H0ZM28 44V26.4C28 11.8133 36.5333 3.41333 53.6 1.21333L55.2 5.01333C47.6267 6.61333 43.84 10.72 43.84 17.3333H52V44H28Z" fill="#E2E628" fillOpacity="0.2"/>
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            </section>
        </div>
    );
}
