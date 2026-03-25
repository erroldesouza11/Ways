import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save( { attributes } ) {
    const { sectionLabel, sectionTitle, features } = attributes;

    const blockProps = useBlockProps.save( { className: 'caf-block' } );

    return (
        <div { ...blockProps }>
            <div className="caf-inner">
                <div className="caf-header">
                    <RichText.Content
                        tagName="span"
                        className="caf-eyebrow"
                        value={ sectionLabel }
                    />
                    <RichText.Content
                        tagName="h2"
                        className="caf-heading"
                        value={ sectionTitle }
                    />
                </div>

                <div className="caf-grid">
                    { features.map( ( feat ) => (
                        <div key={ feat.id } className="caf-card">
                            <div className="caf-icon-wrap">
                                { feat.iconUrl && (
                                    <img
                                        src={ feat.iconUrl }
                                        alt=""
                                        aria-hidden="true"
                                        width="28"
                                        height="28"
                                        loading="lazy"
                                    />
                                ) }
                            </div>
                            <RichText.Content
                                tagName="h3"
                                className="caf-card-title"
                                value={ feat.title }
                            />
                            <RichText.Content
                                tagName="p"
                                className="caf-card-desc"
                                value={ feat.description }
                            />
                        </div>
                    ) ) }
                </div>
            </div>
        </div>
    );
}
