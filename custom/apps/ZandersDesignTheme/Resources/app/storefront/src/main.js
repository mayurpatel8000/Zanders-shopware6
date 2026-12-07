import { initAgeVerification } from './helper/age-verification';
import { initStorefrontAlert } from './helper/storefront-alert';
import { initZandersWishlist } from './plugin/zanders-wishlist.plugin';
import { initZandersQuickview } from './plugin/zanders-quickview.plugin';
import { initZandersSearchBackdrop } from './plugin/zanders-search-backdrop.plugin';
import { initZandersProductFinder } from './plugin/zanders-product-finder.plugin';
import { initZandersAgeVerificationModal } from './plugin/zanders-age-verification-modal.plugin';
import { initZandersCompareSidebar } from './plugin/zanders-compare-sidebar.plugin';
import { initZandersRecentlyViewed } from './plugin/zanders-recently-viewed.plugin';
import { initZandersActiveFilter } from './plugin/zanders-active-filter.plugin';
import { initZandersListingView } from './plugin/zanders-listing-view.plugin';
import { initZandersCartPage } from './plugin/zanders-cart-page.plugin';
import { initZandersCheckoutConfirm } from './plugin/zanders-checkout-confirm.plugin';
import { initZandersWishlistPage } from './plugin/zanders-wishlist-page.plugin';
import { initZandersCrossSellingSlider } from './plugin/zanders-cross-selling-slider.plugin';
import { initZandersListingOos } from './plugin/zanders-listing-oos.plugin';

initAgeVerification();

function bootstrapZandersTheme() {
    initStorefrontAlert();
    initZandersWishlist();
    initZandersQuickview();
    initZandersSearchBackdrop();
    initZandersProductFinder();
    initZandersAgeVerificationModal();
    initZandersCompareSidebar();
    initZandersRecentlyViewed();
    initZandersActiveFilter();
    initZandersListingView();
    initZandersCartPage();
    initZandersCheckoutConfirm();
    initZandersWishlistPage();
    initZandersCrossSellingSlider();
    initZandersListingOos();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrapZandersTheme);
} else {
    bootstrapZandersTheme();
}
