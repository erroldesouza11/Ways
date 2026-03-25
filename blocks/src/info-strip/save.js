import { useBlockProps } from '@wordpress/block-editor';
import { STRIP_ICON_SVG } from './icons';

export default function save( { attributes } ) {
    const { strips } = attributes;

    return (
        <section { ...useBlockProps.save() }>
            <div className="is-inner">
                { strips.map( ( strip, i ) => (
                    <div key={ strip.id } className={ `is-col${ i < strips.length - 1 ? ' is-col--bordered' : '' }` }>
                        <div
                            className="is-icon"
                            aria-hidden="true"
                            dangerouslySetInnerHTML={ { __html: STRIP_ICON_SVG[ strip.icon ] || '' } }
                        />
                        <div className="is-texts">
                            <span className="is-title">{ strip.title }</span>
                            <span className="is-desc">{ strip.description }</span>
                        </div>
                    </div>
                ) ) }
            </div>
        </section>
    );
}
