/**
 * Q by Hitz - Interactive Logic
 */

const VALID_THEMES = new Set([
    'system', 'pure-white', 'zen', 'solarized-light', 'github-light',
    'pure-black', 'dark', 'github-dark', 'one-dark-pro', 'dracula'
]);

const normalizeTheme = (theme) => (VALID_THEMES.has(theme) ? theme : 'system');

const setTheme = (theme) => {
    theme = normalizeTheme(theme);
    const html = document.documentElement;
    if (theme === 'system') {
        html.removeAttribute('data-theme');
    } else {
        html.setAttribute('data-theme', theme);
    }
    localStorage.setItem('theme', theme);

    // Update Active State in Drawer
    document.querySelectorAll('.theme-card').forEach((item) => {
        item.classList.toggle('active', item.getAttribute('data-theme-id') === theme);
    });

    // Auto-close hamburger menu if it's open
    const navToggle = document.getElementById('nav-toggle');
    if (navToggle) navToggle.checked = false;
};

const applyStaggeredAnimation = () => {
    const visibleCards = Array.from(document.querySelectorAll('.theme-card')).filter(
        (card) => card.style.display !== 'none'
    );
    visibleCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.03}s`; // FASTER STAGGER
        // Re-trigger animation
        card.style.animation = 'none';
        card.offsetHeight; // Force reflow
        card.style.animation = '';
    });
};

const filterThemes = () => {
    const query = document.getElementById('theme-search').value.toLowerCase();
    const activeTab = document.querySelector('.filter-tab.active').getAttribute('data-filter');

    document.querySelectorAll('.theme-card').forEach((card) => {
        const name = card.querySelector('.theme-name').textContent.toLowerCase();
        const type = card.getAttribute('data-theme-type');
        const matchesSearch = name.includes(query);
        const matchesTab = activeTab === 'all' || type === activeTab;

        card.style.display = matchesSearch && matchesTab ? 'flex' : 'none';
    });

    applyStaggeredAnimation();
};

const setFilterTab = (tab) => {
    document.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    filterThemes();
};

const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.addEventListener('scroll', () => {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    btn.style.display = window.scrollY > 300 ? 'flex' : 'none';
});

document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        document.getElementById('link-search')?.focus();
    }
    if (e.key === 'Escape') {
        const toggle = document.getElementById('nav-toggle');
        if (toggle) toggle.checked = false;
        document.getElementById('link-search')?.blur();
    }
});

const filterLinks = () => {
    const query = (document.getElementById('link-search')?.value || '').toLowerCase().trim();
    document.querySelectorAll('.unit').forEach((unit) => {
        let visible = 0;
        unit.querySelectorAll('li').forEach((item) => {
            const match = !query || item.textContent.toLowerCase().includes(query);
            item.style.display = match ? '' : 'none';
            if (match) visible += 1;
        });
        unit.style.display = query && visible === 0 ? 'none' : '';
    });
};

const getFavorites = () => {
    try { return JSON.parse(localStorage.getItem('q-favorites') || '[]'); }
    catch (e) { return []; }
};

const saveFavorites = (list) => {
    localStorage.setItem('q-favorites', JSON.stringify(list));
};

const isFavorite = (href) => getFavorites().some((f) => f.href === href);

const renderFavorites = () => {
    const section = document.getElementById('favorites');
    const list = document.getElementById('favorites-list');
    if (!section || !list) return;
    const favs = getFavorites();
    list.innerHTML = '';
    if (favs.length === 0) {
        section.style.display = 'none';
        return;
    }
    section.style.display = '';
    favs.forEach((f) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = f.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = f.label;
        li.appendChild(a);
        list.appendChild(li);
    });
};

const toggleFavorite = (href, label, btn) => {
    const favs = getFavorites();
    const idx = favs.findIndex((f) => f.href === href);
    if (idx >= 0) {
        favs.splice(idx, 1);
        btn.classList.remove('starred');
        btn.textContent = '\u2606';
        btn.title = 'Add to favorites';
    } else {
        favs.push({ href, label });
        btn.classList.add('starred');
        btn.textContent = '\u2605';
        btn.title = 'Remove from favorites';
    }
    saveFavorites(favs);
    renderFavorites();
};

const renderCustomCategories = () => {
    const container = document.getElementById('content-container');
    if (!container) return;
    const cats = (window.CUSTOM_CATEGORIES || []);
    cats.forEach((cat) => {
        const section = document.createElement('section');
        section.className = 'unit';
        const header = document.createElement('h3');
        header.textContent = cat.name;
        section.appendChild(header);
        const flex = document.createElement('div');
        flex.className = 'flex-container';
        const ol = document.createElement('ol');
        cat.links.forEach((link) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = link.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = link.label;
            li.appendChild(a);
            ol.appendChild(li);
        });
        flex.appendChild(ol);
        section.appendChild(flex);
        container.appendChild(section);
    });
};

const applyExtraLinks = () => {
    const extra = window.EXTRA_LINKS || {};
    Object.keys(extra).forEach((catId) => {
        const section = document.getElementById(catId);
        if (!section) return;
        const ol = section.querySelector('.flex-container ol');
        if (!ol) return;
        (extra[catId] || []).forEach((link) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = link.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = link.label;
            li.appendChild(a);
            ol.appendChild(li);
        });
    });
};

// Global Event Listeners
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}

window.addEventListener('DOMContentLoaded', () => {
    const theme = normalizeTheme(localStorage.getItem('theme') || 'system');
    setTheme(theme);

    renderCustomCategories();
    applyExtraLinks();

    // Add star buttons to every link
    document.querySelectorAll('.unit a').forEach((a) => {
        if (a.closest('#favorites')) return;
        const btn = document.createElement('button');
        btn.className = 'star-btn' + (isFavorite(a.href) ? ' starred' : '');
        btn.type = 'button';
        btn.textContent = isFavorite(a.href) ? '\u2605' : '\u2606';
        btn.title = isFavorite(a.href) ? 'Remove from favorites' : 'Add to favorites';
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(a.href, a.textContent.trim(), btn);
        });
        a.parentElement.appendChild(btn);
    });

    renderFavorites();

    // Make each section header collapse its list
    document.querySelectorAll('.unit').forEach((unit) => {
        const header = unit.querySelector('h3');
        if (!header) return;
        header.style.cursor = 'pointer';
        header.addEventListener('click', () => {
            unit.classList.toggle('collapsed');
        });
    });

    // Close menu on brand click
    const navBrand = document.querySelector('.nav-brand');
    if (navBrand) {
        navBrand.addEventListener('click', () => {
            const navToggle = document.getElementById('nav-toggle');
            if (navToggle) navToggle.checked = false;
        });
    }

    // Watch for drawer opening to trigger animation
    const navToggle = document.getElementById('nav-toggle');
    if (navToggle) {
        navToggle.addEventListener('change', () => {
            if (navToggle.checked) {
                applyStaggeredAnimation();
            }
        });
    }
});
