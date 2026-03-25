import { useBlockProps } from '@wordpress/block-editor';
import { HIW_ICON_SVG } from './icons';

export default function save( { attributes } ) {
    const { eyebrow, heading, steps } = attributes;

    return (
        <section { ...useBlockProps.save() }>
            <div className="hiw-inner">
                <div className="hiw-header">
                    <span className="hiw-eyebrow">{ eyebrow }</span>
                    <h2 className="hiw-heading">{ heading }</h2>
                </div>
                <div className="hiw-steps">
                    { steps.map( step => (
                        <div key={ step.id } className="hiw-step">
                            <div className="hiw-step__circle" aria-hidden="true">
                                <span dangerouslySetInnerHTML={ { __html: HIW_ICON_SVG[ step.icon ] || '' } } />
                            </div>
                            <span className="hiw-step__label">{ step.stepLabel }</span>
                            <h3 className="hiw-step__title">{ step.title }</h3>
                            <p className="hiw-step__desc">{ step.description }</p>
                        </div>
                    ) ) }
                </div>
            </div>
        </section>
    );
}
