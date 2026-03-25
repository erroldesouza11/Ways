import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save( { attributes } ) {
    const {
        heading,
        description,
        primaryButtonText,
        primaryButtonUrl,
        secondaryButtonText,
        secondaryButtonUrl,
        backgroundImage,
        backgroundImageAlt,
        backgroundVideo,
        overlayOpacity
    } = attributes;

    const blockProps = useBlockProps.save( {
        className: 'hero-landing relative w-full overflow-hidden'
    } );

    const hasVideo = !! backgroundVideo;
    const hasImage = !! backgroundImage;

    return (
        <section { ...blockProps } data-hero-landing>
            {/* Background — video takes priority over image */}
            { hasVideo ? (
                <video
                    className="absolute inset-0 w-full h-full object-cover"
                    autoPlay
                    muted
                    loop
                    playsInline
                    poster={ backgroundImage || undefined }
                    aria-hidden="true"
                >
                    <source src={ backgroundVideo } />
                    {/* Fallback for browsers that don't support video */}
                    { hasImage && (
                        <img
                            src={ backgroundImage }
                            alt={ backgroundImageAlt || '' }
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                    ) }
                </video>
            ) : hasImage ? (
                <img
                    src={ backgroundImage }
                    alt={ backgroundImageAlt || '' }
                    loading="eager"
                    className="absolute inset-0 w-full h-full object-cover"
                    aria-hidden={ backgroundImageAlt ? undefined : 'true' }
                />
            ) : null }

            {/* Dark overlay */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={ { backgroundColor: `rgba(0,0,0,${ overlayOpacity / 100 })` } }
                aria-hidden="true"
            />

            {/* Content — bottom-left aligned, outer padding + centered container */}
            <div className="hero-landing-content relative z-10 flex items-end min-h-[720px] pt-[200px]">
                <div className="w-full px-6 sm:px-8 lg:px-[90px] pb-[106px]">
                    <div className="max-w-[1260px] mx-auto">
                        <div className="flex flex-col gap-8 max-w-[513px]">

                    <div className="flex flex-col gap-3">
                        <RichText.Content
                            tagName="h1"
                            className="text-[var(--wp--preset--color--off-white)] text-[40px] md:text-[48px] lg:text-[56px] font-bold font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] leading-[1] tracking-[-0.015em] m-0"
                            value={ heading }
                        />
                        <RichText.Content
                            tagName="p"
                            className="text-[var(--wp--preset--color--grey-light)] text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4] m-0"
                            value={ description }
                        />
                    </div>

                    { ( ( primaryButtonText && primaryButtonUrl ) || ( secondaryButtonText && secondaryButtonUrl ) ) && (
                        <div className="flex items-center gap-4 flex-wrap">
                            { primaryButtonText && primaryButtonUrl && (
                                <a
                                    href={ primaryButtonUrl }
                                    className="inline-flex items-center justify-center h-[44px] bg-[var(--wp--preset--color--orange-accent)] text-[var(--wp--preset--color--white)] px-5 py-2 rounded-[4px] transition-opacity duration-200 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--wp--preset--color--white)] focus:ring-offset-2 focus:ring-offset-transparent"
                                >
                                    <RichText.Content
                                        tagName="span"
                                        className="text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4] whitespace-nowrap"
                                        value={ primaryButtonText }
                                    />
                                </a>
                            ) }
                            { secondaryButtonText && secondaryButtonUrl && (
                                <a
                                    href={ secondaryButtonUrl }
                                    className="inline-flex items-center justify-center h-[44px] bg-[var(--wp--preset--color--text-dark)] text-[var(--wp--preset--color--white)] px-5 py-2 rounded-[4px] transition-colors duration-200 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--wp--preset--color--white)] focus:ring-offset-2 focus:ring-offset-transparent"
                                >
                                    <RichText.Content
                                        tagName="span"
                                        className="text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4] whitespace-nowrap"
                                        value={ secondaryButtonText }
                                    />
                                </a>
                            ) }
                        </div>
                    ) }
                    </div>{/* flex col gap-8 */}
                    </div>{/* max-w-[1260px] */}
                </div>{/* outer padding */}
            </div>{/* hero-landing-content */}
        </section>
    );
}
