import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    RichText,
    MediaUpload,
    MediaUploadCheck
} from '@wordpress/block-editor';
import { PanelBody, TextControl, Button } from '@wordpress/components';
import LinkField from '../components/LinkField';
import { useEffect } from '@wordpress/element';

export default function Edit({ attributes, setAttributes }) {
    const { eyebrow, heading, description, buttonText, buttonUrl, image, imageId, imageAlt, watermarkUrl } = attributes;

    // Always sync watermark URL to the orange variant
    useEffect(() => {
        if ( window.coretrekThemeUrl?.assets ) {
            const orangeUrl = window.coretrekThemeUrl.assets + '/images/Ways-W-Orange.svg';
            if ( watermarkUrl !== orangeUrl ) {
                setAttributes({ watermarkUrl: orangeUrl });
            }
        }
    }, []);

    const blockProps = useBlockProps({
        className: 'relative w-full bg-[var(--wp--preset--color--beige-light)] overflow-hidden'
    });

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Eyebrow Text', 'agent-theme')}
                        value={eyebrow}
                        onChange={(value) => setAttributes({ eyebrow: value })}
                    />
                    <LinkField
                        label={__('Button URL', 'agent-theme')}
                        value={buttonUrl}
                        onChange={(value) => setAttributes({ buttonUrl: value })}
                    />
                    <TextControl
                        label={__('Image Alt Text', 'agent-theme')}
                        value={imageAlt}
                        onChange={(value) => setAttributes({ imageAlt: value })}
                    />
                </PanelBody>

                <PanelBody title={__('Background Image', 'agent-theme')} initialOpen={true}>
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={(media) => {
                                setAttributes({
                                    image: media.url,
                                    imageId: media.id,
                                    imageAlt: media.alt || imageAlt
                                });
                            }}
                            allowedTypes={['image']}
                            value={imageId}
                            render={({ open }) => (
                                <div className="components-base-control">
                                    {image && (
                                        <img
                                            src={image}
                                            alt={imageAlt}
                                            style={{
                                                width: '100%',
                                                height: 'auto',
                                                marginBottom: '10px',
                                                maxHeight: '200px',
                                                objectFit: 'cover',
                                                borderRadius: '8px'
                                            }}
                                        />
                                    )}
                                    <Button onClick={open} variant="secondary">
                                        {image ? __('Change Image', 'agent-theme') : __('Select Image', 'agent-theme')}
                                    </Button>
                                    {image && (
                                        <Button
                                            onClick={() => setAttributes({ image: '', imageId: 0 })}
                                            variant="link"
                                            isDestructive
                                            style={{ marginLeft: '10px' }}
                                        >
                                            {__('Remove', 'agent-theme')}
                                        </Button>
                                    )}
                                </div>
                            )}
                        />
                    </MediaUploadCheck>
                </PanelBody>
            </InspectorControls>

            <section {...blockProps}>
                {/* Ways-W watermark — bottom-right, partially cropped */}
                <div className="absolute bottom-0 right-0 pointer-events-none overflow-hidden" aria-hidden="true">
                    { watermarkUrl && (
                        <img src={watermarkUrl} alt="" width="374" height="374" style={{ opacity: 0.2, display: 'block' }} />
                    )}
                </div>

                {/* Content row — same structure as save.js */}
                <div className="relative z-10 max-w-[1260px] mx-auto py-12  flex flex-col lg:flex-row gap-12 lg:gap-[106px] w-full">

                    {/* Left Column: Content */}
                    <div className="flex flex-col gap-4 lg:gap-12 w-full lg:max-w-[427px] lg:flex-shrink-0">

                        <div className="flex flex-col gap-2">
                            <RichText
                                tagName="p"
                                className="text-[var(--wp--preset--color--orange-accent)] text-[16px] leading-[22.4px] font-[family-name:var(--wp--preset--font-family--poppins)] m-0"
                                value={eyebrow}
                                onChange={(value) => setAttributes({ eyebrow: value })}
                                placeholder={__('Enter eyebrow text...', 'agent-theme')}
                            />
                            <RichText
                                tagName="h2"
                                className="text-[var(--wp--preset--color--text-dark)] text-[28px] sm:text-[32px] lg:text-[36px] lg:leading-[39.6px] font-bold font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] m-0"
                                value={heading}
                                onChange={(value) => setAttributes({ heading: value })}
                                placeholder={__('Enter heading...', 'agent-theme')}
                            />
                        </div>

                        <RichText
                            tagName="p"
                            className="text-[var(--wp--preset--color--text-gray)] text-[14px] leading-[21px] font-[family-name:var(--wp--preset--font-family--poppins)] m-0"
                            value={description}
                            onChange={(value) => setAttributes({ description: value })}
                            placeholder={__('Enter description...', 'agent-theme')}
                        />

                        <div className="bg-[var(--wp--preset--color--orange-accent)] text-[var(--wp--preset--color--off-white)] px-5 py-[10px] rounded-[4px] inline-flex items-center justify-center gap-5 w-fit">
                            <RichText
                                tagName="span"
                                className="text-[16px] leading-[22.4px] font-[family-name:var(--wp--preset--font-family--poppins)]"
                                value={buttonText}
                                onChange={(value) => setAttributes({ buttonText: value })}
                                placeholder={__('Button text...', 'agent-theme')}
                            />
                        </div>
                    </div>

                    {/* Right Column: Image */}
                    <div className="w-full lg:flex-1 h-[300px] sm:h-[400px] lg:h-[440px]">
                        {image ? (
                            <img
                                src={image}
                                alt={imageAlt}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <p className="text-gray-500">{__('Select an image', 'agent-theme')}</p>
                            </div>
                        )}
                    </div>

                </div>
            </section>
        </>
    );
}
