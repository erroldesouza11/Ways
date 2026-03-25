import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, RichText } from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import LinkField from '../components/LinkField';

export default function Edit( { attributes, setAttributes } ) {
    const {
        title, description,
        primaryButtonText, primaryButtonUrl,
        secondaryButtonText, secondaryButtonUrl,
    } = attributes;

    const blockProps = useBlockProps( {
        className: 'news-cta-block relative w-full bg-[var(--wp--preset--color--orange-accent)] px-6 sm:px-10 lg:px-[90px] py-[80px]',
    } );

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'CTA Buttons', 'agent-theme' ) } initialOpen={ true }>
                    <LinkField
                        label={ __( 'Primary button URL', 'agent-theme' ) }
                        value={ primaryButtonUrl }
                        onChange={ ( v ) => setAttributes( { primaryButtonUrl: v } ) }
                    />
                    <LinkField
                        label={ __( 'Secondary button URL', 'agent-theme' ) }
                        value={ secondaryButtonUrl }
                        onChange={ ( v ) => setAttributes( { secondaryButtonUrl: v } ) }
                    />
                </PanelBody>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="max-w-[1260px] mx-auto flex flex-col items-center gap-8">
                    <div className="flex flex-col gap-4 max-w-[600px] text-center">
                        <RichText
                            tagName="h2"
                            className="text-[var(--wp--preset--color--white)] text-[36px] font-bold font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] leading-[1.1] tracking-[-0.015em] m-0"
                            value={ title }
                            onChange={ ( v ) => setAttributes( { title: v } ) }
                            placeholder={ __( 'CTA heading…', 'agent-theme' ) }
                        />
                        <RichText
                            tagName="p"
                            className="text-[var(--wp--preset--color--white)] opacity-80 text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4] m-0"
                            value={ description }
                            onChange={ ( v ) => setAttributes( { description: v } ) }
                            placeholder={ __( 'Supporting text…', 'agent-theme' ) }
                        />
                    </div>
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        <RichText
                            tagName="span"
                            className="inline-flex items-center justify-center h-[44px] bg-[var(--wp--preset--color--near-black)] text-[var(--wp--preset--color--white)] px-7 py-2 rounded-[4px] font-[family-name:var(--wp--preset--font-family--poppins)] font-semibold text-[16px] whitespace-nowrap cursor-pointer"
                            value={ primaryButtonText }
                            onChange={ ( v ) => setAttributes( { primaryButtonText: v } ) }
                            placeholder={ __( 'Primary button (needs URL in sidebar)…', 'agent-theme' ) }
                        />
                        <RichText
                            tagName="span"
                            className="inline-flex items-center justify-center h-[44px] border border-[var(--wp--preset--color--white)] text-[var(--wp--preset--color--white)] px-7 py-2 rounded-[4px] font-[family-name:var(--wp--preset--font-family--poppins)] font-semibold text-[16px] whitespace-nowrap cursor-pointer"
                            value={ secondaryButtonText }
                            onChange={ ( v ) => setAttributes( { secondaryButtonText: v } ) }
                            placeholder={ __( 'Secondary button (optional)…', 'agent-theme' ) }
                        />
                    </div>
                </div>
            </section>
        </>
    );
}
