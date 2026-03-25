import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, RichText, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { PanelBody, TextControl, Button } from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const { sectionLabel, sectionTitle, features } = attributes;

    const blockProps = useBlockProps( { className: 'caf-block' } );

    const updateFeature = ( index, fields ) => {
        const updated = [ ...features ];
        updated[ index ] = { ...updated[ index ], ...fields };
        setAttributes( { features: updated } );
    };

    const addFeature = () => {
        setAttributes( {
            features: [
                ...features,
                {
                    id:          Date.now(),
                    iconUrl:     '',
                    iconId:      0,
                    title:       __( 'New feature', 'agent-theme' ),
                    description: __( 'Feature description.', 'agent-theme' ),
                },
            ],
        } );
    };

    const removeFeature = ( index ) => {
        const updated = features.filter( ( _, i ) => i !== index );
        setAttributes( { features: updated } );
    };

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
                </PanelBody>

                <PanelBody title={ __( 'Features', 'agent-theme' ) } initialOpen={ true }>
                    { features.map( ( feat, i ) => (
                        <div key={ feat.id } style={ { marginBottom: '16px', padding: '12px', background: '#f9f9f9', borderRadius: '4px' } }>
                            <p style={ { fontWeight: 600, margin: '0 0 8px' } }>{ __( 'Feature', 'agent-theme' ) } { i + 1 }</p>

                            <MediaUploadCheck>
                                <MediaUpload
                                    onSelect={ ( media ) => {
                                        updateFeature( i, { iconUrl: media.url, iconId: media.id } );
                                    } }
                                    allowedTypes={ [ 'image' ] }
                                    value={ feat.iconId }
                                    render={ ( { open } ) => (
                                        <div style={ { marginBottom: '8px' } }>
                                            { feat.iconUrl && (
                                                <img src={ feat.iconUrl } alt="" style={ { width: 40, height: 40, objectFit: 'contain', display: 'block', marginBottom: '4px' } } />
                                            ) }
                                            <Button variant="secondary" onClick={ open } style={ { fontSize: '12px' } }>
                                                { feat.iconUrl ? __( 'Change icon', 'agent-theme' ) : __( 'Upload icon', 'agent-theme' ) }
                                            </Button>
                                        </div>
                                    ) }
                                />
                            </MediaUploadCheck>

                            <TextControl
                                label={ __( 'Title', 'agent-theme' ) }
                                value={ feat.title }
                                onChange={ ( v ) => updateFeature( i, { title: v } ) }
                            />
                            <TextControl
                                label={ __( 'Description', 'agent-theme' ) }
                                value={ feat.description }
                                onChange={ ( v ) => updateFeature( i, { description: v } ) }
                                help=""
                            />
                            <Button
                                isDestructive
                                variant="tertiary"
                                onClick={ () => removeFeature( i ) }
                                style={ { fontSize: '12px' } }
                            >
                                { __( 'Remove', 'agent-theme' ) }
                            </Button>
                        </div>
                    ) ) }
                    <Button variant="secondary" onClick={ addFeature }>
                        + { __( 'Add feature', 'agent-theme' ) }
                    </Button>
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                <div className="caf-inner">
                    <div className="caf-header">
                        <RichText
                            tagName="span"
                            className="caf-eyebrow"
                            value={ sectionLabel }
                            onChange={ ( v ) => setAttributes( { sectionLabel: v } ) }
                            placeholder={ __( 'Eyebrow label…', 'agent-theme' ) }
                        />
                        <RichText
                            tagName="h2"
                            className="caf-heading"
                            value={ sectionTitle }
                            onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                            placeholder={ __( 'Section heading…', 'agent-theme' ) }
                        />
                    </div>

                    <div className="caf-grid">
                        { features.map( ( feat, i ) => (
                            <div key={ feat.id } className="caf-card">
                                <div className="caf-icon-wrap">
                                    { feat.iconUrl
                                        ? <img src={ feat.iconUrl } alt="" width="28" height="28" />
                                        : <span className="caf-icon-placeholder" aria-hidden="true">&#9733;</span>
                                    }
                                </div>
                                <RichText
                                    tagName="h3"
                                    className="caf-card-title"
                                    value={ feat.title }
                                    onChange={ ( v ) => updateFeature( i, { title: v } ) }
                                    placeholder={ __( 'Feature title…', 'agent-theme' ) }
                                />
                                <RichText
                                    tagName="p"
                                    className="caf-card-desc"
                                    value={ feat.description }
                                    onChange={ ( v ) => updateFeature( i, { description: v } ) }
                                    placeholder={ __( 'Feature description…', 'agent-theme' ) }
                                />
                            </div>
                        ) ) }
                    </div>
                </div>
            </div>
        </>
    );
}
