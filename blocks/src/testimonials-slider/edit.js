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
    ToggleControl,
    Button
} from '@wordpress/components';
import { useState } from '@wordpress/element';
import './editor.scss';

export default function Edit({ attributes, setAttributes }) {
    const {
        sectionTitle,
        mainTitle,
        slides,
        showNavigation
    } = attributes;

    const [activeSlide, setActiveSlide] = useState(0);
    const [openPanels, setOpenPanels] = useState({ 0: true });

    const blockProps = useBlockProps({
        className: 'instructors-slider-editor'
    });

    const updateSlide = (index, field, value) => {
        const newSlides = [...slides];
        newSlides[index] = { ...newSlides[index], [field]: value };
        setAttributes({ slides: newSlides });
    };

    const addSlide = () => {
        const newSlides = [...slides];
        const newId = Math.max(...slides.map(s => s.id), 0) + 1;
        newSlides.push({
            id: newId,
            name: `Instructor ${newId}`,
            specialty: 'Driving Specialist',
            description: 'Add instructor description here...',
            image: '',
            imageId: 0
        });
        setAttributes({ slides: newSlides });
    };

    const removeSlide = (index) => {
        if (slides.length <= 1) return;
        const newSlides = slides.filter((_, i) => i !== index);
        setAttributes({ slides: newSlides });
        if (activeSlide >= newSlides.length) {
            setActiveSlide(newSlides.length - 1);
        }
    };

    const duplicateSlide = (index) => {
        const newSlides = [...slides];
        const slideToClone = { ...slides[index] };
        slideToClone.id = Math.max(...slides.map(s => s.id), 0) + 1;
        slideToClone.name = `${slideToClone.name} Copy`;
        newSlides.splice(index + 1, 0, slideToClone);
        setAttributes({ slides: newSlides });
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Content Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Section Title', 'agent-theme')}
                        value={sectionTitle}
                        onChange={(value) => setAttributes({ sectionTitle: value })}
                        help={__('Orange text above main title', 'agent-theme')}
                    />
                    <TextControl
                        label={__('Main Title', 'agent-theme')}
                        value={mainTitle}
                        onChange={(value) => setAttributes({ mainTitle: value })}
                    />
                </PanelBody>

                <PanelBody title={__('Slider Settings', 'agent-theme')} initialOpen={true}>
                    <ToggleControl
                        label={__('Show Navigation Arrows', 'agent-theme')}
                        checked={showNavigation}
                        onChange={(value) => setAttributes({ showNavigation: value })}
                    />
                </PanelBody>

                <PanelBody title={__('Instructors', 'agent-theme')} initialOpen={true}>
                    {slides.map((slide, index) => (
                        <PanelBody
                            key={slide.id}
                            title={slide.name || `Instructor ${index + 1}`}
                            opened={!!openPanels[index]}
                            onToggle={(isOpen) => {
                                setOpenPanels(prev => ({ ...prev, [index]: isOpen }));
                                if (isOpen) setActiveSlide(index);
                            }}
                        >
                            <TextControl
                                label={__('Name', 'agent-theme')}
                                value={slide.name}
                                onChange={(value) => updateSlide(index, 'name', value)}
                            />
                            <TextControl
                                label={__('Specialty', 'agent-theme')}
                                value={slide.specialty}
                                onChange={(value) => updateSlide(index, 'specialty', value)}
                            />
                            <TextControl
                                label={__('Description', 'agent-theme')}
                                value={slide.description}
                                onChange={(value) => updateSlide(index, 'description', value)}
                                help={__('Brief description of the instructor', 'agent-theme')}
                            />
                            
                            <MediaUploadCheck>
                            <MediaUpload
                                onSelect={(media) => {
                                    const newSlides = [...slides];
                                    newSlides[index] = { ...newSlides[index], image: media.url, imageId: media.id };
                                    setAttributes({ slides: newSlides });
                                }}
                                allowedTypes={['image']}
                                value={slide.imageId}
                                render={({ open }) => (
                                    <div className="components-base-control">
                                        <label className="components-base-control__label">
                                            {__('Instructor Image', 'agent-theme')}
                                        </label>
                                        {slide.image && (
                                            <div style={{ marginBottom: '10px' }}>
                                                <img 
                                                    src={slide.image} 
                                                    alt={slide.name}
                                                    style={{ 
                                                        width: '100%', 
                                                        height: '200px', 
                                                        objectFit: 'cover',
                                                        borderRadius: '8px',
                                                        border: '2px solid #ddd',
                                                        display: 'block'
                                                    }}
                                                />
                                            </div>
                                        )}
                                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                            <Button onClick={open} variant="secondary">
                                                {slide.image ? __('Change Image', 'agent-theme') : __('Select Image', 'agent-theme')}
                                            </Button>
                                            {slide.image && (
                                                <Button
                                                    onClick={() => {
                                                        const newSlides = [...slides];
                                                        newSlides[index] = { ...newSlides[index], image: '', imageId: 0 };
                                                        setAttributes({ slides: newSlides });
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
                                    onClick={() => duplicateSlide(index)}
                                    variant="secondary"
                                    size="small"
                                >
                                    {__('Duplicate', 'agent-theme')}
                                </Button>
                                {slides.length > 1 && (
                                    <Button
                                        onClick={() => removeSlide(index)}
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
                    
                    <Button onClick={addSlide} variant="primary" style={{ marginTop: '10px' }}>
                        {__('Add Instructor', 'agent-theme')}
                    </Button>
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <div className="instructors-section-preview">
                    {/* Left Side - Image */}
                    <div className="instructors-image-preview">
                        {slides[activeSlide] && slides[activeSlide].image ? (
                            <img
                                src={slides[activeSlide].image}
                                alt={slides[activeSlide].name || ''}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            />
                        ) : (
                            <div className="placeholder-image">
                                <span>{slides[activeSlide]?.name || 'Instructor Image'}</span>
                            </div>
                        )}
                    </div>
                    
                    {/* Right Side - Content */}
                    <div className="instructors-content-preview">
                        <div className="instructors-header-preview">
                            <p className="instructors-subtitle-preview">{sectionTitle}</p>
                            <h2 className="instructors-title-preview">{mainTitle}</h2>
                        </div>
                        
                        {slides[activeSlide] && (
                            <div className="instructor-content-preview">
                                <h3 className="instructor-name">{slides[activeSlide].name}</h3>
                                <p className="instructor-specialty">{slides[activeSlide].specialty}</p>
                                <p className="instructor-description">{slides[activeSlide].description}</p>
                            </div>
                        )}
                        
                        {/* Navigation Preview */}
                        {showNavigation && (
                            <div className="instructors-navigation-preview">
                                <button
                                    onClick={() => setActiveSlide(activeSlide > 0 ? activeSlide - 1 : slides.length - 1)}
                                    className="nav-btn"
                                >
                                    <svg width="35" height="35" viewBox="0 0 35 35" fill="none">
                                        <path d="M22 8.75L13.125 17.5L22 26.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                                <button
                                    onClick={() => setActiveSlide(activeSlide < slides.length - 1 ? activeSlide + 1 : 0)}
                                    className="nav-btn"
                                >
                                    <svg width="35" height="35" viewBox="0 0 35 35" fill="none">
                                        <path d="M13 8.75L21.875 17.5L13 26.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                </button>
                            </div>
                        )}
                        
                        {/* Slide Counter */}
                        <div className="slide-counter" style={{ 
                            marginTop: '20px', 
                            fontSize: '14px', 
                            color: '#999',
                            textAlign: 'left'
                        }}>
                            {activeSlide + 1} / {slides.length}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}