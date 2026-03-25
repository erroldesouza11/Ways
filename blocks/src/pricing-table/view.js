/**
 * Frontend JavaScript for Pricing Table Block
 * Uses semantic data-* attributes and .is-active / .pricing-hidden classes
 */

function initPricingTable() {
    const blocks = document.querySelectorAll('[data-pricing-table]');

    blocks.forEach(block => {
        const mainTabButtons = block.querySelectorAll('[data-main-tab]');
        const sidebarContents = block.querySelectorAll('[data-sidebar-content]');
        const contentWrappers = block.querySelectorAll('[data-content-wrapper]');

        // ── Main tab click ────────────────────────────────────────────────────
        mainTabButtons.forEach(button => {
            button.addEventListener('click', function () {
                const tabId = this.getAttribute('data-main-tab');

                // Deactivate all main tabs
                mainTabButtons.forEach(btn => {
                    btn.classList.remove('is-active');
                    btn.setAttribute('aria-selected', 'false');
                    btn.setAttribute('tabindex', '-1');
                });

                // Activate clicked tab
                this.classList.add('is-active');
                this.setAttribute('aria-selected', 'true');
                this.setAttribute('tabindex', '0');

                // Switch sidebar
                sidebarContents.forEach(s => s.classList.add('pricing-hidden'));
                const activeSidebar = block.querySelector(`[data-sidebar-content="${tabId}"]`);
                if (activeSidebar) {
                    activeSidebar.classList.remove('pricing-hidden');
                    // Reset sidebar — first item active
                    const sidebarItems = activeSidebar.querySelectorAll('[data-sidebar-item]');
                    sidebarItems.forEach((item, i) => {
                        item.classList.toggle('is-active', i === 0);
                    });
                }

                // Switch content wrapper
                contentWrappers.forEach(w => w.classList.add('pricing-hidden'));
                const activeWrapper = block.querySelector(`[data-content-wrapper="${tabId}"]`);
                if (activeWrapper) {
                    activeWrapper.classList.remove('pricing-hidden');
                    // Show first panel
                    const panels = activeWrapper.querySelectorAll('[data-content-panel]');
                    panels.forEach((p, i) => {
                        p.classList.toggle('pricing-hidden', i !== 0);
                        p.setAttribute('aria-hidden', i !== 0 ? 'true' : 'false');
                    });
                }
            });
        });

        // ── Sidebar item click (delegated) ────────────────────────────────────
        sidebarContents.forEach(sidebar => {
            sidebar.addEventListener('click', function (e) {
                const item = e.target.closest('[data-sidebar-item]');
                if (!item) return;

                const mainTabId = sidebar.getAttribute('data-sidebar-content');
                const sidebarTab = item.getAttribute('data-sidebar-tab');

                // Update sidebar active state
                sidebar.querySelectorAll('[data-sidebar-item]').forEach(i => i.classList.remove('is-active'));
                item.classList.add('is-active');

                // Show matching content panel
                const wrapper = block.querySelector(`[data-content-wrapper="${mainTabId}"]`);
                if (wrapper) {
                    const panels = wrapper.querySelectorAll('[data-content-panel]');
                    panels.forEach(p => {
                        const match = p.getAttribute('data-content-panel') === `${mainTabId}-${sidebarTab}`;
                        p.classList.toggle('pricing-hidden', !match);
                        p.setAttribute('aria-hidden', match ? 'false' : 'true');
                    });
                }
            });

            // Keyboard support for sidebar items
            sidebar.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    const item = e.target.closest('[data-sidebar-item]');
                    if (item) {
                        e.preventDefault();
                        item.click();
                    }
                }
            });
        });

        // ── Arrow key navigation for main tabs ───────────────────────────────
        mainTabButtons.forEach((button, index) => {
            button.addEventListener('keydown', function (e) {
                if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                e.preventDefault();
                const next = e.key === 'ArrowLeft'
                    ? (index > 0 ? index - 1 : mainTabButtons.length - 1)
                    : (index < mainTabButtons.length - 1 ? index + 1 : 0);
                mainTabButtons[next].focus();
                mainTabButtons[next].click();
            });
        });

        // ── Init: trigger first tab ───────────────────────────────────────────
        if (mainTabButtons.length > 0) {
            mainTabButtons[0].click();
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPricingTable);
} else {
    initPricingTable();
}
