import { useBlockProps, RichText } from '@wordpress/block-editor';

export default function save( { attributes } ) {
    const { sectionLabel, sectionTitle, col1Label, col2Label, col3Label, rows } = attributes;
    const blockProps = useBlockProps.save();

    return (
        <section { ...blockProps }>
            <div className="ppl-inner">

                <div className="ppl-header">
                    <RichText.Content tagName="span" className="ppl-eyebrow" value={ sectionLabel } />
                    <RichText.Content tagName="h2" className="ppl-heading" value={ sectionTitle } />
                </div>

                <div className="ppl-table-wrap" role="table" aria-label={ sectionTitle }>
                    <div className="ppl-thead" role="row">
                        <div className="ppl-th ppl-col-service" role="columnheader">{ col1Label }</div>
                        <div className="ppl-th ppl-col-duration" role="columnheader">{ col2Label }</div>
                        <div className="ppl-th ppl-col-price" role="columnheader">{ col3Label }</div>
                    </div>
                    { rows.map( ( row ) => (
                        <div key={ row.id } className="ppl-row" role="row">
                            <div className="ppl-cell-service ppl-col-service" role="cell">{ row.name }</div>
                            <div className="ppl-cell-duration ppl-col-duration" role="cell">{ row.duration }</div>
                            <div className="ppl-cell-price ppl-col-price" role="cell">{ row.price }</div>
                        </div>
                    ) ) }
                </div>

            </div>
        </section>
    );
}
