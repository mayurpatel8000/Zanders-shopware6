export function initZandersCrossSellingSlider() {
    const track = document.getElementById('zandersAlternativeSliderTrack');
    const prevBtn = document.getElementById('btnSliderPrev');
    const nextBtn = document.getElementById('btnSliderNext');
    const oosBtn = document.getElementById('btnSliderHideOos');
    const thumb = document.getElementById('zandersSliderThumb');

    if (prevBtn && track) {
        prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            track.scrollBy({ left: -340, behavior: 'smooth' });
        });
    }
    if (nextBtn && track) {
        nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            track.scrollBy({ left: 340, behavior: 'smooth' });
        });
    }

    let hidingOos = false;
    if (oosBtn && track) {
        oosBtn.addEventListener('click', (e) => {
            e.preventDefault();
            hidingOos = !hidingOos;
            track.querySelectorAll('[data-available]').forEach((card) => {
                const avail = parseInt(card.getAttribute('data-available') || '0', 10);
                card.classList.toggle('d-none', hidingOos && avail <= 0);
            });
            oosBtn.textContent = hidingOos ? 'SHOW ALL ITEMS' : 'HIDE OUT OF STOCK ITEMS';
        });
    }

    if (track && thumb) {
        track.addEventListener('scroll', () => {
            const maxScroll = track.scrollWidth - track.clientWidth;
            if (maxScroll > 0) {
                const ratio = track.scrollLeft / maxScroll;
                const maxMove = track.clientWidth - 120;
                thumb.style.transform = 'translateX(' + (ratio * maxMove) + 'px)';
            }
        });
    }
}
