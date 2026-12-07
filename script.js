// Marca que o JS carregou: as animações de entrada só rodam com ele,
// então o conteúdo nunca fica escondido se o script falhar.
document.documentElement.classList.add('js');

/* ---------- Cabeçalho: aparece depois que o hero sai da tela ---------- */
(() => {
    const header = document.querySelector('.site-header');
    const hero = document.querySelector('.hero');
    if (!header || !hero || !('IntersectionObserver' in window)) {
        header?.setAttribute('data-visible', 'true');
        return;
    }
    new IntersectionObserver(([entry]) => {
        header.setAttribute('data-visible', String(!entry.isIntersecting));
    }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
})();

/* ---------- Abas de soluções (padrão ARIA tabs) ---------- */
(() => {
    const tabs = [...document.querySelectorAll('[role="tab"]')];
    if (!tabs.length) return;

    function select(tab, focus = false) {
        tabs.forEach((t) => {
            const active = t === tab;
            t.setAttribute('aria-selected', String(active));
            t.tabIndex = active ? 0 : -1;
            const panel = document.getElementById(t.getAttribute('aria-controls'));
            if (!panel) return;
            if (active) {
                panel.hidden = false;
                panel.classList.remove('is-entering');
                void panel.offsetWidth; // reinicia a animação
                panel.classList.add('is-entering');
            } else {
                panel.hidden = true;
                stopVideo(panel);
            }
        });
        if (focus) tab.focus();
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(tab));
        tab.addEventListener('keydown', (e) => {
            let next = null;
            if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
            if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
            if (e.key === 'Home') next = tabs[0];
            if (e.key === 'End') next = tabs[tabs.length - 1];
            if (next) {
                e.preventDefault();
                select(next, true);
            }
        });
    });
})();

/* ---------- Galeria de cada plataforma: imagens + vídeo sob demanda ---------- */
function stopVideo(scope) {
    const media = scope.querySelector('[data-media]');
    const first = media?.querySelector('.thumb:not(.thumb--video)');
    if (media?.querySelector('iframe') && first) showItem(media, first);
}

function showItem(media, thumb) {
    const stage = media.querySelector('.media__stage');
    media.querySelectorAll('.thumb').forEach((t) => t.setAttribute('aria-pressed', String(t === thumb)));

    if (thumb.dataset.youtube) {
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${thumb.dataset.youtube}?autoplay=1&rel=0`;
        iframe.title = thumb.dataset.title || 'Vídeo';
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        stage.replaceChildren(iframe);
    } else {
        const img = document.createElement('img');
        img.src = thumb.dataset.src;
        img.alt = thumb.dataset.alt || '';
        stage.replaceChildren(img);
    }
}

document.querySelectorAll('[data-media]').forEach((media) => {
    media.querySelectorAll('.thumb').forEach((thumb) => {
        thumb.addEventListener('click', () => {
            if (thumb.getAttribute('aria-pressed') === 'true') return;
            showItem(media, thumb);
        });
    });
});

/* ---------- Prêmios: clique em uma foto da faixa para ampliar ---------- */
(() => {
    const dialog = document.querySelector('.lightbox');
    const big = dialog?.querySelector('.lightbox__img');
    if (!dialog || typeof dialog.showModal !== 'function') return;

    document.querySelectorAll('.award').forEach((btn) => {
        btn.addEventListener('click', () => {
            big.src = btn.dataset.full;
            big.alt = btn.dataset.alt || '';
            dialog.showModal();
        });
    });

    // Fecha ao clicar fora da imagem
    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.close();
    });
})();

/* ---------- Ano atual no rodapé ---------- */
document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
});
