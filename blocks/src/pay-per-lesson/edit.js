import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, RichText } from '@wordpress/block-editor';
import { PanelBody, TextControl, Button } from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const { sectionLabel, sectionTitle, col1Label, col2Label, col3Label, rows } = attributes;
    const blockProps = useBlockProps();

    const updateRow = ( index, field, value ) => {
        const updated = [ ...rows ];
        updated[ index ] = { ...updated[ index ], [ field ]: value };
        setAttributes( { rows: updated } );
    };

    const addRow = () => {
        setAttributes( {
            rows: [ ...rows, { id: Date.now(), name: __( 'Service', 'agent-theme' ), duration: '', price: '' } ],
        } );
    };

    const removeRow = ( index ) => {
        setAttributes( { rows: rows.filter( ( _, i ) => i !== index ) } );
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section Header', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl label={ __( 'Eyebrow', 'agent-theme' ) } value={ sectionLabel } onChange={ v => setAttributes( { sectionLabel: v } ) } />
                    <TextControl label={ __( 'Heading', 'agent-theme' ) } value={ sectionTitle } onChange={ v => setAttributes( { sectionTitle: v } ) } />
                </PanelBody>
                <PanelBody title={ __( 'Column Labels', 'agent-theme' ) } initialOpen={ false }>
                    <TextControl label={ __( 'Col 1 — Service', 'agent-theme' ) } value={ col1Label } onChange={ v => setAttributes( { col1Label: v } ) } />
                    <TextControl label={ __( 'Col 2 — Duration', 'agent-theme' ) } value={ col2Label } onChange={ v => setAttributes( { col2Label: v } ) } />
                    <TextControl label={ __( 'Col 3 — Price', 'agent-theme' ) } value={ col3Label } onChange={ v => setAttributes( { col3Label: v } ) } />
                </PanelBody>
                <PanelBody title={ __( 'Rows', 'agent-theme' ) } initialOpen={ true }>
                    { rows.map( ( row, i ) => (
                        <div key={ row.id } style={ { borderBottom: '1px solid #e0e0e0', paddingBottom: 12, marginBottom: 12 } }>
                            <TextControl label={ `${ col1Label } ${ i + 1 }` } value={ row.name } onChange={ v => updateRow( i, 'name', v ) } />
                            <TextControl label={ col2Label } value={ row.duration } onChange={ v => updateRow( i, 'duration', v ) } placeholder="e.g. 45 min" />
                            <TextControl label={ col3Label } value={ row.price } onChange={ v => updateRow( i, 'price', v ) } placeholder="e.g. 850 kr" />
                            <Button isDestructive variant="tertiary" onClick={ () => removeRow( i ) }>{ __( 'Remove row', 'agent-theme' ) }</Button>
                        </div>
                    ) ) }
                    <Button variant="primary" onClick={ addRow }>+ { __( 'Add row', 'agent-theme' ) }</Button>
                </PanelBody>
            </InspectorControls>

            <section { ...blockProps }>
                <div className="ppl-inner">
                    <div className="ppl-header">
                        <RichText tagName="span" className="ppl-eyebrow" value={ sectionLabel } onChange={ v => setAttributes( { sectionLabel: v } ) } placeholder={ __( 'Eyebrow…', 'agent-theme' ) } />
                        <RichText tagName="h2" className="ppl-heading" value={ sectionTitle } onChange={ v => setAttributes( { sectionTitle: v } ) } placeholder={ __( 'Heading…', 'agent-theme' ) } />
                    </div>
                    <div className="ppl-table-wrap">
                        <div className="ppl-thead">
                            <div className="ppl-th ppl-col-service">{ col1Label }</div>
                            <div className="ppl-th ppl-col-duration">{ col2Label }</div>
                            <div className="ppl-th ppl-col-price">{ col3Label }</div>
                        </div>
                        { rows.map( ( row, i ) => (
                            <div key={ row.id } className={ `ppl-row${ i % 2 !== 0 ? ' ppl-row--even' : '' }` }>
                                <div className="ppl-cell-service ppl-col-service">{ row.name }</div>
                                <div className="ppl-cell-duration ppl-col-duration">{ row.duration }</div>
                                <div className="ppl-cell-price ppl-col-price">{ row.price }</div>
                            </div>
                        ) ) }
                    </div>
                </div>
            </section>
        </>
    );
}
