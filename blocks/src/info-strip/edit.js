import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl, SelectControl, Button } from '@wordpress/components';
import { STRIP_ICON_MAP, STRIP_ICON_OPTIONS } from './icons';
import './style.scss';

export default function Edit( { attributes, setAttributes } ) {
    const { strips } = attributes;

    const updateStrip = ( i, field, value ) => {
        const updated = [ ...strips ];
        updated[ i ] = { ...updated[ i ], [ field ]: value };
        setAttributes( { strips: updated } );
    };

    const addStrip = () => setAttributes( {
        strips: [ ...strips, { id: Date.now(), icon: 'info', title: '', description: '' } ],
    } );

    const removeStrip = ( i ) => setAttributes( {
        strips: strips.filter( ( _, j ) => j !== i ),
    } );

    const blockProps = useBlockProps();

    return (
        <>
            <InspectorControls>
                { strips.map( ( strip, i ) => (
                    <PanelBody key={ strip.id } title={ `${ __( 'Strip', 'agent-theme' ) } ${ i + 1 }` } initialOpen={ i === 0 }>
                        <SelectControl
                            label={ __( 'Icon', 'agent-theme' ) }
                            value={ strip.icon }
                            options={ STRIP_ICON_OPTIONS }
                            onChange={ v => updateStrip( i, 'icon', v ) }
                        />
                        <TextControl
                            label={ __( 'Title', 'agent-theme' ) }
                            value={ strip.title }
                            onChange={ v => updateStrip( i, 'title', v ) }
                        />
                        <TextareaControl
                            label={ __( 'Description', 'agent-theme' ) }
                            value={ strip.description }
                            onChange={ v => updateStrip( i, 'description', v ) }
                        />
                        { strips.length > 1 && (
                            <Button isDestructive variant="tertiary" onClick={ () => removeStrip( i ) }>
                                { __( 'Remove strip', 'agent-theme' ) }
                            </Button>
                        ) }
                    </PanelBody>
                ) ) }
                <div style={ { padding: '8px 16px 16px' } }>
                    <Button variant="secondary" onClick={ addStrip }>
                        + { __( 'Add strip', 'agent-theme' ) }
                    </Button>
                </div>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="is-inner">
                    { strips.map( ( strip, i ) => {
                        const IconComponent = STRIP_ICON_MAP[ strip.icon ];
                        return (
                            <div key={ strip.id } className={ `is-col${ i < strips.length - 1 ? ' is-col--bordered' : '' }` }>
                                <div className="is-icon" aria-hidden="true">
                                    { IconComponent ? <IconComponent /> : null }
                                </div>
                                <div className="is-texts">
                                    <span className="is-title">{ strip.title || __( 'Title…', 'agent-theme' ) }</span>
                                    <span className="is-desc">{ strip.description || __( 'Description…', 'agent-theme' ) }</span>
                                </div>
                            </div>
                        );
                    } ) }
                </div>
            </section>
        </>
    );
}
