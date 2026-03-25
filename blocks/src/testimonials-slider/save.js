import { useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { sectionTitle, mainTitle, slides, showNavigation } = attributes;

    const blockProps = useBlockProps.save({
        className: 'instructors-slider-block'
    });

    return (
        <div {...blockProps}>
            <section
                className="w-full bg-white py-[104px] px-6 sm:px-8 lg:px-[90px]"
                data-instructors-slider="true"
            >
                <div className="max-w-[1260px] mx-auto flex flex-col lg:flex-row gap-16 items-center">

                    {/* Left: image — contained, not full-bleed */}
                    <div className="instructors-image-panel w-full lg:w-[55%] relative">
                        {slides.map((slide, index) => (
                            <div
                                key={`image-${slide.id}`}
                                className={`instructor-image absolute inset-0 w-full h-full${index === 0 ? ' active' : ''}`}
                                data-slide-index={index}
                            >
                                {slide.image ? (
                                    <img
                                        src={slide.image}
                                        alt={slide.name || ''}
                                        loading="lazy"
                                        className="w-full h-full object-cover block rounded-[4px]"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-[var(--wp--preset--color--grey-light)] flex items-center justify-center rounded-[4px]">
                                        <span className="text-[var(--wp--preset--color--text-gray)] text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                            Instructor Image
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Right: content */}
                    <div className="w-full lg:w-[45%] flex flex-col justify-center">

                        {/* Header — static */}
                        <div className="mb-8">
                            <p className="text-[var(--wp--preset--color--orange-accent)] text-[16px] font-normal font-[family-name:var(--wp--preset--font-family--poppins)] mb-2 leading-[1.4]">
                                {sectionTitle}
                            </p>
                            <h2 className="text-[var(--wp--preset--color--text-dark)] text-[36px] font-bold font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] leading-[1.1] tracking-[-0.015em]">
                                {mainTitle}
                            </h2>
                        </div>

                        {/* Slide content — one per instructor, toggled by JS */}
                        <div className="instructor-content-container mb-8">
                            {slides.map((slide, index) => (
                                <div
                                    key={`content-${slide.id}`}
                                    className={`instructor-content${index === 0 ? ' active' : ''}`}
                                    data-slide-index={index}
                                >
                                    <p className="text-[var(--wp--preset--color--text-dark)] text-[16px] font-semibold font-[family-name:var(--wp--preset--font-family--poppins)] mb-1 leading-[1.4]">
                                        {slide.name}
                                    </p>
                                    <p className="text-[var(--wp--preset--color--text-dark)] text-[16px] font-normal font-[family-name:var(--wp--preset--font-family--poppins)] mb-4 leading-[1.4]">
                                        {slide.specialty}
                                    </p>
                                    <p className="text-[var(--wp--preset--color--text-gray)] text-[16px] font-normal font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4]">
                                        {slide.description}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Navigation — circle bordered buttons matching screenshot */}
                        {showNavigation && (
                            <div className="flex gap-3 items-center">
                                <button
                                    className="instructor-nav-prev w-[36px] h-[36px] rounded-full border border-[var(--wp--preset--color--grey-light)] bg-white flex items-center justify-center text-[var(--wp--preset--color--text-dark)] cursor-pointer transition-all duration-200 hover:border-[var(--wp--preset--color--orange-accent)] hover:text-[var(--wp--preset--color--orange-accent)]"
                                    aria-label="Forrige instruktør"
                                    type="button"
                                >
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                                <button
                                    className="instructor-nav-next w-[36px] h-[36px] rounded-full border border-[var(--wp--preset--color--grey-light)] bg-white flex items-center justify-center text-[var(--wp--preset--color--text-dark)] cursor-pointer transition-all duration-200 hover:border-[var(--wp--preset--color--orange-accent)] hover:text-[var(--wp--preset--color--orange-accent)]"
                                    aria-label="Neste instruktør"
                                    type="button"
                                >
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            </section>
        </div>
    );
}
