/**
 * LinkField — reusable URL picker for InspectorControls panels.
 *
 * Renders WordPress's LinkControl so editors can search for posts/pages by
 * title OR paste a custom URL, instead of typing a raw URL into a TextControl.
 *
 * Usage:
 *   import LinkField from '../components/LinkField';
 *   <LinkField
 *       label={ __( 'Button URL', 'agent-theme' ) }
 *       value={ buttonUrl }
 *       onChange={ ( url ) => setAttributes( { buttonUrl: url } ) }
 *   />
 */

import { __experimentalLinkControl as LinkControl } from '@wordpress/block-editor';
import { BaseControl } from '@wordpress/components';

export default function LinkField( { label, value, onChange } ) {
    return (
        <BaseControl label={ label } __nextHasNoMarginBottom={ false }>
            <div style={ { marginTop: '6px' } }>
                <LinkControl
                    value={ value ? { url: value } : null }
                    onChange={ ( { url: newUrl = '' } ) => onChange( newUrl ) }
                    onRemove={ () => onChange( '' ) }
                    settings={ [] }
                    showInitialSuggestions={ false }
                />
            </div>
        </BaseControl>
    );
}
