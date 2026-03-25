import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    MediaUpload,
    MediaUploadCheck,
    ColorPalette
} from '@wordpress/block-editor';
import {
    PanelBody,
    TextControl,
    ToggleControl,
    Button
} from '@wordpress/components';
import LinkField from '../components/LinkField';
import { useEffect } from '@wordpress/element';
import './editor.scss';

export default function Edit({ attributes, setAttributes }) {
    const {
        mainHeading,
        subHeading,
        ctaText,
        ctaUrl,
        uspItems,
        backgroundColor,
        backgroundPattern,
        watermarkUrl
    } = attributes;

    // Auto-set watermark URL from theme assets on first load
    useEffect(() => {
        if ( ! watermarkUrl && window.coretrekThemeUrl?.assets ) {
            setAttributes({ watermarkUrl: window.coretrekThemeUrl.assets + '/images/Ways-W-Gray.svg' });
        }
    }, []);

    const blockProps = useBlockProps({
        className: 'usp-block-editor'
    });

    const updateUspItem = (index, field, value) => {
        const newItems = [...uspItems];
        newItems[index] = { ...newItems[index], [field]: value };
        setAttributes({ uspItems: newItems });
    };

    const addUspItem = () => {
        const newId = Math.max(...uspItems.map(i => i.id), 0) + 1;
        setAttributes({
            uspItems: [
                ...uspItems,
                { id: newId, title: `USP Item ${newId}`, iconImage: '', iconImageId: 0, iconAlt: '' }
            ]
        });
    };

    const removeUspItem = (index) => {
        if (uspItems.length <= 1) return;
        setAttributes({ uspItems: uspItems.filter((_, i) => i !== index) });
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('USP Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Main Heading', 'agent-theme')}
                        value={mainHeading}
                        onChange={(value) => setAttributes({ mainHeading: value })}
                    />
                    <TextControl
                        label={__('Sub Heading', 'agent-theme')}
                        value={subHeading}
                        onChange={(value) => setAttributes({ subHeading: value })}
                    />
                    <TextControl
                        label={__('CTA Button Text', 'agent-theme')}
                        value={ctaText}
                        onChange={(value) => setAttributes({ ctaText: value })}
                    />
                    <LinkField
                        label={__('CTA Button URL', 'agent-theme')}
                        value={ctaUrl}
                        onChange={(value) => setAttributes({ ctaUrl: value })}
                    />
                </PanelBody>

                <PanelBody title={__('Background', 'agent-theme')} initialOpen={false}>
                    <div className="components-base-control">
                        <label className="components-base-control__label">
                            {__('Background Color', 'agent-theme')}
                        </label>
                        <ColorPalette
                            value={backgroundColor}
                            onChange={(value) => setAttributes({ backgroundColor: value || '#EA580C' })}
                        />
                    </div>
                    <ToggleControl
                        label={__('Show Background Pattern', 'agent-theme')}
                        checked={backgroundPattern}
                        onChange={(value) => setAttributes({ backgroundPattern: value })}
                    />
                </PanelBody>

                <PanelBody title={__('USP Items', 'agent-theme')} initialOpen={true}>
                    {uspItems.map((item, index) => (
                        <PanelBody
                            key={item.id}
                            title={item.title || `USP ${index + 1}`}
                            initialOpen={false}
                        >
                            <TextControl
                                label={__('Title', 'agent-theme')}
                                value={item.title}
                                onChange={(value) => updateUspItem(index, 'title', value)}
                            />

                            {/* Icon image uploader */}
                            <div className="components-base-control" style={{ marginBottom: '16px' }}>
                                <label className="components-base-control__label" style={{ display: 'block', marginBottom: '8px' }}>
                                    {__('Icon Image', 'agent-theme')}
                                </label>
                                {item.iconImage && (
                                    <div style={{ marginBottom: '8px' }}>
                                        <img
                                            src={item.iconImage}
                                            alt={item.iconAlt || ''}
                                            style={{ width: '80px', height: '80px', objectFit: 'contain', display: 'block' }}
                                        />
                                    </div>
                                )}
                                <MediaUploadCheck>
                                    <MediaUpload
                                        onSelect={(media) => {
                                            const newItems = [...uspItems];
                                            newItems[index] = { ...newItems[index], iconImage: media.url, iconImageId: media.id, iconAlt: media.alt || '' };
                                            setAttributes({ uspItems: newItems });
                                        }}
                                        allowedTypes={['image']}
                                        value={item.iconImageId}
                                        render={({ open }) => (
                                            <Button onClick={open} variant="secondary" style={{ marginRight: '8px' }}>
                                                {item.iconImage ? __('Change Icon', 'agent-theme') : __('Upload Icon', 'agent-theme')}
                                            </Button>
                                        )}
                                    />
                                </MediaUploadCheck>
                                {item.iconImage && (
                                    <Button
                                        onClick={() => {
                                            const newItems = [...uspItems];
                                            newItems[index] = { ...newItems[index], iconImage: '', iconImageId: 0, iconAlt: '' };
                                            setAttributes({ uspItems: newItems });
                                        }}
                                        variant="link"
                                        isDestructive
                                    >
                                        {__('Remove Icon', 'agent-theme')}
                                    </Button>
                                )}
                            </div>

                            <TextControl
                                label={__('Icon Alt Text', 'agent-theme')}
                                value={item.iconAlt}
                                onChange={(value) => updateUspItem(index, 'iconAlt', value)}
                                help={__('Describe the icon for screen readers. Leave empty if decorative.', 'agent-theme')}
                            />

                            {uspItems.length > 1 && (
                                <Button
                                    onClick={() => removeUspItem(index)}
                                    variant="secondary"
                                    isDestructive
                                    style={{ marginTop: '10px' }}
                                >
                                    {__('Remove USP', 'agent-theme')}
                                </Button>
                            )}
                        </PanelBody>
                    ))}

                    <Button onClick={addUspItem} variant="primary" style={{ marginTop: '10px' }}>
                        {__('Add USP Item', 'agent-theme')}
                    </Button>
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <section
                    className="usp-preview p-8 rounded-lg text-white relative overflow-hidden"
                    style={{ backgroundColor }}
                >
                    {backgroundPattern && (
                        <div className="absolute top-0 right-0 pointer-events-none overflow-hidden" aria-hidden="true">
                            { watermarkUrl && (
                                <img src={watermarkUrl} alt="" width="320" height="320" style={{ opacity: 0.12, display: 'block' }} />
                            )}
                        </div>
                    )}

                    <div className="relative z-10 max-w-6xl mx-auto">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-12 gap-8">
                            <div className="flex-1">
                                <h2 className="text-4xl font-bold mb-4 leading-tight">{mainHeading}</h2>
                                <p className="text-lg opacity-90 mb-0">{subHeading}</p>
                            </div>
                            <div className="flex-shrink-0">
                                <button className="bg-[var(--wp--preset--color--text-dark)] text-white px-6 py-3 rounded font-medium">
                                    {ctaText}
                                </button>
                            </div>
                        </div>

                        {/* USP Items */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {uspItems.map((item) => (
                                <div key={item.id} className="flex flex-col items-start">
                                    <div className="mb-4">
                                        {item.iconImage ? (
                                            <img
                                                src={item.iconImage}
                                                alt={item.iconAlt || ''}
                                                style={{ width: '80px', height: '80px', objectFit: 'contain', display: 'block' }}
                                            />
                                        ) : (
                                            <div style={{ width: '80px', height: '80px', background: 'rgba(255,255,255,0.2)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)', textAlign: 'center', padding: '4px' }}>
                                                    {__('No image', 'agent-theme')}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-white font-medium leading-relaxed m-0">{item.title}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
