const API_URL = 'http://localhost:3333/api';
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop';

const navBtns = {
    home: document.getElementById('nav-home'),
    add: document.getElementById('nav-add')
};
const views = {
    home: document.getElementById('view-home'),
    add: document.getElementById('view-add')
};
const els = {
    productsGrid: document.getElementById('products-grid'),
    loading: document.getElementById('loading'),
    error: document.getElementById('error-message'),
    empty: document.getElementById('empty-state'),
    form: document.getElementById('add-product-form'),
    submitBtn: document.getElementById('submit-btn'),
    btnEmptyAdd: document.getElementById('btn-empty-add'),
    sortSelect: document.getElementById('sort-select'),
    btnGridToggle: document.getElementById('btn-grid-toggle'),
    btnThemeToggle: document.getElementById('btn-theme-toggle')
};

let products = [];

function init() {
    setupEventListeners();
    fetchProducts();
}

function setupEventListeners() {
    navBtns.home.addEventListener('click', () => switchView('home'));
    navBtns.add.addEventListener('click', () => switchView('add'));
    els.btnEmptyAdd.addEventListener('click', () => switchView('add'));

    document.querySelector('header h1').addEventListener('click', () => switchView('home'));

    els.form.addEventListener('submit', handleAddProduct);

    if (els.sortSelect) {
        els.sortSelect.addEventListener('change', () => {
            if (products && products.length > 0) {
                renderProducts(products);
            }
        });
    }

    if (els.btnGridToggle) els.btnGridToggle.addEventListener('click', toggleGridSize);
    if (els.btnThemeToggle) els.btnThemeToggle.addEventListener('click', toggleTheme);
}

function toggleGridSize() {
    els.productsGrid.classList.toggle('small-grid');
    const isSmall = els.productsGrid.classList.contains('small-grid');

    const iconLarge = '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><rect x="2" y="2" width="14" height="14" rx="2" /></svg>';
    const iconSmall = '<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><rect x="1" y="7" width="4" height="4" rx="1" /><rect x="7" y="7" width="4" height="4" rx="1" /><rect x="13" y="7" width="4" height="4" rx="1" /></svg>';

    els.btnGridToggle.innerHTML = isSmall ? iconSmall : iconLarge;
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');

    const iconMoon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
    const iconSun = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>';

    els.btnThemeToggle.innerHTML = isDark ? iconSun : iconMoon;
}

function switchView(viewName) {
    if (viewName === 'home') {
        navBtns.home.classList.add('active');
        fetchProducts();
    } else {
        navBtns.home.classList.remove('active');
    }

    Object.values(views).forEach(v => {
        v.classList.remove('active-view');
        v.classList.add('hidden');
    });
    views[viewName].classList.add('active-view');
    views[viewName].classList.remove('hidden');
}

async function fetchProducts() {
    toggleUIState('loading');

    try {
        const response = await fetch(`${API_URL}/products`);
        if (!response.ok) throw new Error('Falha ao carregar os dados');

        products = await response.json();

        if (products.length === 0) {
            toggleUIState('empty');
        } else {
            renderProducts(products);
            toggleUIState('success');
        }
    } catch (err) {
        console.error('Fetch error:', err);
        els.error.textContent = 'Erro ao conectar. Verifique o backend.';
        toggleUIState('error');
    }
}

function renderProducts(items) {
    const sortValue = els.sortSelect ? els.sortSelect.value : 'newest';
    let sortedItems = [...items];

    switch (sortValue) {
        case 'newest':
            sortedItems.sort((a, b) => b.id - a.id);
            break;
        case 'oldest':
            sortedItems.sort((a, b) => a.id - b.id);
            break;
        case 'name_asc':
            sortedItems.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'artist_asc':
            sortedItems.sort((a, b) => a.artist.localeCompare(b.artist));
            break;
        case 'category':
            sortedItems.sort((a, b) => (a.category || '').localeCompare(b.category || ''));
            break;
        case 'price_asc':
            sortedItems.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
            break;
        case 'price_desc':
            sortedItems.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
            break;
    }

    els.productsGrid.innerHTML = sortedItems.map(p => `
        <div class="card" data-id="${p.id}">
            <div class="card-img-container">
                <img
                    src="${p.image_url || DEFAULT_IMAGE}"
                    alt="Capa do álbum ${escapeHTML(p.title)}"
                    class="card-img"
                    onerror="this.src='${DEFAULT_IMAGE}'"
                >
            </div>
            <div class="card-content">
                <h3 class="card-title">${escapeHTML(p.title)}</h3>
                <p class="card-artist" style="margin-bottom:0.2rem;">${escapeHTML(p.artist)}</p>
                <div style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1rem;">
                    ${p.category ? `<span style="background-color: var(--accent-color); color: white; padding: 2px 8px; border-radius: 12px; margin-bottom: 0.4rem; display: inline-block; font-size: 0.75rem; font-weight: 600;">${escapeHTML(p.category)}</span><br>` : ''}
                    ${p.genre ? `<span>${escapeHTML(p.genre)}</span>` : ''}
                    ${p.release_year ? `<span> • ${p.release_year}</span>` : ''}
                </div>
                <div class="card-price-container">
                    <div class="card-price">R$ ${Number(p.price).toFixed(2).replace('.', ',')}</div>
                </div>
                <button onclick="deleteProduct(${p.id})" class="delete-btn">
                    Apagar Produto
                </button>
            </div>
        </div>
    `).join('');
}

async function handleAddProduct(e) {
    e.preventDefault();

    const formData = new FormData(els.form);

    let parsedPrice = formData.get('price');
    if (typeof parsedPrice === 'string') {
        parsedPrice = parsedPrice.replace(',', '.');
    }

    const productData = {
        title: formData.get('title'),
        artist: formData.get('artist'),
        category: formData.get('category'),
        release_year: formData.get('release_year') ? parseInt(formData.get('release_year'), 10) : null,
        genre: formData.get('genre'),
        price: parseFloat(parsedPrice),
        image_url: formData.get('image_url') || ''
    };

    setFormLoading(true);

    try {
        const response = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        if (!response.ok) throw new Error('Erro ao salvar no servidor');

        els.form.reset();
        switchView('home');

    } catch (err) {
        console.error('Save error:', err);
        alert('Erro ao salvar produto. Conexão com servidor falhou.');
    } finally {
        setFormLoading(false);
    }
}

window.deleteProduct = async function (id) {
    if (!confirm('Tem certeza que deseja apagar este produto?')) return;

    try {
        const response = await fetch(`${API_URL}/products/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            products = products.filter(p => p.id !== id);
            if (products.length === 0) {
                toggleUIState('empty');
            } else {
                renderProducts(products);
            }
        } else {
            alert('Falha ao apagar produto.');
        }
    } catch (err) {
        console.error('Delete error:', err);
        alert('Erro ao apagar. Verifique a conexão com o servidor.');
    }
};

function toggleUIState(state) {
    els.loading.classList.add('hidden');
    els.error.classList.add('hidden');
    els.empty.classList.add('hidden');
    els.productsGrid.classList.add('hidden');

    switch (state) {
        case 'loading': els.loading.classList.remove('hidden'); break;
        case 'error': els.error.classList.remove('hidden'); break;
        case 'empty': els.empty.classList.remove('hidden'); break;
        case 'success': els.productsGrid.classList.remove('hidden'); break;
    }
}

function setFormLoading(isLoading) {
    els.submitBtn.disabled = isLoading;
    els.submitBtn.textContent = isLoading ? 'Salvando...' : 'Salvar Produto';
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g,
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag])
    );
}

init();
