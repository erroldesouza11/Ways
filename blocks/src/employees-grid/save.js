import { useBlockProps, RichText } from '@wordpress/block-editor';

const IconCar = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 16H9m10 0h3v-3.15a1 1 0 00-.84-.99L16 11l-2.7-3.6a1 1 0 00-.8-.4H5.24a2 2 0 00-1.8 1.1l-.8 1.6A6 6 0 002 12.42V16h2"/>
        <circle cx="6.5" cy="16.5" r="2.5"/>
        <circle cx="16.5" cy="16.5" r="2.5"/>
    </svg>
);

const IconPhone = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 8.09a16 16 0 006 6l1.27-.73a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 15.92z"/>
    </svg>
);

export default function save( { attributes } ) {
    const { sectionLabel, sectionTitle, sectionDesc, employees } = attributes;

    const blockProps = useBlockProps.save( { className: 'eg-block' } );

    return (
        <div { ...blockProps }>
            <div className="eg-inner">

                { /* Section header */ }
                <div className="eg-header">
                    <div className="eg-header-left">
                        <RichText.Content
                            tagName="span"
                            className="eg-eyebrow"
                            value={ sectionLabel }
                        />
                        <RichText.Content
                            tagName="h2"
                            className="eg-heading"
                            value={ sectionTitle }
                        />
                    </div>
                    <RichText.Content
                        tagName="p"
                        className="eg-header-desc"
                        value={ sectionDesc }
                    />
                </div>

                { /* Employee grid */ }
                <div className="eg-grid">
                    { employees.map( ( emp ) => (
                        <div key={ emp.id } className="eg-card">

                            { /* Photo */ }
                            <div className="eg-card-photo">
                                { emp.photoUrl
                                    ? <img src={ emp.photoUrl } alt={ emp.name } loading="lazy" />
                                    : <div className="eg-photo-placeholder" aria-hidden="true"></div>
                                }
                            </div>

                            { /* Info */ }
                            <div className="eg-card-info">
                                <RichText.Content
                                    tagName="h3"
                                    className="eg-emp-name"
                                    value={ emp.name }
                                />
                                <RichText.Content
                                    tagName="p"
                                    className="eg-emp-role"
                                    value={ emp.role }
                                />
                                <RichText.Content
                                    tagName="p"
                                    className="eg-emp-bio"
                                    value={ emp.bio }
                                />
                                { ( emp.carText || emp.phoneText ) && (
                                    <div className="eg-emp-details">
                                        { emp.carText && (
                                            <div className="eg-detail">
                                                <span className="eg-detail-icon"><IconCar /></span>
                                                <span className="eg-detail-text">{ emp.carText }</span>
                                            </div>
                                        ) }
                                        { emp.phoneText && (
                                            <div className="eg-detail">
                                                <span className="eg-detail-icon"><IconPhone /></span>
                                                <span className="eg-detail-text">{ emp.phoneText }</span>
                                            </div>
                                        ) }
                                    </div>
                                ) }
                            </div>

                        </div>
                    ) ) }
                </div>

            </div>
        </div>
    );
}
