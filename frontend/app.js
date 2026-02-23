// Config
const API_URL = 'http://localhost:3333/api';
const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&auto=format&fit=crop';

// DOM Elements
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
    btnEmptyAdd: document.getElementById('btn-empty-add')
};

// State
let products = [];

// App Initialization
function init() {
    setupEventListeners();
    fetchProducts();
}

function setupEventListeners() {
    // Navigation
    navBtns.home.addEventListener('click', () => switchView('home'));
    navBtns.add.addEventListener('click', () => switchView('add'));
    els.btnEmptyAdd.addEventListener('click', () => switchView('add'));

    // Header title click => Go Home
    document.querySelector('header h1').addEventListener('click', () => switchView('home'));

    // Form submission
    els.form.addEventListener('submit', handleAddProduct);
}

// Navigation Logic
function switchView(viewName) {
    // Update nav active state
    if (viewName === 'home') {
        navBtns.home.classList.add('active');
        fetchProducts(); // Refresh list when going home
    } else {
        navBtns.home.classList.remove('active');
    }

    // Hide all views, show target view
    Object.values(views).forEach(v => v.classList.remove('active-view'));
    views[viewName].classList.add('active-view');
}

// API Interactions & Render Logic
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
        els.error.textContent = 'Erro ao conectar com o servidor. Verifique se o backend está rodando na porta 3333.';
        toggleUIState('error');
    }
}

// Render Logic function
function renderProducts(items) {
    els.productsGrid.innerHTML = items.map(p => `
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
                <p class="card-artist">${escapeHTML(p.artist)}</p>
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
    const productData = {
        title: formData.get('title'),
        artist: formData.get('artist'),
        price: parseFloat(formData.get('price')),
        image_url: formData.get('image_url')
    };

    setFormLoading(true);

    try {
        const response = await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

        if (!response.ok) throw new Error('Erro ao salvar no servidor');

        // Success
        els.form.reset();
        switchView('home'); // Go back to list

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
            // Remove from local array and re-render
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

// UI Helpers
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

// Start Application
init();
