import { useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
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
    
    const blockProps = useBlockProps.save({
        className: 'course-cards-block'
    });
    
    return (
        <div {...blockProps}>
            <section 
                className="course-section"
                data-course-cards
                data-number-of-courses={numberOfCourses}
                data-course-category={courseCategory}
                data-show-excerpt={showExcerpt}
                data-show-price={showPrice}
                data-show-duration={showDuration}
                data-button-text={buttonText}
            >
                <div className="course-inner">
                    {/* Header */}
                    <div className="course-header">
                        <div className="course-header-content">
                            <p className="course-subtitle">{sectionTitle}</p>
                            <h2 className="course-title">{mainTitle}</h2>
                        </div>
                        {ctaText && (
                            <a href={ctaUrl} className="course-cta-button">
                                <span className="course-cta-text">{ctaText}</span>
                            </a>
                        )}
                    </div>
                    
                    {/* Course Grid - Will be populated by PHP render callback */}
                    <div className="course-grid" data-courses-container>
                        {/* Courses will be loaded here via PHP */}
                    </div>
                </div>
            </section>
        </div>
    );
}