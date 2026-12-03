document.addEventListener('DOMContentLoaded', () => {
    const hamburgerToggle = document.querySelector('.hamburger-menu-toggle');
    const mainNav = document.getElementById('main-nav');
    const navLinks = document.querySelectorAll('#main-nav ul li a');

    if (hamburgerToggle && mainNav) {
        hamburgerToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
            hamburgerToggle.classList.toggle('active');
            document.body.classList.toggle('no-scroll');
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('active');
                hamburgerToggle.classList.remove('active');
                document.body.classList.remove('no-scroll');
            });
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                mainNav.classList.remove('active');
                hamburgerToggle.classList.remove('active');
                document.body.classList.remove('no-scroll');
            }
        });
    }
});

// ── 點圖放大（教學、更新紀錄的截圖）────────────────────────────────
// 被縮小顯示的圖（.content-image / .hero-screenshot，連結裡的圖除外）滑鼠變成放大鏡，點一下用深色背景顯示：
// 先縮放到整個畫面看得完；圖比畫面大時，再點一下圖切換成原始尺寸（可捲動），再點一次回到縮放。
// 點背景、右上角 ×、或按 Esc 關閉。樣式由這裡加入，不用改各頁的 HTML / CSS。
(function () {
    const STR_SELECTOR = '.content-image, .hero-screenshot';

    function addStyle() {
        const obj_style = document.createElement('style');
        obj_style.textContent = `
            .zoomable-image { cursor: zoom-in; }
            .image-zoom-overlay {
                position: fixed; inset: 0; z-index: 10000; display: none;
                background: rgba(0, 0, 0, 0.88); overflow: auto;
            }
            .image-zoom-overlay.active { display: flex; }
            .image-zoom-overlay .image-zoom-inner {
                margin: auto; padding: 48px 16px 40px; box-sizing: border-box;
                display: flex; flex-direction: column; align-items: center;
            }
            .image-zoom-overlay img {
                display: block; max-width: calc(100vw - 32px); max-height: calc(100vh - 110px);
                width: auto; height: auto; cursor: zoom-in; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
                border-radius: 6px; background: #111;
            }
            .image-zoom-overlay.actual-size img { max-width: none; max-height: none; cursor: zoom-out; }
            .image-zoom-overlay.no-larger img { cursor: default; }
            .image-zoom-overlay .image-zoom-caption {
                margin-top: 12px; color: #ccc; font-size: 14px; text-align: center; max-width: 90vw;
            }
            .image-zoom-overlay .image-zoom-close {
                position: fixed; top: 10px; right: 16px; width: 40px; height: 40px;
                border: none; border-radius: 50%; background: rgba(255, 255, 255, 0.12);
                color: #fff; font-size: 26px; line-height: 40px; cursor: pointer;
            }
            .image-zoom-overlay .image-zoom-close:hover { background: rgba(255, 255, 255, 0.25); }
            body.image-zoom-open { overflow: hidden; }
        `;
        document.head.appendChild(obj_style);
    }

    function buildOverlay() {
        const obj_overlay = document.createElement('div');
        obj_overlay.className = 'image-zoom-overlay';
        obj_overlay.setAttribute('role', 'dialog');
        obj_overlay.setAttribute('aria-modal', 'true');
        obj_overlay.innerHTML = '<button type="button" class="image-zoom-close" aria-label="關閉">×</button>'
            + '<div class="image-zoom-inner"><img alt=""><div class="image-zoom-caption"></div></div>';
        document.body.appendChild(obj_overlay);
        return obj_overlay;
    }

    // 圖有被縮小（顯示尺寸比原始尺寸小）才需要放大
    function isShrunk(obj_img) {
        return obj_img.naturalWidth > obj_img.clientWidth + 2 || obj_img.naturalHeight > obj_img.clientHeight + 2;
    }

    document.addEventListener('DOMContentLoaded', () => {
        const list_img = Array.from(document.querySelectorAll(STR_SELECTOR)).filter(obj_img => !obj_img.closest('a'));
        if (!list_img.length) {
            return;
        }
        addStyle();
        const obj_overlay = buildOverlay();
        const obj_big = obj_overlay.querySelector('img');
        const obj_caption = obj_overlay.querySelector('.image-zoom-caption');

        function close() {
            obj_overlay.classList.remove('active', 'actual-size', 'no-larger');
            document.body.classList.remove('image-zoom-open');
            obj_big.removeAttribute('src');
        }

        function open(obj_img) {
            obj_big.src = obj_img.currentSrc || obj_img.src;
            obj_big.alt = obj_img.alt || '';
            obj_caption.textContent = obj_img.alt || '';
            obj_overlay.classList.remove('actual-size', 'no-larger');
            obj_overlay.classList.add('active');
            document.body.classList.add('image-zoom-open');
            obj_overlay.scrollTop = 0;
            obj_overlay.scrollLeft = 0;
        }

        // 放大後的圖如果已經是原始尺寸（畫面放得下），點圖就不再切換
        obj_big.addEventListener('load', () => {
            obj_overlay.classList.toggle('no-larger', !isShrunk(obj_big));
        });

        list_img.forEach(obj_img => {
            const fn_update = () => obj_img.classList.toggle('zoomable-image', isShrunk(obj_img));
            obj_img.addEventListener('mouseenter', fn_update);
            if (obj_img.complete) {
                fn_update();
            } else {
                obj_img.addEventListener('load', fn_update);
            }
            obj_img.addEventListener('click', () => {
                if (isShrunk(obj_img)) {
                    open(obj_img);
                }
            });
        });

        obj_big.addEventListener('click', (obj_event) => {
            obj_event.stopPropagation();
            if (!obj_overlay.classList.contains('no-larger')) {
                obj_overlay.classList.toggle('actual-size');
            }
        });
        obj_overlay.addEventListener('click', close);
        obj_overlay.querySelector('.image-zoom-close').addEventListener('click', (obj_event) => {
            obj_event.stopPropagation();
            close();
        });
        document.addEventListener('keydown', (obj_event) => {
            if (obj_event.key === 'Escape' && obj_overlay.classList.contains('active')) {
                close();
            }
        });
    });
})();
