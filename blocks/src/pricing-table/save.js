import { useBlockProps } from '@wordpress/block-editor';

export default function save({ attributes }) {
    const { mainTitle, mainTabs, sidebarItems, sidebarTotals, contentData } = attributes;

    const blockProps = useBlockProps.save({
        className: 'agent-pricing-table'
    });

    return (
        <div {...blockProps}>
            <div className="w-full bg-white py-[86px] px-6 sm:px-10 lg:px-[90px]" data-pricing-table>
                <div className="max-w-[1260px] mx-auto">

                    {/* Main Title */}
                    <div className="py-6">
                        <h2 className="text-[36px] font-bold text-[var(--wp--preset--color--text-dark)] leading-[1.1] font-[family-name:var(--wp--preset--font-family--abc-maxi-sharp)] tracking-[-0.015em] mb-0">
                            {mainTitle}
                        </h2>
                    </div>

                    {/* Main Tab Navigation */}
                    <div className="pricing-tab-nav">
                        <div className="flex gap-1">
                            {mainTabs.map((tab, index) => (
                                <button
                                    key={tab.id}
                                    className={`pricing-main-tab px-9 h-[30px] text-[16px] font-medium rounded-t-[6px] border-none cursor-pointer font-[family-name:var(--wp--preset--font-family--poppins)]${index === 0 ? ' is-active' : ''}`}
                                    data-main-tab={tab.id}
                                    role="tab"
                                    aria-selected={index === 0 ? 'true' : 'false'}
                                    tabIndex={index === 0 ? '0' : '-1'}
                                >
                                    {tab.title}
                                </button>
                            ))}
                        </div>

                        {/* Content Area */}
                        <div className="pricing-content-area rounded-tr-[8px] rounded-b-[8px] flex min-h-[608px]">

                            {/* Left Sidebar — one per main tab */}
                            {mainTabs.map((tab, tabIndex) => (
                                <div
                                    key={`sidebar-${tab.id}`}
                                    className={`w-[300px] pt-4 flex flex-col items-center${tabIndex !== 0 ? ' pricing-hidden' : ''}`}
                                    data-sidebar-content={tab.id}
                                >
                                    <div className="flex flex-col w-full" data-sidebar-items>
                                        {sidebarItems[tab.id]?.map((item, index) => (
                                            <div
                                                key={item.id}
                                                className={`pricing-sidebar-item w-[300px] h-[46px] px-4 flex justify-between items-center cursor-pointer${index === 0 ? ' is-active' : ''}`}
                                                data-sidebar-item={item.id}
                                                data-sidebar-tab={item.title.toLowerCase().replace(/\s+/g, '-')}
                                                role="button"
                                                tabIndex="0"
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

                                    {/* Divider */}
                                    <div className="w-[280px] h-px bg-[var(--wp--preset--color--grey-light)] my-1"></div>

                                    {/* Total */}
                                    <div className="w-[300px] h-[46px] px-4 flex justify-between items-center">
                                        <span className="text-[16px] font-semibold text-[var(--wp--preset--color--text-dark)] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                            Total
                                        </span>
                                        <span className="text-[16px] font-semibold text-[var(--wp--preset--color--text-dark)] font-[family-name:var(--wp--preset--font-family--poppins)]" data-sidebar-total>
                                            {sidebarTotals[tab.id] || '0 kr'}
                                        </span>
                                    </div>
                                </div>
                            ))}

                            {/* Right Content Area */}
                            <div className="pricing-right-panel flex-1 pt-4 pb-4">
                                {mainTabs.map((tab, tabIndex) => (
                                    <div
                                        key={`content-wrapper-${tab.id}`}
                                        className={tabIndex !== 0 ? 'pricing-hidden' : ''}
                                        data-content-wrapper={tab.id}
                                    >
                                        {sidebarItems[tab.id]?.map((sidebarItem, sidebarIndex) => {
                                            const sidebarKey = sidebarItem.title.toLowerCase().replace(/\s+/g, '-');
                                            return (
                                                <div
                                                    key={`content-${tab.id}-${sidebarItem.id}`}
                                                    className={sidebarIndex !== 0 ? 'pricing-hidden' : ''}
                                                    data-content-panel={`${tab.id}-${sidebarKey}`}
                                                    role="tabpanel"
                                                    aria-hidden={sidebarIndex !== 0 ? 'true' : 'false'}
                                                >
                                                    <div className="pricing-panel-inner">
                                                        {contentData[tab.id]?.[sidebarKey]?.map((item) => (
                                                            <div key={item.id} className="py-4 border-b border-[var(--wp--preset--color--grey-light)] last:border-b-0">
                                                                <div className="flex justify-between items-start gap-4">
                                                                    <div className="flex-1">
                                                                        <h4 className="text-[16px] font-medium text-[var(--wp--preset--color--text-dark)] mb-1 leading-[1.4] font-[family-name:var(--wp--preset--font-family--poppins)]">
                                                                            {item.service}
                                                                        </h4>
                                                                        {item.description && (
                                                                            <p className="text-[14px] text-[var(--wp--preset--color--text-gray)] leading-[1.4] font-[family-name:var(--wp--preset--font-family--poppins)] mb-0">
                                                                                {item.description}
                                                                            </p>
                                                                        )}
                                                                    </div>
                                                                    <div className="text-right min-w-[80px] ml-4 flex flex-col items-end gap-0.5">
                                                                        <div className="text-[14px] text-[var(--wp--preset--color--text-gray)] font-[family-name:var(--wp--preset--font-family--poppins)]">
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
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
