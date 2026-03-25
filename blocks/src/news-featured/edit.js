import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, SelectControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';

const POST_TYPE_OPTIONS = [
    { label: __( 'Posts (Blogg)', 'agent-theme' ),  value: 'post' },
    { label: __( 'News (Nyheter)', 'agent-theme' ), value: 'news' },
];

export default function Edit( { attributes, setAttributes } ) {
    const { postType, sectionTitle, viewAllText, viewAllUrl, selectedPostId, readMoreText } = attributes;

    const blockProps = useBlockProps( { className: 'news-featured-editor' } );

    // Reload list whenever postType changes.
    const items = useSelect(
        ( select ) => {
            return select( 'core' ).getEntityRecords( 'postType', postType, {
                per_page: 50,
                status:   'publish',
                _fields:  'id,title',
            } );
        },
        [ postType ]
    );

    const itemOptions = [
        { label: __( '— Latest (auto) —', 'agent-theme' ), value: 0 },
        ...( items || [] ).map( ( p ) => ( {
            label: p.title?.rendered || `#${ p.id }`,
            value: p.id,
        } ) ),
    ];

    const selectedItem = ( items || [] ).find( ( p ) => p.id === selectedPostId );

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Featured Article', 'agent-theme' ) } initialOpen={ true }>

                    {/* Step 1 — content type */}
                    <SelectControl
                        label={ __( 'Content type', 'agent-theme' ) }
                        value={ postType }
                        options={ POST_TYPE_OPTIONS }
                        onChange={ ( v ) => setAttributes( { postType: v, selectedPostId: 0 } ) }
                    />

                    {/* Step 2 — specific item */}
                    <SelectControl
                        label={ postType === 'news'
                            ? __( 'Select news article', 'agent-theme' )
                            : __( 'Select blog post', 'agent-theme' ) }
                        value={ selectedPostId }
                        options={ itemOptions }
                        onChange={ ( v ) => setAttributes( { selectedPostId: parseInt( v, 10 ) } ) }
                    />

                </PanelBody>

                <PanelBody title={ __( 'Labels', 'agent-theme' ) } initialOpen={ false }>
                    <TextControl
                        label={ __( 'Section title', 'agent-theme' ) }
                        value={ sectionTitle }
                        onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                    />
                    <TextControl
                        label={ __( 'View all text', 'agent-theme' ) }
                        value={ viewAllText }
                        onChange={ ( v ) => setAttributes( { viewAllText: v } ) }
                    />
                    <TextControl
                        label={ __( 'View all URL', 'agent-theme' ) }
                        value={ viewAllUrl }
                        onChange={ ( v ) => setAttributes( { viewAllUrl: v } ) }
                    />
                    <TextControl
                        label={ __( 'Read more text', 'agent-theme' ) }
                        value={ readMoreText }
                        onChange={ ( v ) => setAttributes( { readMoreText: v } ) }
                    />
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                <div className="nf-editor-preview">
                    <p className="nf-editor-label">
                        { __( 'News – Featured Article', 'agent-theme' ) }
                        { ' · ' }
                        <em>{ postType === 'news' ? 'News CPT' : 'Post' }</em>
                    </p>
                    <p className="nf-editor-post">
                        { selectedPostId > 0 && selectedItem
                            ? selectedItem.title?.rendered
                            : __( 'Will display the latest published item.', 'agent-theme' ) }
                    </p>
                </div>
            </div>
        </>
    );
}
