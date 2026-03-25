import { useBlockProps } from '@wordpress/block-editor';

export default function Edit() {
    const blockProps = useBlockProps( { className: 'pah-block pah-editor-placeholder' } );
    return (
        <div { ...blockProps }>
            <div className="pah-editor-notice">
                <span className="dashicons dashicons-format-image" />
                <p>Post Article Header — renders dynamically on the front end (breadcrumb · category · title · author meta · hero image).</p>
            </div>
        </div>
    );
}
