import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RangeControl, SelectControl, TextControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';

const POST_TYPE_OPTIONS = [
    { label: __( 'Posts (Blogg)', 'agent-theme' ),  value: 'post' },
    { label: __( 'News (Nyheter)', 'agent-theme' ), value: 'news' },
];

export default function Edit( { attributes, setAttributes } ) {
    const { postType, postsPerLoad, categoryId, loadMoreText } = attributes;

    const blockProps = useBlockProps( { className: 'news-article-grid-editor' } );

    const categories = useSelect( ( select ) => {
        return select( 'core' ).getEntityRecords( 'taxonomy', 'category', { per_page: -1 } );
    }, [] );

    const categoryOptions = [
        { label: __( '— All categories —', 'agent-theme' ), value: 0 },
        ...( categories || [] ).map( ( c ) => ( { label: c.name, value: c.id } ) ),
    ];

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Grid Settings', 'agent-theme' ) } initialOpen={ true }>

                    <SelectControl
                        label={ __( 'Content type', 'agent-theme' ) }
                        value={ postType }
                        options={ POST_TYPE_OPTIONS }
                        onChange={ ( v ) => setAttributes( { postType: v, categoryId: 0 } ) }
                    />

                    <RangeControl
                        label={ __( 'Posts per load', 'agent-theme' ) }
                        value={ postsPerLoad }
                        onChange={ ( v ) => setAttributes( { postsPerLoad: v } ) }
                        min={ 3 }
                        max={ 12 }
                        step={ 3 }
                    />

                    <SelectControl
                        label={ __( 'Filter by category', 'agent-theme' ) }
                        value={ categoryId }
                        options={ categoryOptions }
                        onChange={ ( v ) => setAttributes( { categoryId: parseInt( v, 10 ) } ) }
                    />

                    <TextControl
                        label={ __( 'Load more text', 'agent-theme' ) }
                        value={ loadMoreText }
                        onChange={ ( v ) => setAttributes( { loadMoreText: v } ) }
                    />

                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                <div className="nag-editor-preview">
                    <p className="nag-editor-label">
                        { __( 'News – Article Grid', 'agent-theme' ) }
                    </p>
                    <p className="nag-editor-meta">
                        <em>{ postType === 'news' ? 'News CPT' : 'Posts' }</em>
                        { ' · ' }
                        { `${ postsPerLoad } ${ __( 'per load', 'agent-theme' ) }` }
                        { categoryId > 0 ? ` · category #${ categoryId }` : ` · ${ __( 'all categories', 'agent-theme' ) }` }
                    </p>
                </div>
            </div>
        </>
    );
}
