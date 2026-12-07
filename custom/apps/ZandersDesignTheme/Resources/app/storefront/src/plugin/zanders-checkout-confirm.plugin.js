export function initZandersCheckoutConfirm() {
    const wrapper = document.getElementById('zandersCheckoutWrapper');
    if (!wrapper) return;

    const step1Panel = document.getElementById('step1Panel');
    const step2Panel = document.getElementById('step2Panel');
    const stepInd1 = document.getElementById('stepIndicator1');
    const stepInd2 = document.getElementById('stepIndicator2');
    const btnNext = document.getElementById('btnNextToStep2');
    const btnEditShipTo = document.getElementById('btnEditShipTo');
    const btnEditShippingMethod = document.getElementById('btnEditShippingMethod');
    const sidebarFinancial = document.getElementById('sidebarFinancialSummary');
    const sidebarStep2Details = document.getElementById('sidebarStep2Details');
    const accordionToggle = document.getElementById('itemsAccordionToggle');
    const accordionContent = document.getElementById('itemsAccordionContent');
    const accordionChevron = document.getElementById('itemsAccordionChevron');

    function goToStep2() {
        if (step1Panel && step2Panel) {
            step1Panel.classList.add('d-none');
            step2Panel.classList.remove('d-none');
        }
        if (stepInd1 && stepInd2) {
            stepInd1.classList.remove('active');
            stepInd1.classList.add('completed');
            stepInd2.classList.add('active');
        }
        if (sidebarFinancial) sidebarFinancial.classList.remove('d-none');
        if (sidebarStep2Details) sidebarStep2Details.classList.remove('d-none');
        wrapper.setAttribute('data-current-step', '2');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function goToStep1() {
        if (step1Panel && step2Panel) {
            step2Panel.classList.add('d-none');
            step1Panel.classList.remove('d-none');
        }
        if (stepInd1 && stepInd2) {
            stepInd2.classList.remove('active');
            stepInd1.classList.remove('completed');
            stepInd1.classList.add('active');
        }
        if (sidebarFinancial) sidebarFinancial.classList.add('d-none');
        if (sidebarStep2Details) sidebarStep2Details.classList.add('d-none');
        wrapper.setAttribute('data-current-step', '1');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (btnNext) btnNext.addEventListener('click', goToStep2);

    if (stepInd1) {
        stepInd1.addEventListener('click', () => {
            if (wrapper.getAttribute('data-current-step') === '2') {
                goToStep1();
            }
        });
    }

    if (btnEditShipTo) btnEditShipTo.addEventListener('click', goToStep1);
    if (btnEditShippingMethod) btnEditShippingMethod.addEventListener('click', goToStep1);

    if (accordionToggle && accordionContent) {
        accordionToggle.addEventListener('click', () => {
            const isClosed = accordionContent.classList.contains('d-none');
            accordionContent.classList.toggle('d-none', !isClosed);
            if (accordionChevron) {
                accordionChevron.style.transform = isClosed ? 'rotate(0deg)' : 'rotate(180deg)';
            }
        });
    }

    const addressCards = document.querySelectorAll('.z-address-card');
    addressCards.forEach((card) => {
        const shipHereBtn = card.querySelector('.z-ship-here-btn');
        if (!shipHereBtn) return;

        shipHereBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            addressCards.forEach((c) => {
                c.classList.remove('selected');
                const badge = c.querySelector('.z-selected-badge');
                if (badge) badge.remove();
                if (!c.querySelector('.z-ship-here-btn')) {
                    const actionDiv = document.createElement('div');
                    actionDiv.className = 'z-card-action';
                    actionDiv.innerHTML = '<button type="button" class="btn z-ship-here-btn">Ship Here</button>';
                    c.appendChild(actionDiv);
                }
            });

            card.classList.add('selected');
            const existingAction = card.querySelector('.z-card-action');
            if (existingAction) existingAction.remove();

            const badge = document.createElement('div');
            badge.className = 'z-selected-badge';
            badge.setAttribute('title', 'Selected Address');
            badge.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            card.insertBefore(badge, card.firstChild);

            const details = card.querySelector('.z-address-details');
            const sidebarShipTo = document.getElementById('sidebarShipToContent');
            if (details && sidebarShipTo) {
                sidebarShipTo.innerHTML = details.innerHTML;
            }
        });
    });

    const shippingRadios = document.querySelectorAll('.z-shipping-radio-input');
    const shippingBoxes = document.querySelectorAll('.z-shipping-radio-box');
    shippingRadios.forEach((radio) => {
        radio.addEventListener('change', () => {
            shippingBoxes.forEach((box) => box.classList.remove('checked'));
            const parent = radio.closest('.z-shipping-radio-box');
            if (parent) parent.classList.add('checked');

            const name = radio.getAttribute('data-shipping-name') || 'Pick Up';
            const sidebarMethod = document.getElementById('sidebarShippingMethodContent');
            if (sidebarMethod) {
                sidebarMethod.innerHTML = '<div>' + name + '</div>';
            }
        });
    });

    const btnToggleNewAddr = document.getElementById('btnToggleNewAddress');
    const guestAddrContainer = document.getElementById('guestAddressFormContainer');
    const savedAddrGrid = document.getElementById('zandersSavedAddresses');
    if (btnToggleNewAddr && guestAddrContainer && savedAddrGrid) {
        btnToggleNewAddr.addEventListener('click', () => {
            const isGuestVisible = !guestAddrContainer.classList.contains('d-none');
            guestAddrContainer.classList.toggle('d-none', isGuestVisible);
            savedAddrGrid.classList.toggle('d-none', !isGuestVisible);
            btnToggleNewAddr.textContent = isGuestVisible
                ? '+ Add New Address / Guest Checkout'
                : '← Use Saved Addresses';
        });
    }
}
