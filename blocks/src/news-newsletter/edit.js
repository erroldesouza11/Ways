import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl } from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const { title, description, buttonText, privacyNote, placeholder } = attributes;

    const blockProps = useBlockProps( { className: 'news-newsletter-editor' } );

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Newsletter Content', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl
                        label={ __( 'Title', 'agent-theme' ) }
                        value={ title }
                        onChange={ ( v ) => setAttributes( { title: v } ) }
                    />
                    <TextareaControl
                        label={ __( 'Description', 'agent-theme' ) }
                        value={ description }
                        onChange={ ( v ) => setAttributes( { description: v } ) }
                    />
                    <TextControl
                        label={ __( 'Button text', 'agent-theme' ) }
                        value={ buttonText }
                        onChange={ ( v ) => setAttributes( { buttonText: v } ) }
                    />
                    <TextControl
                        label={ __( 'Input placeholder', 'agent-theme' ) }
                        value={ placeholder }
                        onChange={ ( v ) => setAttributes( { placeholder: v } ) }
                    />
                    <TextareaControl
                        label={ __( 'Privacy note', 'agent-theme' ) }
                        value={ privacyNote }
                        onChange={ ( v ) => setAttributes( { privacyNote: v } ) }
                    />
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                <div className="nnl-editor-preview">
                    <p className="nnl-editor-label">{ __( 'News – Newsletter', 'agent-theme' ) }</p>
                    <h2 className="nnl-editor-title">{ title }</h2>
                    <p className="nnl-editor-desc">{ description }</p>
                    <div className="nnl-editor-form-row">
                        <input type="email" disabled placeholder={ placeholder } className="nnl-editor-input" />
                        <span className="nnl-editor-btn">{ buttonText }</span>
                    </div>
                </div>
            </div>
        </>
    );
}
