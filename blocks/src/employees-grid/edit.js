import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, RichText, MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { PanelBody, TextControl, Button } from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
    const { sectionLabel, sectionTitle, sectionDesc, employees } = attributes;

    const blockProps = useBlockProps( { className: 'eg-block' } );

    const updateEmp = ( index, field, value ) => {
        const updated = [ ...employees ];
        updated[ index ] = { ...updated[ index ], [ field ]: value };
        setAttributes( { employees: updated } );
    };

    // Both photoUrl + photoId must be set in one call — two separate updateEmp
    // calls would close over the same stale employees reference and the second
    // would overwrite the first, leaving photoUrl empty.
    const updateEmpPhoto = ( index, url, id ) => {
        const updated = [ ...employees ];
        updated[ index ] = { ...updated[ index ], photoUrl: url, photoId: id };
        setAttributes( { employees: updated } );
    };

    const addEmployee = () => {
        setAttributes( {
            employees: [
                ...employees,
                {
                    id:        Date.now(),
                    photoUrl:  '',
                    photoId:   0,
                    name:      __( 'New Employee', 'agent-theme' ),
                    role:      __( 'Trafikklærer', 'agent-theme' ),
                    bio:       __( 'A short bio about this instructor.', 'agent-theme' ),
                    carText:   '',
                    phoneText: '',
                },
            ],
        } );
    };

    const removeEmployee = ( index ) => {
        setAttributes( { employees: employees.filter( ( _, i ) => i !== index ) } );
    };

    return (
        <>
            <InspectorControls>
                <PanelBody title={ __( 'Section Labels', 'agent-theme' ) } initialOpen={ true }>
                    <TextControl
                        label={ __( 'Eyebrow label', 'agent-theme' ) }
                        value={ sectionLabel }
                        onChange={ ( v ) => setAttributes( { sectionLabel: v } ) }
                    />
                    <TextControl
                        label={ __( 'Section heading', 'agent-theme' ) }
                        value={ sectionTitle }
                        onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                    />
                    <TextControl
                        label={ __( 'Header description (right)', 'agent-theme' ) }
                        value={ sectionDesc }
                        onChange={ ( v ) => setAttributes( { sectionDesc: v } ) }
                        help={ __( 'Appears bottom-right of the header row.', 'agent-theme' ) }
                    />
                </PanelBody>

                { employees.map( ( emp, i ) => (
                    <PanelBody
                        key={ emp.id }
                        title={ emp.name || `${ __( 'Employee', 'agent-theme' ) } ${ i + 1 }` }
                        initialOpen={ false }
                    >
                        <MediaUploadCheck>
                            <MediaUpload
                                onSelect={ ( media ) => updateEmpPhoto( i, media.url, media.id ) }
                                allowedTypes={ [ 'image' ] }
                                value={ emp.photoId }
                                render={ ( { open } ) => (
                                    <div style={ { marginBottom: '12px' } }>
                                        { emp.photoUrl && (
                                            <img
                                                src={ emp.photoUrl }
                                                alt=""
                                                style={ { width: '100%', height: 120, objectFit: 'cover', borderRadius: 4, display: 'block', marginBottom: 6 } }
                                            />
                                        ) }
                                        <Button variant="secondary" onClick={ open }>
                                            { emp.photoUrl
                                                ? __( 'Change photo', 'agent-theme' )
                                                : __( 'Upload photo', 'agent-theme' ) }
                                        </Button>
                                    </div>
                                ) }
                            />
                        </MediaUploadCheck>

                        <TextControl
                            label={ __( 'Car / vehicle info', 'agent-theme' ) }
                            value={ emp.carText }
                            onChange={ ( v ) => updateEmp( i, 'carText', v ) }
                            placeholder="e.g. Automatic — Toyota Yaris"
                        />
                        <TextControl
                            label={ __( 'Phone number', 'agent-theme' ) }
                            value={ emp.phoneText }
                            onChange={ ( v ) => updateEmp( i, 'phoneText', v ) }
                            placeholder="+47 900 00 000"
                        />
                        <Button
                            isDestructive
                            variant="tertiary"
                            onClick={ () => removeEmployee( i ) }
                            style={ { marginTop: 4 } }
                        >
                            { __( 'Remove employee', 'agent-theme' ) }
                        </Button>
                    </PanelBody>
                ) ) }

                <PanelBody title={ __( 'Add Employee', 'agent-theme' ) } initialOpen={ false }>
                    <Button variant="primary" onClick={ addEmployee }>
                        + { __( 'Add new employee', 'agent-theme' ) }
                    </Button>
                </PanelBody>
            </InspectorControls>

            <div { ...blockProps }>
                <div className="eg-inner">

                    { /* Section header */ }
                    <div className="eg-header">
                        <div className="eg-header-left">
                            <RichText
                                tagName="span"
                                className="eg-eyebrow"
                                value={ sectionLabel }
                                onChange={ ( v ) => setAttributes( { sectionLabel: v } ) }
                                placeholder={ __( 'Eyebrow label…', 'agent-theme' ) }
                            />
                            <RichText
                                tagName="h2"
                                className="eg-heading"
                                value={ sectionTitle }
                                onChange={ ( v ) => setAttributes( { sectionTitle: v } ) }
                                placeholder={ __( 'Section heading…', 'agent-theme' ) }
                            />
                        </div>
                        <RichText
                            tagName="p"
                            className="eg-header-desc"
                            value={ sectionDesc }
                            onChange={ ( v ) => setAttributes( { sectionDesc: v } ) }
                            placeholder={ __( 'Header description…', 'agent-theme' ) }
                        />
                    </div>

                    { /* Employee grid */ }
                    <div className="eg-grid">
                        { employees.map( ( emp, i ) => (
                            <div key={ emp.id } className="eg-card">

                                { /* Photo — image always visible; Button is the upload trigger */ }
                                <div className="eg-card-photo">
                                    { emp.photoUrl
                                        ? <img src={ emp.photoUrl } alt="" style={ { width: '100%', height: '100%', objectFit: 'cover', display: 'block' } } />
                                        : <div className="eg-photo-placeholder" />
                                    }
                                </div>
                                <MediaUploadCheck>
                                    <MediaUpload
                                        onSelect={ ( media ) => updateEmpPhoto( i, media.url, media.id ) }
                                        allowedTypes={ [ 'image' ] }
                                        value={ emp.photoId }
                                        render={ ( { open } ) => (
                                            <Button
                                                variant="secondary"
                                                onClick={ open }
                                                style={ { width: '100%', marginBottom: '8px' } }
                                            >
                                                { emp.photoUrl
                                                    ? __( 'Change photo', 'agent-theme' )
                                                    : __( '+ Upload photo', 'agent-theme' ) }
                                            </Button>
                                        ) }
                                    />
                                </MediaUploadCheck>

                                { /* Info */ }
                                <div className="eg-card-info">
                                    <RichText
                                        tagName="h3"
                                        className="eg-emp-name"
                                        value={ emp.name }
                                        onChange={ ( v ) => updateEmp( i, 'name', v ) }
                                        placeholder={ __( 'Employee name…', 'agent-theme' ) }
                                    />
                                    <RichText
                                        tagName="p"
                                        className="eg-emp-role"
                                        value={ emp.role }
                                        onChange={ ( v ) => updateEmp( i, 'role', v ) }
                                        placeholder={ __( 'Role / title…', 'agent-theme' ) }
                                    />
                                    <RichText
                                        tagName="p"
                                        className="eg-emp-bio"
                                        value={ emp.bio }
                                        onChange={ ( v ) => updateEmp( i, 'bio', v ) }
                                        placeholder={ __( 'Short bio…', 'agent-theme' ) }
                                    />
                                    <div className="eg-emp-details">
                                        { emp.carText && (
                                            <div className="eg-detail">
                                                <span className="eg-detail-icon" aria-hidden="true">
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 16H9m10 0h3v-3.15a1 1 0 00-.84-.99L16 11l-2.7-3.6a1 1 0 00-.8-.4H5.24a2 2 0 00-1.8 1.1l-.8 1.6A6 6 0 002 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>
                                                </span>
                                                <span>{ emp.carText }</span>
                                            </div>
                                        ) }
                                        { emp.phoneText && (
                                            <div className="eg-detail">
                                                <span className="eg-detail-icon" aria-hidden="true">
                                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 1h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.91 8.09a16 16 0 006 6l1.27-.73a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 15.92z"/></svg>
                                                </span>
                                                <span>{ emp.phoneText }</span>
                                            </div>
                                        ) }
                                    </div>
                                </div>

                            </div>
                        ) ) }
                    </div>

                </div>
            </div>
        </>
    );
}
