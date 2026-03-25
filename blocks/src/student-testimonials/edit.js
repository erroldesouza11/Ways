import { __ } from '@wordpress/i18n';
import {
    useBlockProps,
    InspectorControls,
    MediaUpload,
    MediaUploadCheck
} from '@wordpress/block-editor';
import {
    PanelBody,
    TextControl,
    TextareaControl,
    ToggleControl,
    Button
} from '@wordpress/components';
import { useState, useEffect } from '@wordpress/element';
import './editor.scss';

export default function Edit({ attributes, setAttributes }) {
    const {
        sectionTitle,
        testimonials,
        showNavigation,
        quotesIconUrl
    } = attributes;

    // Auto-sync quotes icon URL from theme assets
    useEffect(() => {
        if ( window.coretrekThemeUrl?.assets ) {
            const url = window.coretrekThemeUrl.assets + '/images/quotes.svg';
            if ( quotesIconUrl !== url ) {
                setAttributes({ quotesIconUrl: url });
            }
        }
    }, []);

    const [activeTestimonial, setActiveTestimonial] = useState(0);

    const blockProps = useBlockProps({
        className: 'student-testimonials-editor'
    });

    const updateTestimonial = (index, field, value) => {
        const newTestimonials = [...testimonials];
        newTestimonials[index] = { ...newTestimonials[index], [field]: value };
        setAttributes({ testimonials: newTestimonials });
    };

    const addTestimonial = () => {
        const newTestimonials = [...testimonials];
        const newId = Math.max(...testimonials.map(t => t.id), 0) + 1;
        newTestimonials.push({
            id: newId,
            quote: 'Add testimonial quote here...',
            name: `Student ${newId}`,
            location: 'Location',
            avatar: '',
            avatarId: 0
        });
        setAttributes({ testimonials: newTestimonials });
    };

    const removeTestimonial = (index) => {
        if (testimonials.length <= 1) return;
        const newTestimonials = testimonials.filter((_, i) => i !== index);
        setAttributes({ testimonials: newTestimonials });
        if (activeTestimonial >= newTestimonials.length) {
            setActiveTestimonial(newTestimonials.length - 1);
        }
    };

    const duplicateTestimonial = (index) => {
        const newTestimonials = [...testimonials];
        const testimonialToClone = { ...testimonials[index] };
        testimonialToClone.id = Math.max(...testimonials.map(t => t.id), 0) + 1;
        testimonialToClone.name = `${testimonialToClone.name} Copy`;
        newTestimonials.splice(index + 1, 0, testimonialToClone);
        setAttributes({ testimonials: newTestimonials });
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Content Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Section Title', 'agent-theme')}
                        value={sectionTitle}
                        onChange={(value) => setAttributes({ sectionTitle: value })}
                    />
                </PanelBody>

                <PanelBody title={__('Slider Settings', 'agent-theme')} initialOpen={true}>
                    <ToggleControl
                        label={__('Show Navigation Arrows', 'agent-theme')}
                        checked={showNavigation}
                        onChange={(value) => setAttributes({ showNavigation: value })}
                    />
                </PanelBody>

                <PanelBody title={__('Testimonials', 'agent-theme')} initialOpen={true}>
                    {testimonials.map((testimonial, index) => (
                        <PanelBody
                            key={testimonial.id}
                            title={testimonial.name || `Testimonial ${index + 1}`}
                            initialOpen={index === activeTestimonial}
                        >
                            <TextareaControl
                                label={__('Quote', 'agent-theme')}
                                value={testimonial.quote}
                                onChange={(value) => updateTestimonial(index, 'quote', value)}
                                rows={4}
                            />
                            <TextControl
                                label={__('Name', 'agent-theme')}
                                value={testimonial.name}
                                onChange={(value) => updateTestimonial(index, 'name', value)}
                            />
                            <TextControl
                                label={__('Location', 'agent-theme')}
                                value={testimonial.location}
                                onChange={(value) => updateTestimonial(index, 'location', value)}
                            />
                            
                            <MediaUploadCheck>
                                <MediaUpload
                                    onSelect={(media) => {
                                        const newTestimonials = [...testimonials];
                                        newTestimonials[index] = { ...newTestimonials[index], avatar: media.url, avatarId: media.id };
                                        setAttributes({ testimonials: newTestimonials });
                                    }}
                                    allowedTypes={['image']}
                                    value={testimonial.avatarId}
                                    render={({ open }) => (
                                        <div className="components-base-control">
                                            <label className="components-base-control__label">
                                                {__('Student Avatar', 'agent-theme')}
                                            </label>
                                            {testimonial.avatar && (
                                                <div style={{ marginBottom: '10px' }}>
                                                    <img
                                                        src={testimonial.avatar}
                                                        alt={testimonial.name}
                                                        style={{
                                                            width: '80px',
                                                            height: '80px',
                                                            objectFit: 'cover',
                                                            borderRadius: '50%',
                                                            border: '2px solid #ddd',
                                                            display: 'block'
                                                        }}
                                                    />
                                                </div>
                                            )}
                                            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                                <Button onClick={open} variant="secondary">
                                                    {testimonial.avatar ? __('Change Avatar', 'agent-theme') : __('Select Avatar', 'agent-theme')}
                                                </Button>
                                                {testimonial.avatar && (
                                                    <Button
                                                        onClick={() => {
                                                            const newTestimonials = [...testimonials];
                                                            newTestimonials[index] = { ...newTestimonials[index], avatar: '', avatarId: 0 };
                                                            setAttributes({ testimonials: newTestimonials });
                                                        }}
                                                        variant="link"
                                                        isDestructive
                                                    >
                                                        {__('Remove', 'agent-theme')}
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                />
                            </MediaUploadCheck>

                            <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
                                <Button
                                    onClick={() => duplicateTestimonial(index)}
                                    variant="secondary"
                                    size="small"
                                >
                                    {__('Duplicate', 'agent-theme')}
                                </Button>
                                {testimonials.length > 1 && (
                                    <Button
                                        onClick={() => removeTestimonial(index)}
                                        variant="secondary"
                                        isDestructive
                                        size="small"
                                    >
                                        {__('Remove', 'agent-theme')}
                                    </Button>
                                )}
                            </div>
                        </PanelBody>
                    ))}
                    
                    <Button onClick={addTestimonial} variant="primary" style={{ marginTop: '10px' }}>
                        {__('Add Testimonial', 'agent-theme')}
                    </Button>
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <section className="w-full py-[72px] px-[90px]" style={{ backgroundColor: 'rgba(229,229,219,0.5)' }}>
                    <div style={{ maxWidth: '1440px', margin: '0 auto' }}>

                        {/* Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                            <h2 style={{ fontFamily: 'var(--wp--preset--font-family--abc-maxi-sharp)', fontSize: '36px', fontWeight: 700, letterSpacing: '-0.015em', color: 'var(--wp--preset--color--text-dark)', margin: 0 }}>
                                {sectionTitle}
                            </h2>
                            {showNavigation && (
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <button
                                        onClick={() => setActiveTestimonial(Math.max(0, activeTestimonial - 1))}
                                        style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid var(--wp--preset--color--grey-light)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                        aria-label="Forrige"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M12.5 15L7.5 10L12.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                    </button>
                                    <button
                                        onClick={() => setActiveTestimonial(Math.min(testimonials.length - 1, activeTestimonial + 1))}
                                        style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid var(--wp--preset--color--grey-light)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                        aria-label="Neste"
                                    >
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Cards preview — show 4 at a time */}
                        <div style={{ display: 'flex', gap: '20px', overflow: 'hidden' }}>
                            {testimonials.slice(activeTestimonial, activeTestimonial + 4).map((t) => (
                                <div key={t.id} style={{ width: 300, minHeight: 260, flexShrink: 0, background: '#fff', borderRadius: 8, padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 0 8px rgba(0,0,0,0.06)' }}>
                                    <p style={{ fontFamily: 'var(--wp--preset--font-family--poppins)', fontSize: 16, fontWeight: 400, lineHeight: 1.4, color: 'var(--wp--preset--color--text-gray)', margin: '0 0 24px' }}>
                                        {t.quote}
                                    </p>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', background: 'var(--wp--preset--color--grey-light)', flexShrink: 0 }}>
                                                {t.avatar
                                                    ? <img src={t.avatar} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 600 }}>{t.name?.charAt(0)}</div>
                                                }
                                            </div>
                                            <div>
                                                <p style={{ fontFamily: 'var(--wp--preset--font-family--poppins)', fontSize: 14, fontWeight: 600, color: 'var(--wp--preset--color--text-dark)', margin: 0 }}>{t.name}</p>
                                                <p style={{ fontFamily: 'var(--wp--preset--font-family--poppins)', fontSize: 12, color: 'var(--wp--preset--color--text-gray)', margin: 0 }}>{t.location}</p>
                                            </div>
                                        </div>
                                        <svg width="52" height="44" viewBox="0 0 52 44" fill="none"><path d="M0 44V26.4C0 11.8133 8.53333 3.41333 25.6 1.21333L27.2 5.01333C19.6267 6.61333 15.84 10.72 15.84 17.3333H24V44H0ZM28 44V26.4C28 11.8133 36.5333 3.41333 53.6 1.21333L55.2 5.01333C47.6267 6.61333 43.84 10.72 43.84 17.3333H52V44H28Z" fill="#E2E628" fillOpacity="0.2"/></svg>
                                    </div>
                                </div>
                            ))}
                        </div>

                    </div>
                </section>
            </div>
        </>
    );
}