import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, RichText } from '@wordpress/block-editor';
import { PanelBody, TextareaControl, TextControl } from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const { sectionLabel, sectionTitle, sectionDesc } = attributes;

    const blockProps = useBlockProps();

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section Header', 'agent-theme' ) } initialOpen={ true }>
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
                    <TextareaControl
                        label={ __( 'Header description', 'agent-theme' ) }
                        value={ sectionDesc }
                        onChange={ ( v ) => setAttributes( { sectionDesc: v } ) }
                    />
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                <div className="cl-inner">
                    <div className="cl-header">
                        <div className="cl-header-left">
                            <RichText
                                tagName="span"
                                className="cl-eyebrow"
                                value={ sectionLabel }
                                onChange={ ( v ) => setAttributes( { sectionLabel: v } ) }
                                placeholder={ __( 'Eyebrow…', 'agent-theme' ) }
                            />
                            <RichText
                                tagName="h2"
                                className="cl-heading"
                                value={ sectionTitle }
                                onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                                placeholder={ __( 'Heading…', 'agent-theme' ) }
                            />
                        </div>
                        <RichText
                            tagName="p"
                            className="cl-header-desc"
                            value={ sectionDesc }
                            onChange={ ( v ) => setAttributes( { sectionDesc: v } ) }
                            placeholder={ __( 'Description…', 'agent-theme' ) }
                        />
                    </div>

                    <div style={ { padding: '32px', background: '#f6f7f7', borderRadius: '8px', textAlign: 'center', color: '#757575' } }>
                        { __( 'Course cards are loaded from the Courses CPT on the frontend.', 'agent-theme' ) }
                    </div>
                </div>
            </div>
        </>
    );
}
