import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl, Button } from '@wordpress/components';
import './style.scss';

export default function Edit( { attributes, setAttributes } ) {
    const {
        eyebrow,
        title,
        excerpt,
        backgroundImage,
        backgroundImageId,
        backgroundImageAlt,
    } = attributes;

    const blockProps = useBlockProps();

    // What the hero will actually show (attribute → placeholder label)
    const displayTitle   = title   || __( 'Page title (from WordPress)', 'agent-theme' );
    const displayExcerpt = excerpt || __( 'Page excerpt (from WordPress)', 'agent-theme' );

    return (
        <>
            <InspectorControls>

                <PanelBody title={ __( 'Background Image', 'agent-theme' ) } initialOpen={ true }>
                    <p style={ { fontSize: 12, color: '#757575', margin: '0 0 8px' } }>
                        { __( "Leave blank to use the page's featured image automatically.", 'agent-theme' ) }
                    </p>
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={ media => setAttributes( {
                                backgroundImage:    media.url,
                                backgroundImageId:  media.id,
                                backgroundImageAlt: media.alt || '',
                            } ) }
                            allowedTypes={ [ 'image' ] }
                            value={ backgroundImageId }
                            render={ ( { open } ) => (
                                <div>
                                    { backgroundImage ? (
                                        <>
                                            <img
                                                src={ backgroundImage }
                                                alt={ backgroundImageAlt || '' }
                                                style={ { width: '100%', height: 80, objectFit: 'cover', borderRadius: 4, marginBottom: 6 } }
                                            />
                                            <div style={ { display: 'flex', gap: 6 } }>
                                                <Button variant="secondary" onClick={ open }>
                                                    { __( 'Replace', 'agent-theme' ) }
                                                </Button>
                                                <Button
                                                    isDestructive
                                                    variant="tertiary"
                                                    onClick={ () => setAttributes( {
                                                        backgroundImage:    '',
                                                        backgroundImageId:  0,
                                                        backgroundImageAlt: '',
                                                    } ) }
                                                >
                                                    { __( 'Remove', 'agent-theme' ) }
                                                </Button>
                                            </div>
                                        </>
                                    ) : (
                                        <Button variant="secondary" onClick={ open }>
                                            { __( 'Select image', 'agent-theme' ) }
                                        </Button>
                                    ) }
                                </div>
                            ) }
                        />
                    </MediaUploadCheck>
                </PanelBody>

                <PanelBody title={ __( 'Text', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl
                        label={ __( 'Eyebrow label', 'agent-theme' ) }
                        value={ eyebrow }
                        onChange={ v => setAttributes( { eyebrow: v } ) }
                        help={ __( 'Orange uppercase label above the title', 'agent-theme' ) }
                    />
                    <TextControl
                        label={ __( 'Title override', 'agent-theme' ) }
                        value={ title }
                        onChange={ v => setAttributes( { title: v } ) }
                        help={ __( 'Leave blank to use the page title automatically', 'agent-theme' ) }
                    />
                    <TextareaControl
                        label={ __( 'Excerpt override', 'agent-theme' ) }
                        value={ excerpt }
                        onChange={ v => setAttributes( { excerpt: v } ) }
                        help={ __( 'Leave blank to use the page excerpt automatically', 'agent-theme' ) }
                    />
                </PanelBody>

            </InspectorControls>

            <section { ...blockProps }>

                { backgroundImage ? (
                    <img
                        src={ backgroundImage }
                        alt={ backgroundImageAlt || '' }
                        className="gh-bg"
                        aria-hidden="true"
                    />
                ) : (
                    <div
                        className="gh-bg gh-bg--placeholder"
                        aria-hidden="true"
                        style={ { background: 'linear-gradient(135deg, var(--wp--preset--color--near-black) 0%, #2a2a2a 100%)' } }
                    />
                ) }

                <div className="gh-overlay" aria-hidden="true" />

                <div className="gh-content">
                    <div className="gh-inner">
                        <div className="gh-stack">

                            { eyebrow && (
                                <span className="gh-eyebrow">{ eyebrow }</span>
                            ) }

                            <h1 className={ `gh-title${ ! title ? ' gh-title--placeholder' : '' }` }>
                                { displayTitle }
                            </h1>

                            <p className={ `gh-desc${ ! excerpt ? ' gh-desc--placeholder' : '' }` }>
                                { displayExcerpt }
                            </p>

                        </div>
                    </div>
                </div>

            </section>
        </>
    );
}
