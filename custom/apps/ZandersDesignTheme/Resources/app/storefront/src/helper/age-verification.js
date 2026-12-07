/**
 * Evaluates age verification state from localStorage / cookie and toggles html classes.
 */
export function initAgeVerification() {
    try {
        const isCookieVerified = document.cookie.indexOf('zanders_age_verified=true') !== -1;
        let isLocalVerified = false;
        try {
            isLocalVerified = localStorage.getItem('zanders_age_verified') === 'true';
        } catch (e) {}

        if (isLocalVerified || isCookieVerified) {
            document.documentElement.classList.add('zanders-age-verified');
        } else {
            document.documentElement.classList.add('age-verification-modal-open');
        }
    } catch (e) {}
}
