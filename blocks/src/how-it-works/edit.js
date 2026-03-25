import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl, SelectControl, Button } from '@wordpress/components';
import { HIW_ICON_MAP, HIW_ICON_OPTIONS } from './icons';
import './style.scss';

export default function Edit( { attributes, setAttributes } ) {
    const { eyebrow, heading, steps } = attributes;

    const updateStep = ( i, field, value ) => {
        const updated = [ ...steps ];
        updated[ i ] = { ...updated[ i ], [ field ]: value };
        setAttributes( { steps: updated } );
    };

    const addStep = () => setAttributes( {
        steps: [ ...steps, { id: Date.now(), icon: 'star', stepLabel: `Step ${ steps.length + 1 }`, title: '', description: '' } ],
    } );

    const removeStep = ( i ) => setAttributes( { steps: steps.filter( ( _, j ) => j !== i ) } );

    const blockProps = useBlockProps();

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl label={ __( 'Eyebrow', 'agent-theme' ) } value={ eyebrow } onChange={ v => setAttributes( { eyebrow: v } ) } />
                    <TextControl label={ __( 'Heading', 'agent-theme' ) } value={ heading } onChange={ v => setAttributes( { heading: v } ) } />
                </PanelBody>
                { steps.map( ( step, i ) => (
                    <PanelBody key={ step.id } title={ step.title || `${ __( 'Step', 'agent-theme' ) } ${ i + 1 }` } initialOpen={ i === 0 }>
                        <SelectControl label={ __( 'Icon', 'agent-theme' ) } value={ step.icon } options={ HIW_ICON_OPTIONS } onChange={ v => updateStep( i, 'icon', v ) } />
                        <TextControl label={ __( 'Step label', 'agent-theme' ) }  value={ step.stepLabel }   onChange={ v => updateStep( i, 'stepLabel', v ) } />
                        <TextControl label={ __( 'Title', 'agent-theme' ) }        value={ step.title }       onChange={ v => updateStep( i, 'title', v ) } />
                        <TextareaControl label={ __( 'Description', 'agent-theme' ) } value={ step.description } onChange={ v => updateStep( i, 'description', v ) } />
                        { steps.length > 1 && (
                            <Button isDestructive variant="tertiary" onClick={ () => removeStep( i ) }>
                                { __( 'Remove step', 'agent-theme' ) }
                            </Button>
                        ) }
                    </PanelBody>
                ) ) }
                <div style={ { padding: '8px 16px 16px' } }>
                    <Button variant="secondary" onClick={ addStep }>+ { __( 'Add step', 'agent-theme' ) }</Button>
                </div>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="hiw-inner">
                    <div className="hiw-header">
                        <span className="hiw-eyebrow">{ eyebrow }</span>
                        <h2 className="hiw-heading">{ heading }</h2>
                    </div>
                    <div className="hiw-steps">
                        { steps.map( step => {
                            const IconComp = HIW_ICON_MAP[ step.icon ];
                            return (
                                <div key={ step.id } className="hiw-step">
                                    <div className="hiw-step__circle" aria-hidden="true">
                                        { IconComp ? <IconComp /> : null }
                                    </div>
                                    <span className="hiw-step__label">{ step.stepLabel }</span>
                                    <h3 className="hiw-step__title">{ step.title || __( 'Step title…', 'agent-theme' ) }</h3>
                                    <p className="hiw-step__desc">{ step.description || __( 'Description…', 'agent-theme' ) }</p>
                                </div>
                            );
                        } ) }
                    </div>
                </div>
            </section>
        </>
    );
}
