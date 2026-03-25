import { useBlockProps } from '@wordpress/block-editor';

const ChevronIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="faq-chevron">
        <polyline points="6 9 12 15 18 9" />
    </svg>
);

export default function save( { attributes } ) {
    const { eyebrow, heading, faqs } = attributes;

    return (
        <section { ...useBlockProps.save() }>
            <div className="faq-inner">
                <div className="faq-header">
                    <span className="faq-eyebrow">{ eyebrow }</span>
                    <h2 className="faq-heading">{ heading }</h2>
                </div>
                <div className="faq-list" data-faq-list>
                    { faqs.map( ( faq, i ) => (
                        <div key={ faq.id } className={ `faq-item${ i < faqs.length - 1 ? ' faq-item--bordered' : '' }` } data-faq-item>
                            <button
                                type="button"
                                className="faq-question"
                                aria-expanded="false"
                                data-faq-trigger
                            >
                                <span>{ faq.question }</span>
                                <ChevronIcon />
                            </button>
                            <div className="faq-answer" data-faq-answer hidden>
                                <p>{ faq.answer }</p>
                            </div>
                        </div>
                    ) ) }
                </div>
            </div>
        </section>
    );
}
