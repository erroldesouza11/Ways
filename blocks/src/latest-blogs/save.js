import { useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
    // This block uses server-side rendering via render.php
    // The save function returns null to indicate server-side rendering
    const blockProps = useBlockProps.save({
        className: 'latest-blogs-block'
    });

    return (
        <div {...blockProps}>
            {/* Content will be rendered server-side via render.php */}
        </div>
    );
}