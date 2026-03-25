import { useBlockProps, RichText } from '@wordpress/block-editor';
import { ICON_SVG_STRINGS } from './icons';

export default function save( { attributes } ) {
    const { features } = attributes;
    const blockProps = useBlockProps.save();

    return (
        <section { ...blockProps }>
            <div className="fl-inner">
                <div className="fl-grid">
                    { features.map( ( feature ) => (
                        <div key={ feature.id } className="fl-card">
                            <div
                                className="fl-icon"
                                dangerouslySetInnerHTML={ { __html: ICON_SVG_STRINGS[ feature.icon ] || ICON_SVG_STRINGS.info } }
                            />
                            <RichText.Content tagName="h3" className="fl-title" value={ feature.title } />
                            <RichText.Content tagName="p" className="fl-desc" value={ feature.description } />
                        </div>
                    ) ) }
                </div>
            </div>
        </section>
    );
}
