import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, RangeControl, ToggleControl, SelectControl } from '@wordpress/components';
import LinkField from '../components/LinkField';
import { useSelect } from '@wordpress/data';
import { useState, useEffect } from '@wordpress/element';
import './editor.scss';

export default function Edit({ attributes, setAttributes }) {
    const { 
        sectionTitle, 
        mainTitle, 
        ctaText, 
        ctaUrl, 
        numberOfCourses, 
        courseCategory, 
        showExcerpt, 
        showPrice, 
        showDuration, 
        buttonText 
    } = attributes;

    const [courses, setCourses] = useState([]);

    // Get course categories for the select control
    const { courseCategories } = useSelect((select) => {
        return {
            courseCategories: select('core').getEntityRecords('taxonomy', 'course_category') || []
        };
    });

    // Fetch courses based on settings
    const { coursePosts } = useSelect((select) => {
        const query = {
            per_page: numberOfCourses,
            status: 'publish'
        };
        
        if (courseCategory) {
            query.course_category = courseCategory;
        }

        return {
            coursePosts: select('core').getEntityRecords('postType', 'course', query) || []
        };
    }, [numberOfCourses, courseCategory]);

    useEffect(() => {
        if (coursePosts) {
            setCourses(coursePosts);
        }
    }, [coursePosts]);

    const blockProps = useBlockProps({
        className: 'course-cards-editor'
    });

    // Create category options for select control
    const categoryOptions = [
        { label: __('All Categories', 'agent-theme'), value: '' },
        ...courseCategories.map(category => ({
            label: category.name,
            value: category.id.toString()
        }))
    ];

    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Content Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Section Title', 'agent-theme')}
                        value={sectionTitle}
                        onChange={(value) => setAttributes({ sectionTitle: value })}
                        help={__('Small orange text above main title', 'agent-theme')}
                    />
                    <TextControl
                        label={__('Main Title', 'agent-theme')}
                        value={mainTitle}
                        onChange={(value) => setAttributes({ mainTitle: value })}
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

                <PanelBody title={__('Course Settings', 'agent-theme')} initialOpen={true}>
                    <RangeControl
                        label={__('Number of Courses', 'agent-theme')}
                        value={numberOfCourses}
                        onChange={(value) => setAttributes({ numberOfCourses: value })}
                        min={1}
                        max={12}
                    />
                    <SelectControl
                        label={__('Course Category', 'agent-theme')}
                        value={courseCategory}
                        options={categoryOptions}
                        onChange={(value) => setAttributes({ courseCategory: value })}
                        help={__('Filter courses by category', 'agent-theme')}
                    />
                </PanelBody>

                <PanelBody title={__('Display Settings', 'agent-theme')} initialOpen={false}>
                    <ToggleControl
                        label={__('Show Excerpt', 'agent-theme')}
                        checked={showExcerpt}
                        onChange={(value) => setAttributes({ showExcerpt: value })}
                    />
                    <ToggleControl
                        label={__('Show Price', 'agent-theme')}
                        checked={showPrice}
                        onChange={(value) => setAttributes({ showPrice: value })}
                    />
                    <TextControl
                        label={__('Button Text', 'agent-theme')}
                        value={buttonText}
                        onChange={(value) => setAttributes({ buttonText: value })}
                    />
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <section className="course-section">
                    {/* Header */}
                    <div className="course-header">
                        <div className="course-header-content">
                            <p className="course-subtitle">{sectionTitle}</p>
                            <h2 className="course-title">{mainTitle}</h2>
                        </div>
                        <div className="course-cta-button">
                            <span className="course-cta-text">{ctaText}</span>
                        </div>
                    </div>
                    
                    {/* Course Grid */}
                    <div className="course-grid">
                        {courses.length > 0 ? (
                            courses.map((course) => (
                                <article key={course.id} className="course-card">
                                    <div className="course-image">
                                        {course.featured_media ? (
                                            <img 
                                                src={course._embedded?.['wp:featuredmedia']?.[0]?.source_url || 'https://via.placeholder.com/300x209'} 
                                                alt={course.title.rendered}
                                            />
                                        ) : (
                                            <div className="placeholder-image">
                                                <span>No Image</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="course-content">
                                        <div className="course-text">
                                            <h3 className="course-card-title">{course.title.rendered}</h3>
                                            {showExcerpt && course.excerpt && (
                                                <p className="course-description" 
                                                   dangerouslySetInnerHTML={{ __html: course.excerpt.rendered }} />
                                            )}
                                        </div>
                                        <div className="course-footer">
                                            <div className="course-price-area">
                                                {showPrice && course.meta?._course_price && (
                                                    <>
                                                        <div className="course-price-label">starter fra</div>
                                                        <div className="course-price">{course.meta._course_price}</div>
                                                    </>
                                                )}
                                            </div>
                                            <div className="course-button">
                                                <span className="course-button-text">{buttonText}</span>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))
                        ) : (
                            <div className="no-courses-message">
                                <p>{__('No courses found. Please create some courses first.', 'agent-theme')}</p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </>
    );
}