import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, SelectControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';

export default function Edit( { attributes, setAttributes } ) {
    const { selectedCarId, sectionLabel, sectionTitle, ctaText, ctaUrl } = attributes;

    const blockProps = useBlockProps( { className: 'cf-editor-preview' } );

    const cars = useSelect( ( select ) => {
        return select( 'core' ).getEntityRecords( 'postType', 'car', {
            per_page: 50,
            status:   'publish',
            _fields:  'id,title',
        } );
    }, [] );

    const carOptions = [
        { label: __( '— Latest car (auto) —', 'agent-theme' ), value: 0 },
        ...( cars || [] ).map( ( c ) => ( {
            label: c.title?.rendered || `#${ c.id }`,
            value: c.id,
        } ) ),
    ];

    const selectedCar = ( cars || [] ).find( ( c ) => c.id === selectedCarId );

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Featured Car', 'agent-theme' ) } initialOpen={ true }>
                    <SelectControl
                        label={ __( 'Select car', 'agent-theme' ) }
                        value={ selectedCarId }
                        options={ carOptions }
                        onChange={ ( v ) => setAttributes( { selectedCarId: parseInt( v, 10 ) } ) }
                    />
                </PanelBody>

                <PanelBody title={ __( 'Section Header', 'agent-theme' ) } initialOpen={ false }>
                    <TextControl
                        label={ __( 'Eyebrow label (optional)', 'agent-theme' ) }
                        value={ sectionLabel }
                        onChange={ ( v ) => setAttributes( { sectionLabel: v } ) }
                    />
                    <TextControl
                        label={ __( 'Section title (optional)', 'agent-theme' ) }
                        value={ sectionTitle }
                        onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                    />
                </PanelBody>

                <PanelBody title={ __( 'CTA Button', 'agent-theme' ) } initialOpen={ false }>
                    <TextControl
                        label={ __( 'CTA text', 'agent-theme' ) }
                        value={ ctaText }
                        onChange={ ( v ) => setAttributes( { ctaText: v } ) }
                    />
                    <TextControl
                        label={ __( 'CTA URL', 'agent-theme' ) }
                        value={ ctaUrl }
                        onChange={ ( v ) => setAttributes( { ctaUrl: v } ) }
                    />
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                <p style={ { padding: '24px', background: '#f0f0f0', margin: 0 } }>
                    <strong>{ __( 'Cars – Featured Car', 'agent-theme' ) }</strong>
                    { ' · ' }
                    { selectedCarId > 0 && selectedCar
                        ? selectedCar.title?.rendered
                        : __( 'Will display the latest published car.', 'agent-theme' ) }
                </p>
            </div>
        </>
    );
}
