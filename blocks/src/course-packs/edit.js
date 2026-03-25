import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, RichText } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl, ToggleControl, Button } from '@wordpress/components';
import LinkField from '../components/LinkField';

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
);

export default function Edit( { attributes, setAttributes } ) {
    const { sectionLabel, sectionTitle, sectionDesc, packs } = attributes;
    const blockProps = useBlockProps();

    const updatePack = ( index, field, value ) => {
        const updated = [ ...packs ];
        updated[ index ] = { ...updated[ index ], [ field ]: value };
        setAttributes( { packs: updated } );
    };

    const updatePackItem = ( packIdx, itemIdx, value ) => {
        const updated = [ ...packs ];
        const items = [ ...( updated[ packIdx ].items || [] ) ];
        items[ itemIdx ] = value;
        updated[ packIdx ] = { ...updated[ packIdx ], items };
        setAttributes( { packs: updated } );
    };

    const addPackItem = ( packIdx ) => {
        const updated = [ ...packs ];
        updated[ packIdx ] = { ...updated[ packIdx ], items: [ ...( updated[ packIdx ].items || [] ), '' ] };
        setAttributes( { packs: updated } );
    };

    const removePackItem = ( packIdx, itemIdx ) => {
        const updated = [ ...packs ];
        updated[ packIdx ] = { ...updated[ packIdx ], items: updated[ packIdx ].items.filter( ( _, i ) => i !== itemIdx ) };
        setAttributes( { packs: updated } );
    };

    const addPack = () => {
        setAttributes( {
            packs: [ ...packs, {
                id: Date.now(), badge: 'Badge', isFeatured: false, featuredLabel: '',
                name: __( 'Package Name', 'agent-theme' ),
                description: __( 'Package description.', 'agent-theme' ),
                priceAmount: '0', priceFrom: false,
                items: [ __( 'Feature 1', 'agent-theme' ) ],
                ctaText: __( 'Choose Package', 'agent-theme' ), ctaUrl: '#',
            } ],
        } );
    };

    const removePack = ( index ) => {
        setAttributes( { packs: packs.filter( ( _, i ) => i !== index ) } );
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section Header', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl label={ __( 'Eyebrow', 'agent-theme' ) } value={ sectionLabel } onChange={ v => setAttributes( { sectionLabel: v } ) } />
                    <TextControl label={ __( 'Heading', 'agent-theme' ) } value={ sectionTitle } onChange={ v => setAttributes( { sectionTitle: v } ) } />
                    <TextareaControl label={ __( 'Description', 'agent-theme' ) } value={ sectionDesc } onChange={ v => setAttributes( { sectionDesc: v } ) } />
                </PanelBody>

                { packs.map( ( pack, i ) => (
                    <PanelBody key={ pack.id } title={ pack.name || `Pack ${ i + 1 }` } initialOpen={ false }>
                        <ToggleControl label={ __( 'Featured (highlighted)', 'agent-theme' ) } checked={ pack.isFeatured } onChange={ v => updatePack( i, 'isFeatured', v ) } />
                        <TextControl label={ __( 'Badge text', 'agent-theme' ) } value={ pack.badge } onChange={ v => updatePack( i, 'badge', v ) } />
                        { pack.isFeatured && <TextControl label={ __( 'Featured label (override badge)', 'agent-theme' ) } value={ pack.featuredLabel } onChange={ v => updatePack( i, 'featuredLabel', v ) } /> }
                        <TextControl label={ __( 'Package name', 'agent-theme' ) } value={ pack.name } onChange={ v => updatePack( i, 'name', v ) } />
                        <TextareaControl label={ __( 'Description', 'agent-theme' ) } value={ pack.description } onChange={ v => updatePack( i, 'description', v ) } />
                        <TextControl label={ __( 'Price amount (e.g. 8,900)', 'agent-theme' ) } value={ pack.priceAmount } onChange={ v => updatePack( i, 'priceAmount', v ) } />
                        <ToggleControl label={ __( 'Show "fra" prefix', 'agent-theme' ) } checked={ pack.priceFrom } onChange={ v => updatePack( i, 'priceFrom', v ) } />
                        <TextControl label={ __( 'CTA button text', 'agent-theme' ) } value={ pack.ctaText } onChange={ v => updatePack( i, 'ctaText', v ) } />
                        <LinkField label={ __( 'CTA button URL', 'agent-theme' ) } value={ pack.ctaUrl } onChange={ v => updatePack( i, 'ctaUrl', v ) } />

                        <p style={ { fontWeight: 600, marginBottom: 4 } }>{ __( 'Feature items', 'agent-theme' ) }</p>
                        { ( pack.items || [] ).map( ( item, j ) => (
                            <div key={ j } style={ { display: 'flex', gap: 6, marginBottom: 6 } }>
                                <TextControl value={ item } onChange={ v => updatePackItem( i, j, v ) } placeholder={ __( 'Feature…', 'agent-theme' ) } />
                                <Button isDestructive variant="tertiary" onClick={ () => removePackItem( i, j ) }>✕</Button>
                            </div>
                        ) ) }
                        <Button variant="secondary" onClick={ () => addPackItem( i ) } style={ { marginBottom: 12 } }>+ { __( 'Add item', 'agent-theme' ) }</Button>

                        <Button isDestructive variant="tertiary" onClick={ () => removePack( i ) }>{ __( 'Remove pack', 'agent-theme' ) }</Button>
                    </PanelBody>
                ) ) }

                <PanelBody title={ __( 'Add Pack', 'agent-theme' ) } initialOpen={ false }>
                    <Button variant="primary" onClick={ addPack }>+ { __( 'Add new pack', 'agent-theme' ) }</Button>
                </PanelBody>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="cp-inner">
                    <div className="cp-header">
                        <div className="cp-header-left">
                            <RichText tagName="span" className="cp-eyebrow" value={ sectionLabel } onChange={ v => setAttributes( { sectionLabel: v } ) } placeholder={ __( 'Eyebrow…', 'agent-theme' ) } />
                            <RichText tagName="h2" className="cp-heading" value={ sectionTitle } onChange={ v => setAttributes( { sectionTitle: v } ) } placeholder={ __( 'Heading…', 'agent-theme' ) } />
                        </div>
                        <RichText tagName="p" className="cp-header-desc" value={ sectionDesc } onChange={ v => setAttributes( { sectionDesc: v } ) } placeholder={ __( 'Description…', 'agent-theme' ) } />
                    </div>

                    <div className="cp-grid">
                        { packs.map( ( pack ) => (
                            <div key={ pack.id } className={ `cp-card${ pack.isFeatured ? ' cp-card--featured' : '' }` }>
                                <div className="cp-card-header">
                                    <span className="cp-badge">{ pack.isFeatured ? pack.featuredLabel || pack.badge : pack.badge }</span>
                                    <h3 className="cp-card-name">{ pack.name }</h3>
                                    <p className="cp-card-desc">{ pack.description }</p>
                                </div>
                                <div className="cp-price">
                                    { pack.priceFrom && <span className="cp-price-from">fra</span> }
                                    <span className="cp-price-amount">{ pack.priceAmount }</span>
                                    <span className="cp-price-currency">kr</span>
                                </div>
                                <div className="cp-card-body">
                                    <p className="cp-includes-label">Inkludert:</p>
                                    { ( pack.items || [] ).map( ( item, j ) => (
                                        <div key={ j } className="cp-item">
                                            <CheckIcon />
                                            <span>{ item }</span>
                                        </div>
                                    ) ) }
                                    <a href={ pack.ctaUrl } className={ `cp-cta${ pack.isFeatured ? ' cp-cta--orange' : ' cp-cta--outline' }` }>
                                        { pack.ctaText }
                                    </a>
                                </div>
                            </div>
                        ) ) }
                    </div>
                </div>
            </section>
        </>
    );
}
