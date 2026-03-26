// Z3N - AI Prompt Marketplace
// Main JavaScript File

// Supabase configuration
const supabaseUrl = 'https://qdgwllpywhdkccsisuoa.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkZ3dsbHB5d2hka2Njc2lzdW9hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NTE1MTgsImV4cCI6MjA5MDAyNzUxOH0.i-X-whVnN2nUnNwDehYP-v-5sPY59R2qacJozFR9fos';
const supabase = supabase.createClient(supabaseUrl, supabaseAnonKey);

// LemonSqueezy configuration (will be set from environment variables in production)
// For now, we'll use placeholders - in production these would come from config
const lemonSqueezyConfig = {
    apiKey: '', // Will be set from environment
    storeId: '', // Will be set from environment
    webhookSecret: '' // Will be set from environment
};

// State
let currentUser = null;
let prompts = [];
let cart = JSON.parse(localStorage.getItem('z3nCart')) || [];

// DOM Elements
const modalLogin = document.getElementById('loginModal');
const modalSignup = document.getElementById('signupModal');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const navActions = document.querySelector('.nav-actions');
const featuredPromptsGrid = document.getElementById('featuredPrompts');
const promptsGrid = document.getElementById('promptsGrid'); // In marketplace.html
const promptDetailContainer = document.getElementById('promptDetail'); // In prompt.html
const cartCount = document.getElementById('cartCount'); // In nav
const cartItemsContainer = document.getElementById('cartItems'); // In cart.html
const cartTotal = document.getElementById('cartTotal'); // In cart.html
const checkoutButton = document.getElementById('checkoutButton'); // In cart.html
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const joinForm = document.getElementById('joinForm');
const successMsg = document.getElementById('successMsg');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    await initSupabase();
    await checkAuth();
    await loadFeaturedPrompts();
    await loadMarketplacePrompts();
    updateCartCount();
    setupEventListeners();
});

// Initialize Supabase (already done above, but we can add real-time listeners here if needed)
async function initSupabase() {
    // We can set up real-time listeners for auth changes if needed
    supabase.auth.onAuthStateChange((event, session) => {
        if (session) {
            currentUser = session.user;
            updateUIForUser();
        } else {
            currentUser = null;
            updateUIForUser();
        }
    });
}

// Check current auth state
async function checkAuth() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (user) {
        currentUser = user;
        updateUIForUser();
    }
}

// Update UI based on auth state
function updateUIForUser() {
    if (navActions) {
        if (currentUser) {
            navActions.innerHTML = `
                <span class="user-greeting">Hi, ${currentUser.user_metadata?.full_name || currentUser.email.split('@')[0]}!</span>
                <button class="btn btn-ghost" onclick="logout()">Log out</button>
            `;
        } else {
            navActions.innerHTML = `
                <button class="btn btn-ghost" onclick="openModal('loginModal')">Log in</button>
                <button class="btn btn-primary" onclick="openModal('signupModal')">Sign up</button>
            `;
        }
    }
}

// Open modal
function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
    document.body.style.overflow = '';
}

// Switch modals
function switchModal(fromId, toId) {
    closeModal(fromId);
    setTimeout(() => openModal(toId), 200);
}

// Close all modals
function closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.classList.remove('active');
    });
    document.body.style.overflow = '';
}

// Show toast
function showToast(message, type = 'success') {
    toastMessage.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.add('active');
    setTimeout(() => {
        toast.classList.remove('active');
    }, 3000);
}

// Handle login
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    const { error } = await supabase.auth.signInWithPassword({
        email,
        password
    });
    
    if (error) {
        showToast(error.message, 'error');
        return;
    }
    
    showToast('Logged in successfully!');
    closeModal('loginModal');
    loginForm.reset();
}

// Handle signup
async function handleSignup(e) {
    e.preventDefault();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const fullName = document.getElementById('signupFullName').value.trim();
    
    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName
            }
        }
    });
    
    if (error) {
        showToast(error.message, 'error');
        return;
    }
    
    showToast('Account created! Please check your email to confirm.');
    closeModal('signupModal');
    signupForm.reset();
}

// Logout
async function logout() {
    await supabase.auth.signOut();
    showToast('Logged out successfully!');
    updateUIForUser();
    // Redirect to home if needed
    if (window.location.pathname.includes('dashboard') || window.location.pathname.includes('seller')) {
        window.location.href = 'index.html';
    }
}

// Load featured prompts for homepage
async function loadFeaturedPrompts() {
    if (!featuredPromptsGrid) return;
    
    try {
        const { data, error } = await supabase
            .from('prompts')
            .select('*')
            .eq('featured', true)
            .eq('status', 'approved')
            .limit(6);
        
        if (error) throw error;
        
        featuredPromptsGrid.innerHTML = '';
        data.forEach(prompt => {
            const card = createPromptCard(prompt);
            featuredPromptsGrid.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading featured prompts:', error);
        featuredPromptsGrid.innerHTML = '<p class="error">Failed to load prompts.</p>';
    }
}

// Load prompts for marketplace page
async function loadMarketplacePrompts(filters = {}) {
    if (!promptsGrid) return;
    
    try {
        let query = supabase
            .from('prompts')
            .select('*')
            .eq('status', 'approved');
        
        // Apply filters
        if (filters.category) {
            query = query.eq('category', filters.category);
        }
        if (filters.model) {
            query = query.eq('model', filters.model);
        }
        if (filters.difficulty) {
            query = query.eq('difficulty', filters.difficulty);
        }
        if (filters.search) {
            query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
        }
        
        const { data, error } = await query.order('sales_count', { ascending: false });
        
        if (error) throw error;
        
        prompts = data;
        renderPromptsGrid(prompts);
    } catch (error) {
        console.error('Error loading marketplace prompts:', error);
        if (promptsGrid) promptsGrid.innerHTML = '<p class="error">Failed to load prompts.</p>';
    }
}

// Render prompts grid
function renderPromptsGrid(promptsArray) {
    if (!promptsGrid) return;
    
    promptsGrid.innerHTML = '';
    promptsArray.forEach(prompt => {
        const card = createPromptCard(prompt);
        promptsGrid.appendChild(card);
    });
}

// Create a prompt card element
function createPromptCard(prompt) {
    const card = document.createElement('div');
    card.className = 'prompt-card';
    card.innerHTML = `
        <div class="prompt-card-content">
            <div class="prompt-icon">&#128221;</div>
            <h3>${prompt.title}</h3>
            <p>${prompt.description}</p>
            <div class="prompt-meta">
                <span>${prompt.model}</span>
                <span>${prompt.difficulty}</span>
                <span>$${prompt.price.toFixed(2)}</span>
            </div>
            <button class="btn btn-primary btn-sm" onclick="handleViewPrompt('${prompt.id}')">
                View Details
            </button>
        </div>
    `;
    return card;
}

// Handle viewing a prompt
function handleViewPrompt(promptId) {
    window.location.href = `prompt.html?id=${promptId}`;
}

// Load prompt detail for prompt.html
async function loadPromptDetail() {
    if (!promptDetailContainer) return;
    
    const urlParams = new URLSearchParams(window.location.search);
    const promptId = urlParams.get('id');
    
    if (!promptId) {
        promptDetailContainer.innerHTML = '<p>Prompt not found.</p>';
        return;
    }
    
    try {
        const { data, error } = await supabase
            .from('prompts')
            .select('*')
            .eq('id', promptId)
            .single();
        
        if (error) throw error;
        
        promptDetailContainer.innerHTML = createPromptDetailView(data);
    } catch (error) {
        console.error('Error loading prompt detail:', error);
        promptDetailContainer.innerHTML = '<p>Error loading prompt.</p>';
    }
}

// Create prompt detail view
function createPromptDetailView(prompt) {
    return `
        <div class="prompt-detail-header">
            <div class="prompt-detail-icon">&#128221;</div>
            <h1 class="prompt-detail-title">${prompt.title}</h1>
            <div class="prompt-detail-meta">
                <span>${prompt.model}</span>
                <span>${prompt.difficulty}</span>
                <span>$${prompt.price.toFixed(2)}</span>
            </div>
        </div>
        <div class="prompt-detail-description">
            <h2>Description</h2>
            <p>${prompt.description}</p>
        </div>
        <div class="prompt-detail-preview">
            <h2>Preview</h2>
            <div class="prompt-preview-content">
                ${prompt.prompt_text}
            </div>
        </div>
        <div class="prompt-detail-actions">
            <button class="btn btn-primary" onclick="handleAddToCart('${prompt.id}')">
                Add to Cart
            </button>
            <button class="btn btn-ghost" onclick="handleBuyNow('${prompt.id}')">
                Buy Now
            </button>
        </div>
        ${currentUser && currentUser.id === prompt.seller_id ? '' : `
        <div class="prompt-detail-reviews">
            <h2>Reviews (${prompt.reviews_count || 0})</h2>
            <div class="reviews-list">
                <!-- Reviews would be loaded here -->
            </div>
            <button class="btn btn-ghost" onclick="openModal('reviewModal')">
                Write a Review
            </button>
        </div>
        `}
    `;
}

// Handle adding to cart
function handleAddToCart(promptId) {
    const prompt = prompts.find(p => p.id === promptId);
    if (!prompt) return;
    
    // Check if already in cart
    const existingIndex = cart.findIndex(item => item.id === promptId);
    if (existingIndex >= 0) {
        cart[existingIndex].quantity += 1;
    } else {
        cart.push({ ...prompt, quantity: 1 });
    }
    
    saveCart();
    updateCartCount();
    showToast('Added to cart!');
}

// Handle buy now (go directly to checkout)
function handleBuyNow(promptId) {
    const prompt = prompts.find(p => p.id === promptId);
    if (!prompt) return;
    
    // Clear cart and add only this item
    cart = [{ ...prompt, quantity: 1 }];
    saveCart();
    updateCartCount();
    window.location.href = 'checkout.html';
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('z3nCart', JSON.stringify(cart));
}

// Update cart count in nav
function updateCartCount() {
    if (!cartCount) return;
    
    const totalItems = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'inline-block' : 'none';
}

// Load cart for cart.html
async function loadCart() {
    if (!cartItemsContainer || !cartTotal) return;
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
        cartTotal.textContent = '$0.00';
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = (item.price || 0) * (item.quantity || 1);
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h3>${item.title}</h3>
                <p>${item.description}</p>
            </div>
            <div class="cart-item-price">
                <p>${item.quantity} × $${(item.price || 0).toFixed(2)} = $${itemTotal.toFixed(2)}</p>
                <div class="cart-item-controls">
                    <button class="btn btn-sm btn-ghost" onclick="handleUpdateCartQuantity('${item.id}', ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button class="btn btn-sm btn-ghost" onclick="handleUpdateCartQuantity('${item.id}', ${item.quantity + 1})">+</span>
                    <button class="btn btn-sm btn-ghost" onclick="handleRemoveFromCart('${item.id}')">Remove</span>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });
    
    cartTotal.textContent = `$${total.toFixed(2)}`;
}

// Update cart quantity
function handleUpdateCartQuantity(promptId, newQuantity) {
    if (newQuantity < 1) {
        handleRemoveFromCart(promptId);
        return;
    }
    
    const item = cart.find(item => item.id === promptId);
    if (item) {
        item.quantity = newQuantity;
        saveCart();
        updateCartCount();
        loadCart(); // Reload cart view
    }
}

// Remove from cart
function handleRemoveFromCart(promptId) {
    cart = cart.filter(item => item.id !== promptId);
    saveCart();
    updateCartCount();
    loadCart(); // Reload cart view
}

// Handle checkout
async function handleCheckout(e) {
    e.preventDefault();
    
    if (cart.length === 0) {
        showToast('Your cart is empty', 'error');
        return;
    }
    
    // In a real implementation, we would create an order in Supabase first
    // Then redirect to LemonSqueezy checkout
    // For now, we'll simulate going to LemonSqueezy
    
    // Calculate total
    const total = cart.reduce((sum, item) => sum + ((item.price || 0) * (item.quantity || 1)), 0);
    
    // Prepare line items for LemonSqueezy
    const lineItems = cart.map(item => ({
        name: item.title,
        quantity: item.quantity,
        price: item.price * 100 // in cents
    }));
    
    // Redirect to LemonSqueezy checkout (this would be handled by their SDK or direct link)
    // For now, we'll just show a toast and clear cart for demo
    showToast('Redirecting to payment...');
    
    // Clear cart after successful payment (in real implementation, this would happen after webhook)
    // For demo purposes:
    setTimeout(() => {
        cart = [];
        saveCart();
        updateCartCount();
        window.location.href = 'index.html';
    }, 2000);
}

// Setup event listeners
function setupEventListeners() {
    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal-overlay');
            if (modal) closeModal(modal.id);
        });
    });
    
    // Click outside modal to close
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Forms
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
    if (joinForm) {
        joinForm.addEventListener('submit', (e) => {
            e.preventDefault();
            showToast('Thanks for joining! We\'ll be in touch.');
            joinForm.reset();
        });
    }
    if (checkoutButton) {
        checkoutButton.addEventListener('click', handleCheckout);
    }
    
    // Close modals with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
    
    // Close mobile menu when clicking a link
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });
    
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            mobileMenu.classList.toggle('active');
            document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
        });
    }
}

// Initialize the page based on current URL
function initPage() {
    const path = window.location.pathname;
    
    if (path.includes('marketplace.html')) {
        // Load marketplace prompts with any filters from URL
        const urlParams = new URLSearchParams(window.location.search);
        const filters = {};
        if (urlParams.get('category')) filters.category = urlParams.get('category');
        if (urlParams.get('model')) filters.model = urlParams.get('model');
        if (urlParams.get('difficulty')) filters.difficulty = urlParams.get('difficulty');
        if (urlParams.get('search')) filters.search = urlParams.get('search');
        loadMarketplacePrompts(filters);
        
        // Setup filter controls
        setupFilterControls(filters);
    }
    
    if (path.includes('prompt.html')) {
        loadPromptDetail();
    }
    
    if (path.includes('cart.html')) {
        loadCart();
    }
    
    if (path.includes('dashboard.html')) {
        loadDashboard();
    }
    
    if (path.includes('seller.html')) {
        loadSellerDashboard();
    }
    
    if (path.includes('create.html')) {
        // Initialize create prompt form
        initCreatePromptForm();
    }
}

// Setup filter controls for marketplace
function setupFilterControls(currentFilters) {
    const categorySelect = document.getElementById('filterCategory');
    const modelSelect = document.getElementById('filterModel');
    const difficultySelect = document.getElementById('filterDifficulty');
    const searchInput = document.getElementById('filterSearch');
    const filterForm = document.getElementById('filterForm');
    
    if (filterForm) {
        filterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const filters = {};
            if (categorySelect.value) filters.category = categorySelect.value;
            if (modelSelect.value) filters.model = modelSelect.value;
            if (difficultySelect.value) filters.difficulty = difficultySelect.value;
            if (searchInput.value.trim()) filters.search = searchInput.value.trim();
            
            // Update URL without page reload
            const url = new URL(window.location);
            url.search = new URLSearchParams(filters).toString();
            window.history.pushState({}, '', url);
            
            loadMarketplacePrompts(filters);
        });
    }
}

// Load dashboard
async function loadDashboard() {
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    // Load user stats, recent orders, etc.
    // Implementation would go here
    console.log('Loading dashboard for user:', currentUser.id);
}

// Load seller dashboard
async function loadSellerDashboard() {
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    // Load seller stats, prompts, earnings, etc.
    console.log('Loading seller dashboard for user:', currentUser.id);
}

// Initialize create prompt form
function initCreatePromptForm() {
    const form = document.getElementById('createPromptForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!currentUser) {
            showToast('Please log in to create prompts', 'error');
            return;
        }
        
        const title = document.getElementById('promptTitle').value.trim();
        const description = document.getElementById('promptDescription').value.trim();
        const promptText = document.getElementById('promptText').value.trim();
        const category = document.getElementById('promptCategory').value;
        const model = document.getElementById('promptModel').value;
        const difficulty = document.getElementById('promptDifficulty').value;
        const price = parseFloat(document.getElementById('promptPrice').value);
        
        if (!title || !description || !promptText || !category || !model || !difficulty || isNaN(price) || price <= 0) {
            showToast('Please fill in all fields correctly', 'error');
            return;
        }
        
        try {
            const { data, error } = await supabase
                .from('prompts')
                .insert({
                    seller_id: currentUser.id,
                    title,
                    description,
                    prompt_text: promptText,
                    category,
                    model,
                    difficulty,
                    price,
                    status: 'pending' // Needs approval
                });
            
            if (error) throw error;
            
            showToast('Prompt submitted for review!');
            form.reset();
            window.location.href = 'seller.html';
        } catch (error) {
            console.error('Error creating prompt:', error);
            showToast('Failed to create prompt', 'error');
        }
    });
}

// Initialize page
initPage();

// Export functions for use in HTML inline event handlers
window.openModal = openModal;
window.closeModal = closeModal;
window.switchModal = switchModal;
window.closeAllModals = closeAllModals;
window.showToast = showToast;
window.handleLogin = handleLogin;
window.handleSignup = handleSignup;
window.handleLogout = logout;
window.handleAddToCart = handleAddToCart;
window.handleBuyNow = handleBuyNow;
window.handleUpdateCartQuantity = handleUpdateCartQuantity;
window.handleRemoveFromCart = handleRemoveFromCart;
window.handleCheckout = handleCheckout;
window.handleViewPrompt = handleViewPrompt;