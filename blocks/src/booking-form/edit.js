import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, TextControl, TextareaControl, SelectControl, Button } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import './style.scss';

const ICON_OPTIONS = [
    { label: 'Car',       value: 'car'       },
    { label: 'Truck',     value: 'truck'      },
    { label: 'Book Open', value: 'book-open'  },
    { label: 'Users',     value: 'users'      },
    { label: 'Star',      value: 'star'       },
    { label: 'Info',      value: 'info'       },
    { label: 'Clock',     value: 'clock'      },
    { label: 'Award',     value: 'award'      },
];

const ICON_SVG = {
    'car':       '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v5h-2"/><circle cx="7.5" cy="17.5" r="2.5"/><path d="M15 17H9"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
    'truck':     '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    'book-open': '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    'users':     '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    'star':      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    'info':      '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    'clock':     '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    'award':     '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>',
};

export default function Edit( { attributes, setAttributes } ) {
    const {
        step1Heading, step1Subheading, step3Heading, step3Subheading,
        policyText, submitText, confirmNote, emailRecipient, lessonTypes,
    } = attributes;

    const updateLesson = ( i, field, value ) => {
        const updated = [ ...lessonTypes ];
        updated[ i ] = { ...updated[ i ], [ field ]: value };
        setAttributes( { lessonTypes: updated } );
    };

    const addLesson = () => setAttributes( {
        lessonTypes: [ ...lessonTypes, { id: Date.now(), icon: 'car', title: '', description: '', categorySlug: '', price: '' } ],
    } );

    const removeLesson = ( i ) => setAttributes( { lessonTypes: lessonTypes.filter( ( _, j ) => j !== i ) } );

    // Fetch course_category terms for the category dropdown
    const courseCategories = useSelect( ( select ) => {
        return select( 'core' ).getEntityRecords( 'taxonomy', 'course_category', {
            per_page: 100,
            hide_empty: false,
        } );
    }, [] );

    const categoryOptions = [
        { label: __( '— Select category —', 'agent-theme' ), value: '' },
        ...( courseCategories || [] ).map( ( cat ) => ( {
            label: cat.name,
            value: cat.slug,
        } ) ),
    ];

    const blockProps = useBlockProps();

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Step 1 Text', 'agent-theme' ) } initialOpen={ true }>
                    <TextareaControl label={ __( 'Heading', 'agent-theme' ) }    value={ step1Heading }    onChange={ v => setAttributes( { step1Heading: v } ) } />
                    <TextareaControl label={ __( 'Subheading', 'agent-theme' ) } value={ step1Subheading } onChange={ v => setAttributes( { step1Subheading: v } ) } />
                </PanelBody>
                <PanelBody title={ __( 'Step 3 Text', 'agent-theme' ) } initialOpen={ false }>
                    <TextControl    label={ __( 'Heading', 'agent-theme' ) }    value={ step3Heading }    onChange={ v => setAttributes( { step3Heading: v } ) } />
                    <TextareaControl label={ __( 'Subheading', 'agent-theme' ) } value={ step3Subheading } onChange={ v => setAttributes( { step3Subheading: v } ) } />
                    <TextareaControl label={ __( 'Policy text', 'agent-theme' ) }   value={ policyText }   onChange={ v => setAttributes( { policyText: v } ) } />
                    <TextControl    label={ __( 'Submit button', 'agent-theme' ) }   value={ submitText }    onChange={ v => setAttributes( { submitText: v } ) } />
                    <TextareaControl label={ __( 'Confirm note', 'agent-theme' ) }  value={ confirmNote }   onChange={ v => setAttributes( { confirmNote: v } ) } />
                    <TextControl    label={ __( 'Email recipient', 'agent-theme' ) } value={ emailRecipient } onChange={ v => setAttributes( { emailRecipient: v } ) } help={ __( 'Leave blank to use admin email', 'agent-theme' ) } />
                </PanelBody>
                { lessonTypes.map( ( lt, i ) => (
                    <PanelBody key={ lt.id } title={ lt.title || `${ __( 'Lesson Type', 'agent-theme' ) } ${ i + 1 }` } initialOpen={ false }>
                        <SelectControl  label={ __( 'Icon', 'agent-theme' ) }          value={ lt.icon }         options={ ICON_OPTIONS }  onChange={ v => updateLesson( i, 'icon', v ) } />
                        <TextControl    label={ __( 'Title', 'agent-theme' ) }          value={ lt.title }        onChange={ v => updateLesson( i, 'title', v ) } />
                        <TextareaControl label={ __( 'Description', 'agent-theme' ) }  value={ lt.description }  onChange={ v => updateLesson( i, 'description', v ) } />
                        <TextControl    label={ __( 'Price', 'agent-theme' ) }          value={ lt.price }        onChange={ v => updateLesson( i, 'price', v ) } help={ __( 'Shown in booking summary', 'agent-theme' ) } />
                        <SelectControl
                            label={ __( 'Course category', 'agent-theme' ) }
                            value={ lt.categorySlug }
                            options={ categoryOptions }
                            onChange={ ( v ) => updateLesson( i, 'categorySlug', v ) }
                            help={ courseCategories === null
                                ? __( 'Loading categories…', 'agent-theme' )
                                : __( 'Filters the booking calendar by this category.', 'agent-theme' ) }
                        />
                        { lessonTypes.length > 1 && (
                            <Button isDestructive variant="tertiary" onClick={ () => removeLesson( i ) }>
                                { __( 'Remove', 'agent-theme' ) }
                            </Button>
                        ) }
                    </PanelBody>
                ) ) }
                <div style={ { padding: '8px 16px 16px' } }>
                    <Button variant="secondary" onClick={ addLesson }>+ { __( 'Add lesson type', 'agent-theme' ) }</Button>
                </div>
            </InspectorControls>

            <div { ...blockProps }>
                { /* Step bar preview */ }
                <div className="bk-stepbar">
                    <div className="bk-stepbar__inner">
                        { [ ['STEP 1','Choose Lesson Type'], ['STEP 2','Pick a Date & Time'], ['STEP 3','Confirm & Book'] ].map( ( [tag, label], i ) => (
                            <div key={ i } className={ `bk-step${ i === 0 ? ' bk-step--active' : '' }` }>
                                <div className="bk-step__circle">{ i + 1 }</div>
                                <div className="bk-step__texts">
                                    <span className="bk-step__tag">{ tag }</span>
                                    <span className="bk-step__label">{ label }</span>
                                </div>
                                { i < 2 && <div className="bk-step__connector" /> }
                            </div>
                        ) ) }
                    </div>
                </div>

                { /* Step 1 canvas preview */ }
                <div className="bk-section bk-section--white">
                    <div className="bk-inner">
                        <div className="bk-s1-header">
                            <h2 className="bk-s1-heading">{ step1Heading }</h2>
                            <p className="bk-s1-sub">{ step1Subheading }</p>
                        </div>
                        <div className="bk-lesson-grid">
                            { lessonTypes.map( lt => (
                                <div key={ lt.id } className="bk-lesson-card">
                                    <div className="bk-lesson-card__icon-wrap">
                                        <span dangerouslySetInnerHTML={ { __html: ICON_SVG[ lt.icon ] || ICON_SVG.car } } />
                                    </div>
                                    <div className="bk-lesson-card__texts">
                                        <span className="bk-lesson-card__title">{ lt.title || __( 'Lesson title…', 'agent-theme' ) }</span>
                                        <span className="bk-lesson-card__desc">{ lt.description || __( 'Description…', 'agent-theme' ) }</span>
                                    </div>
                                </div>
                            ) ) }
                        </div>
                        <div className="bk-editor-note">
                            { __( 'Step 2 (calendar) and Step 3 (contact form) render on the frontend.', 'agent-theme' ) }
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
