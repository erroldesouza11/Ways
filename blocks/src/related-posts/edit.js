import { useBlockProps, InspectorControls, RichText } from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

export default function Edit( { attributes, setAttributes } ) {
    const { sectionLabel, sectionTitle, readMoreText } = attributes;
    const blockProps = useBlockProps( { className: 'rp-block rp-editor-preview' } );

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section Labels', 'agent-theme' ) } initialOpen>
                    <TextControl
                        label={ __( 'Section label (eyebrow)', 'agent-theme' ) }
                        value={ sectionLabel }
                        onChange={ ( v ) => setAttributes( { sectionLabel: v } ) }
                    />
                    <TextControl
                        label={ __( 'Section heading', 'agent-theme' ) }
                        value={ sectionTitle }
                        onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                    />
                    <TextControl
                        label={ __( '"Read more" link text', 'agent-theme' ) }
                        value={ readMoreText }
                        onChange={ ( v ) => setAttributes( { readMoreText: v } ) }
                    />
                </PanelBody>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="rp-inner">
                    <div className="rp-header">
                        <span className="rp-eyebrow">{ sectionLabel }</span>
                        <RichText
                            tagName="h2"
                            className="rp-heading"
                            value={ sectionTitle }
                            onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                            placeholder={ __( 'Section heading…', 'agent-theme' ) }
                        />
                    </div>
                    <div className="rp-editor-notice">
                        <span className="dashicons dashicons-format-gallery" />
                        <p>{ __( 'Related posts will appear here dynamically based on the current post\'s category.', 'agent-theme' ) }</p>
                    </div>
                </div>
            </section>
        </>
    );
}
