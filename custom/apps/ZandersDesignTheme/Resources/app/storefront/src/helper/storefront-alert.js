/**
 * Global reusable helper for native Shopware .flashbags alert notifications.
 */
export function showStorefrontAlert(msg, alertType = 'info') {
    let flashbags = document.querySelector('.flashbags');
    if (!flashbags) {
        const main =
            document.getElementById('content-main') ||
            document.querySelector('main.content-main') ||
            document.querySelector('.container-main');
        if (!main) {
            return;
        }
        flashbags = document.createElement('div');
        flashbags.className = 'flashbags container';
        main.prepend(flashbags);
    }

    const existing = flashbags.querySelectorAll('.zanders-dynamic-alert');
    existing.forEach((el) => el.remove());

    const tplWrap = document.querySelector(`#zanders-alert-templates [data-alert-template="${alertType}"]`);
    let alertEl = null;

    if (tplWrap && tplWrap.firstElementChild) {
        alertEl = tplWrap.firstElementChild.cloneNode(true);
        alertEl.classList.add('zanders-dynamic-alert');
        const contentEl = alertEl.querySelector('.alert-content-container');
        if (contentEl) {
            contentEl.textContent = msg;
        }
    } else {
        alertEl = document.createElement('div');
        alertEl.className = `alert alert-${alertType} alert-dismissible fade show d-flex align-items-center zanders-dynamic-alert`;
        alertEl.setAttribute('role', 'alert');
        alertEl.innerHTML =
            `<div class="alert-content-container flex-grow-1">${msg}</div>` +
            '<button type="button" class="btn-close ms-2" data-bs-dismiss="alert" aria-label="Close"></button>';
    }

    const closeBtn = alertEl.querySelector('.btn-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.preventDefault();
            alertEl.classList.remove('show');
            setTimeout(() => alertEl.remove(), 250);
        });
    }

    flashbags.appendChild(alertEl);

    setTimeout(() => {
        if (alertEl.parentNode) {
            alertEl.classList.remove('show');
            setTimeout(() => alertEl.remove(), 250);
        }
    }, 4000);
}

export function initStorefrontAlert() {
    window.showStorefrontAlert = showStorefrontAlert;
}
