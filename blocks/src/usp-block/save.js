import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const {
        mainHeading,
        subHeading,
        ctaText,
        ctaUrl,
        uspItems,
        backgroundColor,
        backgroundPattern,
        watermarkUrl
    } = attributes;

    const blockProps = useBlockProps.save({
        className: 'usp-block'
    });

    return (
        <div {...blockProps}>
            <section
                className="relative w-full text-[var(--wp--preset--color--white)] overflow-hidden px-6 sm:px-8 lg:px-[90px]"
                style={{ backgroundColor: backgroundColor || 'var(--wp--preset--color--orange-accent)' }}
                data-usp-block
            >
                {/* Background Pattern — Ways-W watermark top-right */}
                {backgroundPattern && watermarkUrl && (
                    <div className="absolute top-0 right-0 pointer-events-none overflow-hidden" aria-hidden="true">
                        <img src={watermarkUrl} alt="" width="320" height="320" style={{ opacity: 1, display: 'block' }} />
                    </div>
                )}

                <div className="max-w-[1260px] mx-auto py-[104px] relative z-10">
                    {/* Header Section */}
                    <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start mb-12 gap-6">
                        <div className="flex-1 max-w-[560px]">
                            <RichText.Content
                                tagName="h2"
                                className="text-[var(--wp--preset--color--white)] text-[32px] lg:text-[36px] font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] font-bold leading-[1.1] tracking-[-0.015em] mb-4"
                                value={mainHeading}
                            />
                            <RichText.Content
                                tagName="p"
                                className="text-[var(--wp--preset--color--white)] text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.5] opacity-90 mb-0"
                                value={subHeading}
                            />
                        </div>
                        { ctaText && ctaUrl && (
                            <div className="flex-shrink-0 lg:pt-1">
                                <a
                                    href={ctaUrl}
                                    className="inline-flex items-center justify-center h-[44px] bg-[var(--wp--preset--color--text-dark)] text-[var(--wp--preset--color--white)] px-5 py-2 rounded-[4px] font-[family-name:var(--wp--preset--font-family--poppins)] font-normal text-[16px] leading-[1.4] whitespace-nowrap hover:opacity-90 transition-opacity duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--wp--preset--color--white)] focus:ring-offset-2"
                                >
                                    <RichText.Content tagName="span" value={ctaText} />
                                </a>
                            </div>
                        ) }
                    </div>

                    {/* USP Items Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-[122px]">
                        {uspItems.map((item) => (
                            <div key={item.id} className="usp-item flex flex-col items-start">
                                {/* Full image — yellow shape is part of the image itself */}
                                {item.iconImage ? (
                                    <img
                                        src={item.iconImage}
                                        alt={item.iconAlt || ''}
                                        loading="lazy"
                                        className="mb-5 w-20 h-20 object-contain"
                                    />
                                ) : (
                                    <div className="mb-5 w-20 h-20 bg-[rgba(255,255,255,0.15)] rounded-[4px]" aria-hidden="true" />
                                )}
                                <RichText.Content
                                    tagName="p"
                                    className="text-[var(--wp--preset--color--white)] text-[15px] font-[family-name:var(--wp--preset--font-family--poppins)] font-medium leading-[1.5] m-0"
                                    value={item.title}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}

