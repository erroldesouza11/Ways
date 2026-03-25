import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl, ToggleControl, Button } from '@wordpress/components';
import LinkField from '../components/LinkField';
import './style.scss';

export default function Edit( { attributes, setAttributes } ) {
    const { sectionEyebrow, sectionTitle, cards } = attributes;

    const updateCard = ( i, field, value ) => {
        const updated = [ ...cards ];
        updated[ i ] = { ...updated[ i ], [ field ]: value };
        setAttributes( { cards: updated } );
    };

    const addCard = () => setAttributes( {
        cards: [ ...cards, {
            id: Date.now(), name: '', description: '', priceAmount: '',
            imageUrl: '', imageId: 0, ctaText: 'Buy Now', ctaUrl: '#',
            badge: '', isFeatured: false,
        } ],
    } );

    const removeCard = ( i ) => setAttributes( { cards: cards.filter( ( _, j ) => j !== i ) } );

    const blockProps = useBlockProps();

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section Header', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl label={ __( 'Eyebrow', 'agent-theme' ) } value={ sectionEyebrow } onChange={ v => setAttributes( { sectionEyebrow: v } ) } />
                    <TextControl label={ __( 'Heading', 'agent-theme' ) }  value={ sectionTitle }   onChange={ v => setAttributes( { sectionTitle: v } ) } />
                </PanelBody>
                { cards.map( ( card, i ) => (
                    <PanelBody key={ card.id } title={ card.name || `${ __( 'Card', 'agent-theme' ) } ${ i + 1 }` } initialOpen={ false }>
                        <TextControl label={ __( 'Name', 'agent-theme' ) }       value={ card.name }        onChange={ v => updateCard( i, 'name', v ) } />
                        <TextareaControl label={ __( 'Description', 'agent-theme' ) } value={ card.description } onChange={ v => updateCard( i, 'description', v ) } />
                        <TextControl label={ __( 'Price', 'agent-theme' ) }      value={ card.priceAmount } onChange={ v => updateCard( i, 'priceAmount', v ) } />
                        <TextControl label={ __( 'CTA text', 'agent-theme' ) }   value={ card.ctaText }     onChange={ v => updateCard( i, 'ctaText', v ) } />
                        <LinkField label={ __( 'CTA URL', 'agent-theme' ) } value={ card.ctaUrl } onChange={ v => updateCard( i, 'ctaUrl', v ) } />
                        <TextControl label={ __( 'Badge text', 'agent-theme' ) } value={ card.badge }       onChange={ v => updateCard( i, 'badge', v ) } help={ __( 'Leave blank for no badge', 'agent-theme' ) } />
                        <ToggleControl label={ __( 'Featured card', 'agent-theme' ) } checked={ card.isFeatured } onChange={ v => updateCard( i, 'isFeatured', v ) } help={ __( 'Adds orange border and dark badge styling', 'agent-theme' ) } />
                        <MediaUploadCheck>
                            <MediaUpload
                                onSelect={ media => {
                                    const updated = [ ...cards ];
                                    updated[ i ] = { ...updated[ i ], imageUrl: media.url, imageId: media.id };
                                    setAttributes( { cards: updated } );
                                } }
                                allowedTypes={ ['image'] }
                                value={ card.imageId }
                                render={ ( { open } ) => (
                                    <div style={ { marginTop: 8 } }>
                                        { card.imageUrl && <img src={ card.imageUrl } alt="" style={ { width: '100%', marginBottom: 8, borderRadius: 4 } } /> }
                                        <Button variant="secondary" onClick={ open }>
                                            { card.imageId ? __( 'Replace image', 'agent-theme' ) : __( 'Set image', 'agent-theme' ) }
                                        </Button>
                                    </div>
                                ) }
                            />
                        </MediaUploadCheck>
                        { cards.length > 1 && (
                            <Button isDestructive variant="tertiary" onClick={ () => removeCard( i ) } style={ { marginTop: 8 } }>
                                { __( 'Remove card', 'agent-theme' ) }
                            </Button>
                        ) }
                    </PanelBody>
                ) ) }
                <div style={ { padding: '8px 16px 16px' } }>
                    <Button variant="secondary" onClick={ addCard }>+ { __( 'Add card', 'agent-theme' ) }</Button>
                </div>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="gc-inner">
                    <div className="gc-header">
                        <span className="gc-eyebrow">{ sectionEyebrow }</span>
                        <h2 className="gc-heading">{ sectionTitle }</h2>
                    </div>
                    <div className="gc-grid">
                        { cards.map( card => (
                            <div key={ card.id } className={ `gc-card${ card.isFeatured ? ' gc-card--featured' : '' }` }>
                                { card.badge ? (
                                    <span className={ `gc-badge${ card.isFeatured ? ' gc-badge--dark' : ' gc-badge--orange' }` }>
                                        { card.badge }
                                    </span>
                                ) : null }
                                <div className="gc-card__img-wrap">
                                    { card.imageUrl
                                        ? <img src={ card.imageUrl } alt="" className="gc-card__img" />
                                        : <div className="gc-card__img-placeholder" aria-hidden="true" />
                                    }
                                </div>
                                <div className="gc-card__body">
                                    <span className="gc-card__price">{ card.priceAmount || '0 kr' }</span>
                                    <h3 className="gc-card__name">{ card.name || __( 'Card name…', 'agent-theme' ) }</h3>
                                    <p className="gc-card__desc">{ card.description || __( 'Description…', 'agent-theme' ) }</p>
                                    <span className={ `gc-card__cta${ card.isFeatured ? ' gc-card__cta--featured' : '' }` }>
                                        { card.ctaText }
                                    </span>
                                </div>
                            </div>
                        ) ) }
                    </div>
                </div>
            </section>
        </>
    );
}
