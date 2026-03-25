import { useBlockProps } from '@wordpress/block-editor';

export default function Edit() {
    const blockProps = useBlockProps( { className: 'psb-block psb-editor-placeholder' } );
    return (
        <div { ...blockProps }>
            <div className="psb-editor-notice">
                <span className="dashicons dashicons-sidebar" />
                <p>Post Sidebar — renders dynamically (Popular Articles from Theme Settings · Categories).</p>
            </div>
        </div>
    );
}
