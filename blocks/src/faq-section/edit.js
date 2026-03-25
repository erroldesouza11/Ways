import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl, Button } from '@wordpress/components';
import './style.scss';

export default function Edit( { attributes, setAttributes } ) {
    const { eyebrow, heading, faqs } = attributes;

    const updateFaq = ( i, field, value ) => {
        const updated = [ ...faqs ];
        updated[ i ] = { ...updated[ i ], [ field ]: value };
        setAttributes( { faqs: updated } );
    };

    const addFaq = () => setAttributes( {
        faqs: [ ...faqs, { id: Date.now(), question: '', answer: '' } ],
    } );

    const removeFaq = ( i ) => setAttributes( { faqs: faqs.filter( ( _, j ) => j !== i ) } );

    const blockProps = useBlockProps();

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl label={ __( 'Eyebrow', 'agent-theme' ) } value={ eyebrow } onChange={ v => setAttributes( { eyebrow: v } ) } />
                    <TextControl label={ __( 'Heading', 'agent-theme' ) } value={ heading } onChange={ v => setAttributes( { heading: v } ) } />
                </PanelBody>
                { faqs.map( ( faq, i ) => (
                    <PanelBody key={ faq.id } title={ faq.question ? faq.question.slice( 0, 40 ) + '…' : `${ __( 'FAQ', 'agent-theme' ) } ${ i + 1 }` } initialOpen={ false }>
                        <TextareaControl label={ __( 'Question', 'agent-theme' ) } value={ faq.question } onChange={ v => updateFaq( i, 'question', v ) } />
                        <TextareaControl label={ __( 'Answer', 'agent-theme' ) }   value={ faq.answer }   onChange={ v => updateFaq( i, 'answer', v ) } />
                        { faqs.length > 1 && (
                            <Button isDestructive variant="tertiary" onClick={ () => removeFaq( i ) }>
                                { __( 'Remove FAQ', 'agent-theme' ) }
                            </Button>
                        ) }
                    </PanelBody>
                ) ) }
                <div style={ { padding: '8px 16px 16px' } }>
                    <Button variant="secondary" onClick={ addFaq }>+ { __( 'Add FAQ', 'agent-theme' ) }</Button>
                </div>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="faq-inner">
                    <div className="faq-header">
                        <span className="faq-eyebrow">{ eyebrow }</span>
                        <h2 className="faq-heading">{ heading }</h2>
                    </div>
                    <div className="faq-list">
                        { faqs.map( ( faq, i ) => (
                            <div key={ faq.id } className={ `faq-item${ i < faqs.length - 1 ? ' faq-item--bordered' : '' }` }>
                                <div className="faq-question faq-question--editor">
                                    <span>{ faq.question || __( 'Question…', 'agent-theme' ) }</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="faq-chevron"><polyline points="6 9 12 15 18 9" /></svg>
                                </div>
                                <div className="faq-answer faq-answer--preview">
                                    <p>{ faq.answer || __( 'Answer…', 'agent-theme' ) }</p>
                                </div>
                            </div>
                        ) ) }
                    </div>
                </div>
            </section>
        </>
    );
}
