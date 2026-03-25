import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl, Button } from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const {
        sectionLabel, sectionTitle, sectionDesc,
        phone, email, address, responseTime, mapLat, mapLng,
        formTitle, formSubtitle, topicOptions, submitText, privacyNote, emailRecipient,
    } = attributes;

    const blockProps = useBlockProps();

    const updateTopic = ( i, v ) => {
        const updated = [ ...topicOptions ];
        updated[ i ] = v;
        setAttributes( { topicOptions: updated } );
    };
    const addTopic    = ()  => setAttributes( { topicOptions: [ ...topicOptions, '' ] } );
    const removeTopic = (i) => setAttributes( { topicOptions: topicOptions.filter( (_, j) => j !== i ) } );

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Left Column', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl label={ __( 'Eyebrow', 'agent-theme' ) }       value={ sectionLabel }   onChange={ v => setAttributes( { sectionLabel: v } ) } />
                    <TextControl label={ __( 'Heading', 'agent-theme' ) }        value={ sectionTitle }   onChange={ v => setAttributes( { sectionTitle: v } ) } />
                    <TextareaControl label={ __( 'Description', 'agent-theme' ) } value={ sectionDesc }   onChange={ v => setAttributes( { sectionDesc: v } ) } />
                    <TextControl label={ __( 'Phone', 'agent-theme' ) }          value={ phone }          onChange={ v => setAttributes( { phone: v } ) } />
                    <TextControl label={ __( 'Email', 'agent-theme' ) }          value={ email }          onChange={ v => setAttributes( { email: v } ) } />
                    <TextControl label={ __( 'Address', 'agent-theme' ) }        value={ address }        onChange={ v => setAttributes( { address: v } ) } />
                    <TextControl label={ __( 'Response time', 'agent-theme' ) }  value={ responseTime }   onChange={ v => setAttributes( { responseTime: v } ) } />
                    <TextControl label={ __( 'Map latitude', 'agent-theme' ) }  value={ mapLat }  onChange={ v => setAttributes( { mapLat: v } ) }  help={ __( 'e.g. 61.1152 — leave blank to auto-geocode from address', 'agent-theme' ) } />
                    <TextControl label={ __( 'Map longitude', 'agent-theme' ) } value={ mapLng }  onChange={ v => setAttributes( { mapLng: v } ) }  help={ __( 'e.g. 10.4662', 'agent-theme' ) } />
                </PanelBody>
                <PanelBody title={ __( 'Form', 'agent-theme' ) } initialOpen={ false }>
                    <TextControl label={ __( 'Form title', 'agent-theme' ) }    value={ formTitle }    onChange={ v => setAttributes( { formTitle: v } ) } />
                    <TextControl label={ __( 'Form subtitle', 'agent-theme' ) } value={ formSubtitle } onChange={ v => setAttributes( { formSubtitle: v } ) } />
                    <TextControl label={ __( 'Submit button text', 'agent-theme' ) } value={ submitText } onChange={ v => setAttributes( { submitText: v } ) } />
                    <TextareaControl label={ __( 'Privacy note', 'agent-theme' ) } value={ privacyNote } onChange={ v => setAttributes( { privacyNote: v } ) } />
                    <TextControl label={ __( 'Email recipient', 'agent-theme' ) } value={ emailRecipient } onChange={ v => setAttributes( { emailRecipient: v } ) } help={ __( 'Leave blank to use admin email', 'agent-theme' ) } />
                </PanelBody>
                <PanelBody title={ __( 'Topic Options', 'agent-theme' ) } initialOpen={ false }>
                    { topicOptions.map( ( opt, i ) => (
                        <div key={ i } style={ { display: 'flex', gap: 6, marginBottom: 6 } }>
                            <TextControl value={ opt } onChange={ v => updateTopic( i, v ) } placeholder={ __( 'Topic…', 'agent-theme' ) } />
                            <Button isDestructive variant="tertiary" onClick={ () => removeTopic( i ) }>✕</Button>
                        </div>
                    ) ) }
                    <Button variant="secondary" onClick={ addTopic }>+ { __( 'Add topic', 'agent-theme' ) }</Button>
                </PanelBody>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="cu-inner">
                    <div className="cu-left">
                        <div className="cu-section-header">
                            <span className="cu-eyebrow">{ sectionLabel }</span>
                            <h2 className="cu-heading">{ sectionTitle }</h2>
                        </div>
                        <p className="cu-desc">{ sectionDesc }</p>
                        <div className="cu-details">
                            { [ [phone, 'Telefon'], [email, 'E-post'], [address, 'Adresse'], [responseTime, 'Svartid'] ].map( ( [val, lbl] ) =>
                                val ? (
                                    <div key={ lbl } className="cu-detail-row">
                                        <div className="cu-detail-icon-bg" style={ { background: 'var(--wp--preset--color--peach-light)', width: 48, height: 48, borderRadius: '50%', display:'flex', alignItems:'center', justifyContent:'center' } }>
                                            <span style={ { color: 'var(--wp--preset--color--orange-accent)', fontSize: 18 } }>✉</span>
                                        </div>
                                        <div className="cu-detail-texts">
                                            <span className="cu-detail-label">{ lbl }</span>
                                            <span className="cu-detail-value">{ val }</span>
                                        </div>
                                    </div>
                                ) : null
                            ) }
                        </div>
                        <div className="cu-map cu-map--placeholder" />
                    </div>

                    <div className="cu-right">
                        <h3 className="cu-form-title">{ formTitle }</h3>
                        <p className="cu-form-subtitle">{ formSubtitle }</p>
                        <div style={ { padding: '24px', background: '#f6f7f7', borderRadius: '8px', textAlign: 'center', color: '#757575', fontSize: '0.875rem' } }>
                            { __( 'Contact form — renders on the frontend with AJAX submission.', 'agent-theme' ) }
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
