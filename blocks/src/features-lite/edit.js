import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, RichText } from '@wordpress/block-editor';
import { PanelBody, SelectControl, Button } from '@wordpress/components';
import { ICON_MAP, ICON_OPTIONS } from './icons';

export default function Edit( { attributes, setAttributes } ) {
    const { features } = attributes;
    const blockProps = useBlockProps();

    const updateFeature = ( index, field, value ) => {
        const updated = [ ...features ];
        updated[ index ] = { ...updated[ index ], [ field ]: value };
        setAttributes( { features: updated } );
    };

    const addFeature = () => {
        setAttributes( {
            features: [ ...features, {
                id: Date.now(),
                icon: 'info',
                title: __( 'Title', 'agent-theme' ),
                description: __( 'Description text.', 'agent-theme' ),
            } ],
        } );
    };

    const removeFeature = ( index ) => {
        setAttributes( { features: features.filter( ( _, i ) => i !== index ) } );
    };

    return (
        <>
            <InspectorControls>
                { features.map( ( feature, i ) => (
                    <PanelBody key={ feature.id } title={ feature.title || `Feature ${ i + 1 }` } initialOpen={ false }>
                        <SelectControl
                            label={ __( 'Icon', 'agent-theme' ) }
                            value={ feature.icon }
                            options={ ICON_OPTIONS }
                            onChange={ v => updateFeature( i, 'icon', v ) }
                        />
                        <Button isDestructive variant="tertiary" onClick={ () => removeFeature( i ) } style={ { marginTop: 8 } }>
                            { __( 'Remove feature', 'agent-theme' ) }
                        </Button>
                    </PanelBody>
                ) ) }
                <PanelBody title={ __( 'Add Feature', 'agent-theme' ) } initialOpen={ false }>
                    <Button variant="primary" onClick={ addFeature }>+ { __( 'Add feature', 'agent-theme' ) }</Button>
                </PanelBody>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="fl-inner">
                    <div className="fl-grid">
                        { features.map( ( feature, i ) => {
                            const Icon = ICON_MAP[ feature.icon ] || ICON_MAP.info;
                            return (
                                <div key={ feature.id } className="fl-card">
                                    <div className="fl-icon"><Icon /></div>
                                    <RichText
                                        tagName="h3"
                                        className="fl-title"
                                        value={ feature.title }
                                        onChange={ v => updateFeature( i, 'title', v ) }
                                        placeholder={ __( 'Title…', 'agent-theme' ) }
                                    />
                                    <RichText
                                        tagName="p"
                                        className="fl-desc"
                                        value={ feature.description }
                                        onChange={ v => updateFeature( i, 'description', v ) }
                                        placeholder={ __( 'Description…', 'agent-theme' ) }
                                    />
                                </div>
                            );
                        } ) }
                    </div>
                </div>
            </section>
        </>
    );
}
