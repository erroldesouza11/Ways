import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { eyebrow, heading, description, buttonText, buttonUrl, image, imageAlt, watermarkUrl } = attributes;

    const blockProps = useBlockProps.save({
        className: 'relative w-full bg-[var(--wp--preset--color--beige-light)] overflow-hidden px-6 sm:px-8 lg:px-[90px]'
    });

    return (
        <section {...blockProps} data-hero-ways-block>
            {/* Ways-W watermark — bottom-right, partially cropped */}
            { watermarkUrl && (
                <div className="absolute bottom-0 right-0 pointer-events-none overflow-hidden" aria-hidden="true">
                    <img src={watermarkUrl} alt="" width="374" height="374" style={{ opacity: 1, display: 'block' }} />
                </div>
            )}

            {/* Content row — padding on section, flex layout, max-width centered */}
            <div className="relative z-10 max-w-[1260px] mx-auto py-12 flex flex-col lg:flex-row gap-12 lg:gap-[106px] w-full">

                {/* Left Column: Content */}
                <div className="flex flex-col gap-4 lg:gap-12 w-full lg:max-w-[427px] lg:flex-shrink-0">

                    <div className="flex flex-col gap-2">
                        <RichText.Content
                            tagName="p"
                            className="text-[var(--wp--preset--color--orange-accent)] text-[16px] leading-[22.4px] font-[family-name:var(--wp--preset--font-family--poppins)] m-0"
                            value={eyebrow}
                        />
                        <RichText.Content
                            tagName="h2"
                            className="text-[var(--wp--preset--color--text-dark)] text-[28px] sm:text-[32px] lg:text-[36px] lg:leading-[39.6px] font-bold font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] m-0"
                            value={heading}
                        />
                    </div>

                    <RichText.Content
                        tagName="p"
                        className="text-[var(--wp--preset--color--text-gray)] text-[14px] leading-[21px] font-[family-name:var(--wp--preset--font-family--poppins)] m-0"
                        value={description}
                    />

                    {buttonUrl ? (
                        <a
                            href={buttonUrl}
                            className="inline-flex items-center justify-center h-[44px] bg-[var(--wp--preset--color--orange-accent)] text-[var(--wp--preset--color--white)] px-5 py-2 rounded-[4px] w-fit transition-opacity duration-200 hover:opacity-90"
                        >
                            <RichText.Content
                                tagName="span"
                                className="text-[16px] leading-[22.4px] font-[family-name:var(--wp--preset--font-family--poppins)]"
                                value={buttonText}
                            />
                        </a>
                    ) : (
                        <button
                            className="inline-flex items-center justify-center h-[44px] bg-[var(--wp--preset--color--orange-accent)] text-[var(--wp--preset--color--white)] px-5 py-2 rounded-[4px] w-fit transition-opacity duration-200 hover:opacity-90"
                            type="button"
                        >
                            <RichText.Content
                                tagName="span"
                                className="text-[16px] leading-[22.4px] font-[family-name:var(--wp--preset--font-family--poppins)]"
                                value={buttonText}
                            />
                        </button>
                    )}
                </div>

                {/* Right Column: Image */}
                <div className="w-full lg:flex-1 h-[300px] sm:h-[400px] lg:h-[440px]">
                    {image && (
                        <img
                            src={image}
                            alt={imageAlt}
                            loading="lazy"
                            className="w-full h-full object-cover"
                        />
                    )}
                </div>

            </div>
        </section>
    );
}
