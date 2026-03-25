import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    RichText,
    MediaUpload,
    MediaUploadCheck
} from '@wordpress/block-editor';
import { PanelBody, TextControl, RangeControl, Button, Notice } from '@wordpress/components';
import LinkField from '../components/LinkField';

export default function Edit( { attributes, setAttributes } ) {
    const {
        heading,
        description,
        primaryButtonText,
        primaryButtonUrl,
        secondaryButtonText,
        secondaryButtonUrl,
        backgroundImage,
        backgroundImageId,
        backgroundImageAlt,
        backgroundVideo,
        backgroundVideoId,
        overlayOpacity
    } = attributes;

    const blockProps = useBlockProps( {
        className: 'hero-landing-editor relative w-full overflow-hidden',
        style: { minHeight: '500px' }
    } );

    const overlayStyle = { backgroundColor: `rgba(0,0,0,${ overlayOpacity / 100 })` };
    const hasVideo = !! backgroundVideo;
    const hasImage = !! backgroundImage;

    return (
        <>
            <InspectorControls>
                {/* ── Video (takes priority) ── */}
                <PanelBody title={ __( 'Background Video', 'agent-theme' ) } initialOpen={ true }>
                    { hasVideo && (
                        <Notice status="info" isDismissible={ false } style={ { marginBottom: '12px' } }>
                            { __( 'Video is active and takes priority over the image.', 'agent-theme' ) }
                        </Notice>
                    ) }
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={ ( media ) => setAttributes( {
                                backgroundVideo: media.url,
                                backgroundVideoId: media.id
                            } ) }
                            allowedTypes={ [ 'video' ] }
                            value={ backgroundVideoId }
                            render={ ( { open } ) => (
                                <div>
                                    { hasVideo && (
                                        <video
                                            src={ backgroundVideo }
                                            style={ { width: '100%', maxHeight: '120px', objectFit: 'cover', marginBottom: '8px', borderRadius: '4px' } }
                                            muted
                                        />
                                    ) }
                                    <Button onClick={ open } variant="secondary">
                                        { hasVideo ? __( 'Change Video', 'agent-theme' ) : __( 'Upload Video', 'agent-theme' ) }
                                    </Button>
                                    { hasVideo && (
                                        <Button
                                            onClick={ () => setAttributes( { backgroundVideo: '', backgroundVideoId: 0 } ) }
                                            variant="link"
                                            isDestructive
                                            style={ { marginLeft: '8px' } }
                                        >
                                            { __( 'Remove', 'agent-theme' ) }
                                        </Button>
                                    ) }
                                </div>
                            ) }
                        />
                    </MediaUploadCheck>
                </PanelBody>

                {/* ── Fallback image ── */}
                <PanelBody title={ __( 'Fallback Background Image', 'agent-theme' ) } initialOpen={ false }>
                    <p style={ { fontSize: '12px', color: '#757575', marginBottom: '8px' } }>
                        { __( 'Shown when no video is set, or as a poster frame while the video loads.', 'agent-theme' ) }
                    </p>
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={ ( media ) => setAttributes( {
                                backgroundImage: media.url,
                                backgroundImageId: media.id,
                                backgroundImageAlt: media.alt || ''
                            } ) }
                            allowedTypes={ [ 'image' ] }
                            value={ backgroundImageId }
                            render={ ( { open } ) => (
                                <div>
                                    { hasImage && (
                                        <img
                                            src={ backgroundImage }
                                            alt={ backgroundImageAlt }
                                            style={ { width: '100%', height: 'auto', maxHeight: '120px', objectFit: 'cover', marginBottom: '8px', borderRadius: '4px' } }
                                        />
                                    ) }
                                    <Button onClick={ open } variant="secondary">
                                        { hasImage ? __( 'Change Image', 'agent-theme' ) : __( 'Select Image', 'agent-theme' ) }
                                    </Button>
                                    { hasImage && (
                                        <Button
                                            onClick={ () => setAttributes( { backgroundImage: '', backgroundImageId: 0 } ) }
                                            variant="link"
                                            isDestructive
                                            style={ { marginLeft: '8px' } }
                                        >
                                            { __( 'Remove', 'agent-theme' ) }
                                        </Button>
                                    ) }
                                </div>
                            ) }
                        />
                    </MediaUploadCheck>
                    { hasImage && (
                        <TextControl
                            label={ __( 'Image Alt Text', 'agent-theme' ) }
                            value={ backgroundImageAlt }
                            onChange={ ( value ) => setAttributes( { backgroundImageAlt: value } ) }
                            style={ { marginTop: '12px' } }
                        />
                    ) }
                </PanelBody>

                {/* ── Overlay + buttons ── */}
                <PanelBody title={ __( 'Overlay & Buttons', 'agent-theme' ) } initialOpen={ false }>
                    <RangeControl
                        label={ __( 'Overlay Opacity (%)', 'agent-theme' ) }
                        value={ overlayOpacity }
                        onChange={ ( value ) => setAttributes( { overlayOpacity: value } ) }
                        min={ 0 }
                        max={ 90 }
                        step={ 5 }
                    />
                    <LinkField
                        label={ __( 'Primary Button URL', 'agent-theme' ) }
                        value={ primaryButtonUrl }
                        onChange={ ( value ) => setAttributes( { primaryButtonUrl: value } ) }
                    />
                    <LinkField
                        label={ __( 'Secondary Button URL', 'agent-theme' ) }
                        value={ secondaryButtonUrl }
                        onChange={ ( value ) => setAttributes( { secondaryButtonUrl: value } ) }
                    />
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                {/* Background — video takes priority */}
                { hasVideo ? (
                    <video
                        src={ backgroundVideo }
                        className="absolute inset-0 w-full h-full object-cover"
                        autoPlay
                        muted
                        loop
                        playsInline
                        aria-hidden="true"
                        poster={ backgroundImage || undefined }
                    />
                ) : hasImage ? (
                    <img
                        src={ backgroundImage }
                        alt={ backgroundImageAlt }
                        className="absolute inset-0 w-full h-full object-cover"
                        aria-hidden="true"
                    />
                ) : (
                    <div className="absolute inset-0 bg-[var(--wp--preset--color--grey-dark)] flex items-center justify-center">
                        <span className="text-[var(--wp--preset--color--grey)] text-sm">
                            { __( 'Upload a video or image in the sidebar', 'agent-theme' ) }
                        </span>
                    </div>
                ) }

                {/* Dark overlay */}
                <div className="absolute inset-0 pointer-events-none" style={ overlayStyle } aria-hidden="true" />

                {/* Content */}
                <div className="hero-landing-content relative z-10 flex items-end h-full pt-[200px]">
                    <div className="w-full px-6 sm:px-8 lg:px-[90px] pb-[106px]">
                        <div className="max-w-[1260px] mx-auto">
                            <div className="flex flex-col gap-8 max-w-[513px]">
                                <div className="flex flex-col gap-3">
                                    <RichText
                                        tagName="h1"
                                        className="text-[var(--wp--preset--color--off-white)] text-[56px] font-bold font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] leading-[1] tracking-[-0.015em] m-0"
                                        value={ heading }
                                        onChange={ ( value ) => setAttributes( { heading: value } ) }
                                        placeholder={ __( 'Enter heading…', 'agent-theme' ) }
                                    />
                                    <RichText
                                        tagName="p"
                                        className="text-[var(--wp--preset--color--grey-light)] text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4] m-0"
                                        value={ description }
                                        onChange={ ( value ) => setAttributes( { description: value } ) }
                                        placeholder={ __( 'Enter description…', 'agent-theme' ) }
                                    />
                                </div>
                                <div className="flex items-center gap-4 flex-wrap">
                                    <div className="bg-[var(--wp--preset--color--orange-accent)] text-[var(--wp--preset--color--white)] px-5 py-[10px] rounded-[4px] cursor-pointer">
                                        <RichText
                                            tagName="span"
                                            className="text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4] whitespace-nowrap"
                                            value={ primaryButtonText }
                                            onChange={ ( value ) => setAttributes( { primaryButtonText: value } ) }
                                            placeholder={ __( 'Primary button…', 'agent-theme' ) }
                                        />
                                    </div>
                                    <div className="bg-[var(--wp--preset--color--text-dark)] text-[var(--wp--preset--color--white)] px-5 py-2 rounded-[4px] cursor-pointer">
                                        <RichText
                                            tagName="span"
                                            className="text-[16px] font-[family-name:var(--wp--preset--font-family--poppins)] leading-[1.4] whitespace-nowrap"
                                            value={ secondaryButtonText }
                                            onChange={ ( value ) => setAttributes( { secondaryButtonText: value } ) }
                                            placeholder={ __( 'Secondary button…', 'agent-theme' ) }
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
