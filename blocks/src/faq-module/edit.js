import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    RichText,
    MediaUpload,
    MediaUploadCheck
} from '@wordpress/block-editor';
import {
    PanelBody,
    TextControl,
    TextareaControl,
    Button
} from '@wordpress/components';
import LinkField from '../components/LinkField';
import { useState, useEffect } from '@wordpress/element';
import './editor.scss';

export default function Edit({ attributes, setAttributes }) {
    const {
        sectionTitle,
        faqItems,
        ctaText,
        ctaUrl,
        sideImage,
        sideImageId,
        sideImageAlt,
        watermarkUrl
    } = attributes;

    // Always sync watermark URL to the orange variant
    useEffect(() => {
        if ( window.coretrekThemeUrl?.assets ) {
            const orangeUrl = window.coretrekThemeUrl.assets + '/images/Ways-W-Orange.svg';
            if ( watermarkUrl !== orangeUrl ) {
                setAttributes({ watermarkUrl: orangeUrl });
            }
        }
    }, []);

    const [openIndex, setOpenIndex] = useState(
        faqItems.findIndex(i => i.isOpen) ?? 0
    );

    const blockProps = useBlockProps({ className: 'faq-module-editor' });

    const updateItem = (index, field, value) => {
        const updated = [...faqItems];
        updated[index] = { ...updated[index], [field]: value };
        setAttributes({ faqItems: updated });
    };

    const addItem = () => {
        const newId = Math.max(...faqItems.map(i => i.id), 0) + 1;
        setAttributes({
            faqItems: [...faqItems, {
                id: newId,
                question: `Spørsmål ${newId}`,
                answer: 'Svar her...',
                isOpen: false
            }]
        });
    };

    const removeItem = (index) => {
        if (faqItems.length <= 1) return;
        setAttributes({ faqItems: faqItems.filter((_, i) => i !== index) });
    };

    const chevron = (
        <svg width="18" height="10" viewBox="0 0 18 10" fill="none">
            <path d="M1 1L9 9L17 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
    );

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('FAQ Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Section Title', 'agent-theme')}
                        value={sectionTitle}
                        onChange={v => setAttributes({ sectionTitle: v })}
                    />
                    <TextControl
                        label={__('CTA Text', 'agent-theme')}
                        value={ctaText}
                        onChange={v => setAttributes({ ctaText: v })}
                    />
                    <LinkField
                        label={__('CTA URL', 'agent-theme')}
                        value={ctaUrl}
                        onChange={v => setAttributes({ ctaUrl: v })}
                    />
                </PanelBody>

                <PanelBody title={__('Side Image', 'agent-theme')} initialOpen={false}>
                    <MediaUploadCheck>
                        <MediaUpload
                            onSelect={media => setAttributes({
                                sideImage: media.url,
                                sideImageId: media.id,
                                sideImageAlt: media.alt || ''
                            })}
                            allowedTypes={['image']}
                            value={sideImageId}
                            render={({ open }) => (
                                <>
                                    {sideImage && (
                                        <img src={sideImage} alt={sideImageAlt}
                                            style={{ width: '100%', height: 'auto', marginBottom: 8, maxHeight: 160, objectFit: 'cover' }}
                                        />
                                    )}
                                    <Button onClick={open} variant="secondary">
                                        {sideImage ? __('Change Image', 'agent-theme') : __('Select Image', 'agent-theme')}
                                    </Button>
                                    {sideImage && (
                                        <Button onClick={() => setAttributes({ sideImage: '', sideImageId: 0 })}
                                            variant="link" isDestructive style={{ marginLeft: 8 }}>
                                            {__('Remove', 'agent-theme')}
                                        </Button>
                                    )}
                                </>
                            )}
                        />
                    </MediaUploadCheck>
                    <TextControl
                        label={__('Alt Text', 'agent-theme')}
                        value={sideImageAlt}
                        onChange={v => setAttributes({ sideImageAlt: v })}
                        style={{ marginTop: 8 }}
                    />
                </PanelBody>

                <PanelBody title={__('FAQ Items', 'agent-theme')} initialOpen={true}>
                    {faqItems.map((item, index) => (
                        <PanelBody key={item.id} title={item.question || `FAQ ${index + 1}`} initialOpen={false}>
                            <TextControl
                                label={__('Question', 'agent-theme')}
                                value={item.question}
                                onChange={v => updateItem(index, 'question', v)}
                            />
                            <TextareaControl
                                label={__('Answer', 'agent-theme')}
                                value={item.answer}
                                onChange={v => updateItem(index, 'answer', v)}
                                rows={3}
                            />
                            {faqItems.length > 1 && (
                                <Button onClick={() => removeItem(index)} variant="secondary" isDestructive>
                                    {__('Remove', 'agent-theme')}
                                </Button>
                            )}
                        </PanelBody>
                    ))}
                    <Button onClick={addItem} variant="primary" style={{ marginTop: 8 }}>
                        {__('Add FAQ Item', 'agent-theme')}
                    </Button>
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <section className="relative w-full bg-white overflow-hidden">
                    <div className="faq-inner">

                        {/* Left column */}
                        <div className="faq-left">
                            <RichText
                                tagName="h2"
                                className="faq-heading font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)]"
                                value={sectionTitle}
                                onChange={v => setAttributes({ sectionTitle: v })}
                                placeholder={__('Ofte stilte spørsmål', 'agent-theme')}
                            />

                            <ul className="faq-list">
                                {faqItems.map((item, index) => (
                                    <li key={item.id}
                                        className={`faq-item${openIndex === index ? ' is-open' : ''}`}
                                    >
                                        <button
                                            className="faq-question font-[family-name:var(--wp--preset--font-family--poppins)]"
                                            onClick={() => setOpenIndex(openIndex === index ? -1 : index)}
                                        >
                                            <span className="faq-question-text">{item.question}</span>
                                            <span className="faq-chevron">{chevron}</span>
                                        </button>
                                        {openIndex === index && (
                                            <div className="faq-answer" style={{ maxHeight: '200px', paddingBottom: '16px' }}>
                                                <p className="faq-answer-text font-[family-name:var(--wp--preset--font-family--poppins)]">
                                                    {item.answer}
                                                </p>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ul>

                            <a href={ctaUrl} className="faq-cta font-[family-name:var(--wp--preset--font-family--poppins)]">
                                {ctaText}
                            </a>
                        </div>

                        {/* Right column */}
                        <div className="faq-right">
                            {sideImage ? (
                                <img src={sideImage} alt={sideImageAlt} className="faq-image" />
                            ) : (
                                <div style={{
                                    width: '100%', height: 470, background: '#f0f0f0',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: '#999', fontSize: 14
                                }}>
                                    {__('Select an image in the sidebar', 'agent-theme')}
                                </div>
                            )}
                        </div>

                    </div>
                </section>
            </div>
        </>
    );
}
