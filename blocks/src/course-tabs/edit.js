import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, RichText } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl } from '@wordpress/components';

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
                <div className="ct-inner">
                    <div className="ct-header">
                        <div className="ct-header-left">
                            <RichText
                                tagName="span"
                                className="ct-eyebrow"
                                value={ sectionLabel }
                                onChange={ ( v ) => setAttributes( { sectionLabel: v } ) }
                                placeholder={ __( 'Eyebrow…', 'agent-theme' ) }
                            />
                            <RichText
                                tagName="h2"
                                className="ct-heading"
                                value={ sectionTitle }
                                onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                                placeholder={ __( 'Heading…', 'agent-theme' ) }
                            />
                        </div>
                        <RichText
                            tagName="p"
                            className="ct-header-desc"
                            value={ sectionDesc }
                            onChange={ ( v ) => setAttributes( { sectionDesc: v } ) }
                            placeholder={ __( 'Description…', 'agent-theme' ) }
                        />
                    </div>

                    <div style={ { padding: '32px', background: '#f6f7f7', borderRadius: '8px', textAlign: 'center', color: '#757575' } }>
                        { __( 'Course rows are loaded from the Courses CPT — tabs are generated from course_category terms.', 'agent-theme' ) }
                    </div>
                </div>
            </div>
        </>
    );
}
