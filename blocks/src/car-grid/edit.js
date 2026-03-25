import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const { sectionLabel, sectionTitle, readMoreText } = attributes;

    const blockProps = useBlockProps( { className: 'cg-editor-preview' } );

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section Labels', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl
                        label={ __( 'Eyebrow label', 'agent-theme' ) }
                        value={ sectionLabel }
                        onChange={ ( v ) => setAttributes( { sectionLabel: v } ) }
                    />
                    <TextControl
                        label={ __( 'Section heading', 'agent-theme' ) }
                        value={ sectionTitle }
                        onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                    />
                    <TextControl
                        label={ __( 'Read more text', 'agent-theme' ) }
                        value={ readMoreText }
                        onChange={ ( v ) => setAttributes( { readMoreText: v } ) }
                    />
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                <p style={ { padding: '24px', background: '#f0f0f0', margin: 0 } }>
                    <strong>{ __( 'Cars – Car Grid', 'agent-theme' ) }</strong>
                    { ' · ' }
                    { __( 'Displays all published Cars CPT entries.', 'agent-theme' ) }
                </p>
            </div>
        </>
    );
}
