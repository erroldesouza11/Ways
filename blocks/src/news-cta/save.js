import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save( { attributes } ) {
    const {
        title, description,
        primaryButtonText, primaryButtonUrl,
        secondaryButtonText, secondaryButtonUrl,
    } = attributes;

    const blockProps = useBlockProps.save( {
        className: 'news-cta-block relative w-full bg-[var(--wp--preset--color--orange-accent)] px-6 sm:px-10 lg:px-[90px] py-[80px]',
    } );

    const hasPrimary   = !! ( primaryButtonText && primaryButtonUrl );
    const hasSecondary = !! ( secondaryButtonText && secondaryButtonUrl );

    return (
        <section { ...blockProps } data-news-cta>
            { /* max-width inner — items-center centres the text column and button row */ }
            <div className="max-w-[1260px] mx-auto flex flex-col items-center gap-8">

                <div className="flex flex-col gap-4 max-w-[600px] text-center">
                    <RichText.Content
                        tagName="h2"
                        className="text-[var(--wp--preset--color--white)] text-[36px] font-bold font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] leading-[1.1] tracking-[-0.015em] m-0"
                        value={ title }
                    />
                    <RichText.Content
                        tagName="p"
                        className="text-[var(--wp--preset--color--white)] opacity-80 text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4] m-0"
                        value={ description }
                    />
                </div>

                { ( hasPrimary || hasSecondary ) && (
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        { hasPrimary && (
                            <a
                                href={ primaryButtonUrl }
                                className="inline-flex items-center justify-center h-[44px] bg-[var(--wp--preset--color--near-black)] text-[var(--wp--preset--color--white)] px-7 py-2 rounded-[4px] font-[family-name:var(--wp--preset--font-family--poppins)] font-semibold text-[16px] whitespace-nowrap transition-opacity duration-200 hover:opacity-90"
                            >
                                <RichText.Content tagName="span" value={ primaryButtonText } />
                            </a>
                        ) }
                        { hasSecondary && (
                            <a
                                href={ secondaryButtonUrl }
                                className="ncta-secondary-btn inline-flex items-center justify-center h-[44px] text-[var(--wp--preset--color--white)] px-7 py-2 rounded-[4px] font-[family-name:var(--wp--preset--font-family--poppins)] font-semibold text-[16px] whitespace-nowrap transition-opacity duration-200 hover:opacity-80"
                            >
                                <RichText.Content tagName="span" value={ secondaryButtonText } />
                            </a>
                        ) }
                    </div>
                ) }

            </div>
        </section>
    );
}
