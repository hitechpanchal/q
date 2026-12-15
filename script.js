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

// Global Event Listeners
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}

window.addEventListener('DOMContentLoaded', () => {
    const theme = normalizeTheme(localStorage.getItem('theme') || 'system');
    setTheme(theme);

    // Make each section header collapse its list
    document.querySelectorAll('.unit').forEach((unit) => {
        const header = unit.querySelector('h3');
        if (!header) return;
        header.style.cursor = 'pointer';
        header.addEventListener('click', (e) => {
            if (e.target.closest('.copy-links-btn')) return;
            unit.classList.toggle('collapsed');
        });

        const btn = document.createElement('button');
        btn.className = 'copy-links-btn';
        btn.type = 'button';
        btn.textContent = 'Copy';
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const links = Array.from(unit.querySelectorAll('a')).map((a) => a.href).join('\n');
            navigator.clipboard?.writeText(links).then(() => {
                btn.textContent = 'Copied';
                setTimeout(() => (btn.textContent = 'Copy'), 1200);
            });
        });
        header.appendChild(btn);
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
