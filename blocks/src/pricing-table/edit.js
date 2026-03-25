import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, Button, TextControl, TextareaControl } from '@wordpress/components';
import { useState } from '@wordpress/element';
import './editor.scss';

export default function Edit({ attributes, setAttributes }) {
    const { mainTitle, mainTabs, sidebarItems, sidebarTotals, contentData } = attributes;
    const [activeMainTab, setActiveMainTab] = useState('kamp');
    
    const blockProps = useBlockProps({
        className: 'agent-pricing-table'
    });
    
    const updateMainTab = (tabIndex, updates) => {
        const newTabs = [...mainTabs];
        newTabs[tabIndex] = { ...newTabs[tabIndex], ...updates };
        setAttributes({ mainTabs: newTabs });
    };
    
    const updateSidebarItem = (tabId, itemIndex, field, value) => {
        const newSidebarItems = { ...sidebarItems };
        newSidebarItems[tabId][itemIndex] = { ...newSidebarItems[tabId][itemIndex], [field]: value };
        setAttributes({ sidebarItems: newSidebarItems });
    };
    
    const addSidebarItem = (tabId) => {
        const newSidebarItems = { ...sidebarItems };
        const newId = Math.max(...newSidebarItems[tabId].map(i => i.id), 0) + 1;
        newSidebarItems[tabId].push({
            id: newId,
            title: `Item ${newId}`,
            price: "0 kr"
        });
        setAttributes({ sidebarItems: newSidebarItems });
    };
    
    const removeSidebarItem = (tabId, itemIndex) => {
        const newSidebarItems = { ...sidebarItems };
        if (newSidebarItems[tabId].length > 1) {
            newSidebarItems[tabId] = newSidebarItems[tabId].filter((_, i) => i !== itemIndex);
            setAttributes({ sidebarItems: newSidebarItems });
        }
    };
    
    const updateSidebarTotal = (tabId, value) => {
        const newTotals = { ...sidebarTotals };
        newTotals[tabId] = value;
        setAttributes({ sidebarTotals: newTotals });
    };
    
    const updateContentItem = (tabId, subTabId, itemIndex, field, value) => {
        const newContentData = { ...contentData };
        newContentData[tabId][subTabId][itemIndex] = { ...newContentData[tabId][subTabId][itemIndex], [field]: value };
        setAttributes({ contentData: newContentData });
    };
    
    const addContentItem = (tabId, subTabId) => {
        const newContentData = { ...contentData };
        const newId = Math.max(...newContentData[tabId][subTabId].map(i => i.id), 0) + 1;
        newContentData[tabId][subTabId].push({
            id: newId,
            service: `Service ${newId}`,
            description: "",
            duration: "45 min",
            price: "0 kr"
        });
        setAttributes({ contentData: newContentData });
    };
    
    const removeContentItem = (tabId, subTabId, itemIndex) => {
        const newContentData = { ...contentData };
        if (newContentData[tabId][subTabId].length > 1) {
            newContentData[tabId][subTabId] = newContentData[tabId][subTabId].filter((_, i) => i !== itemIndex);
            setAttributes({ contentData: newContentData });
        }
    };
    
    return (
        <>
            <InspectorControls>
                <PanelBody title={__('Main Settings', 'agent-theme')} initialOpen={true}>
                    <TextControl
                        label={__('Main Title', 'agent-theme')}
                        value={mainTitle}
                        onChange={(value) => setAttributes({ mainTitle: value })}
                    />
                </PanelBody>
                
                <PanelBody title={__('Main Tabs', 'agent-theme')} initialOpen={true}>
                    {mainTabs.map((tab, tabIndex) => (
                        <div key={tab.id} style={{ marginBottom: '16px', padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}>
                            <TextControl
                                label={__('Tab Title', 'agent-theme')}
                                value={tab.title}
                                onChange={(value) => updateMainTab(tabIndex, { title: value })}
                            />
                        </div>
                    ))}
                </PanelBody>
                
                <PanelBody title={__('Tab Content Management', 'agent-theme')} initialOpen={false}>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>
                            {__('Select Tab to Edit:', 'agent-theme')}
                        </label>
                        <select 
                            value={activeMainTab} 
                            onChange={(e) => setActiveMainTab(e.target.value)}
                            style={{ width: '100%', padding: '8px', marginBottom: '16px' }}
                        >
                            {mainTabs.map(tab => (
                                <option key={tab.id} value={tab.id}>{tab.title}</option>
                            ))}
                        </select>
                    </div>
                    
                    {/* Sidebar Items for Active Tab */}
                    <div style={{ marginBottom: '24px' }}>
                        <h4>{__('Sidebar Items', 'agent-theme')} ({mainTabs.find(t => t.id === activeMainTab)?.title})</h4>
                        {sidebarItems[activeMainTab]?.map((item, itemIndex) => (
                            <div key={item.id} style={{ marginBottom: '12px', padding: '12px', border: '1px solid #ddd', borderRadius: '4px' }}>
                                <TextControl
                                    label={__('Title', 'agent-theme')}
                                    value={item.title}
                                    onChange={(value) => updateSidebarItem(activeMainTab, itemIndex, 'title', value)}
                                />
                                <TextControl
                                    label={__('Price', 'agent-theme')}
                                    value={item.price}
                                    onChange={(value) => updateSidebarItem(activeMainTab, itemIndex, 'price', value)}
                                />
                                {sidebarItems[activeMainTab].length > 1 && (
                                    <Button
                                        onClick={() => removeSidebarItem(activeMainTab, itemIndex)}
                                        variant="secondary"
                                        isDestructive
                                        size="small"
                                    >
                                        {__('Remove', 'agent-theme')}
                                    </Button>
                                )}
                            </div>
                        ))}
                        
                        <Button
                            onClick={() => addSidebarItem(activeMainTab)}
                            variant="primary"
                            size="small"
                            style={{ marginBottom: '16px' }}
                        >
                            {__('Add Sidebar Item', 'agent-theme')}
                        </Button>
                        
                        <TextControl
                            label={__('Total', 'agent-theme')}
                            value={sidebarTotals[activeMainTab] || '0 kr'}
                            onChange={(value) => updateSidebarTotal(activeMainTab, value)}
                        />
                    </div>
                    
                    {/* Content Items for Active Tab */}
                    <div>
                        <h4>{__('Content Items', 'agent-theme')} ({mainTabs.find(t => t.id === activeMainTab)?.title})</h4>
                        {sidebarItems[activeMainTab]?.map((sidebarItem) => {
                            const sidebarKey = sidebarItem.title.toLowerCase() === 'kjøretid' ? 'kjøretid' : sidebarItem.title.toLowerCase();
                            return (
                            <div key={`content-${sidebarItem.id}`} style={{ marginBottom: '24px', padding: '16px', border: '2px solid #0073aa', borderRadius: '8px', backgroundColor: '#f0f8ff' }}>
                                <h5 style={{ marginBottom: '16px', color: '#0073aa' }}>
                                    {sidebarItem.title} Content
                                </h5>
                                {contentData[activeMainTab]?.[sidebarKey]?.map((item, itemIndex) => (
                                    <div key={item.id} style={{ marginBottom: '16px', padding: '12px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: 'white' }}>
                                        <TextControl
                                            label={__('Service', 'agent-theme')}
                                            value={item.service}
                                            onChange={(value) => updateContentItem(activeMainTab, sidebarKey, itemIndex, 'service', value)}
                                        />
                                        <TextareaControl
                                            label={__('Description', 'agent-theme')}
                                            value={item.description}
                                            onChange={(value) => updateContentItem(activeMainTab, sidebarKey, itemIndex, 'description', value)}
                                        />
                                        <TextControl
                                            label={__('Duration', 'agent-theme')}
                                            value={item.duration}
                                            onChange={(value) => updateContentItem(activeMainTab, sidebarKey, itemIndex, 'duration', value)}
                                        />
                                        <TextControl
                                            label={__('Price', 'agent-theme')}
                                            value={item.price}
                                            onChange={(value) => updateContentItem(activeMainTab, sidebarKey, itemIndex, 'price', value)}
                                        />
                                        {contentData[activeMainTab]?.[sidebarKey]?.length > 1 && (
                                            <Button
                                                onClick={() => removeContentItem(activeMainTab, sidebarKey, itemIndex)}
                                                variant="secondary"
                                                isDestructive
                                                size="small"
                                            >
                                                {__('Remove', 'agent-theme')}
                                            </Button>
                                        )}
                                    </div>
                                ))}
                                
                                <Button
                                    onClick={() => addContentItem(activeMainTab, sidebarKey)}
                                    variant="primary"
                                    size="small"
                                >
                                    {__('Add Item to', 'agent-theme')} {sidebarItem.title}
                                </Button>
                            </div>
                            );
                        })}
                    </div>
                </PanelBody>
            </InspectorControls>

            <div {...blockProps}>
                <div className="w-full max-w-[1440px] mx-auto bg-white">
                    {/* Main Title */}
                    <div className="px-[90px] py-6">
                        <h1 className="text-[36px] font-bold text-[var(--wp--preset--color--text-dark)] leading-[39.6px] font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] tracking-[-0.02em] mb-0">
                            {mainTitle}
                        </h1>
                    </div>

                    {/* Main Tab Navigation */}
                    <div className="px-[90px]">
                        <div className="flex gap-1 mb-0">
                            {mainTabs.map((tab, index) => (
                                <button
                                    key={tab.id}
                                    className={`pricing-main-tab px-9 h-[30px] text-[16px] font-medium rounded-t-[6px] border-none cursor-pointer font-[family-name:var(--wp--preset--font-family--poppins)]${tab.id === activeMainTab ? ' is-active' : ''}`}
                                    onClick={() => setActiveMainTab(tab.id)}
                                >
                                    {tab.title}
                                </button>
                            ))}
                        </div>

                        {/* Content Area */}
                        <div className="pricing-content-area rounded-tr-[8px] rounded-b-[8px] flex min-h-[608px]">
                            {/* Left Sidebar */}
                            <div className="w-[300px] pt-8 pb-0 pl-0 pr-0 flex flex-col items-center gap-1">
                                <div className="flex flex-col gap-0 mb-1 w-full">
                                    {sidebarItems[activeMainTab]?.map((item, idx) => (
                                        <div 
                                            key={item.id} 
                                            className={`pricing-sidebar-item w-[300px] h-[46px] px-4 flex justify-between items-center border border-[var(--wp--preset--color--orange-accent)] cursor-pointer${idx === 0 ? ' is-active' : ''}`}
                                        >
                                            <span className="text-[16px] font-normal text-[var(--wp--preset--color--text-dark)] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                                {item.title}
                                            </span>
                                            <span className="text-[16px] font-normal text-[var(--wp--preset--color--text-dark)] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                                {item.price}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                                
                                <div className="w-[280px] h-px bg-[var(--wp--preset--color--grey-light)] my-1"></div>
                                
                                <div className="w-[300px] h-[46px] px-4 py-3 flex justify-between items-center">
                                    <span className="text-[16px] font-semibold text-[var(--wp--preset--color--text-dark)] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                        Total
                                    </span>
                                    <span className="text-[16px] font-semibold text-[var(--wp--preset--color--text-dark)] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                        {sidebarTotals[activeMainTab] || '0 kr'}
                                    </span>
                                </div>
                            </div>

                            {/* Right Content Area */}
                            <div className="flex-1 pt-10 pb-6">
                                <div className="bg-[var(--wp--preset--color--white)] border border-[var(--wp--preset--color--grey-light)] rounded-[8px] mr-4">
                                    <div className="pricing-panel-inner">
                                        <div className="flex flex-col gap-0">
                                            {contentData[activeMainTab]?.['kjøretid']?.map((item) => (
                                                <div key={item.id} className="py-4 border-b border-[var(--wp--preset--color--grey-light)] last:border-b-0">
                                                    <div className="flex justify-between items-start gap-4 mb-2">
                                                        <div className="flex-1">
                                                            <h4 className="text-[16px] font-medium text-[var(--wp--preset--color--text-dark)] mb-1 leading-[1.3] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                                                {item.service}
                                                            </h4>
                                                            {item.description && (
                                                                <p className="text-[14px] text-[var(--wp--preset--color--text-gray)] leading-[1.4] font-[family-name:var(--wp--preset--font-family--poppins)] mb-2">
                                                                    {item.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="text-right min-w-[80px] ml-4">
                                                            <div className="text-[14px] text-[var(--wp--preset--color--text-gray)] mb-0 font-[family-name:var(--wp--preset--font-family--poppins)]">
                                                                {item.duration}
                                                            </div>
                                                            <div className="text-[16px] font-medium text-[var(--wp--preset--color--text-dark)] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                                                {item.price}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}