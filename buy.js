// Get purchased packages from localStorage (user-specific)
function getPurchasedPackages() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        return [];
    }
    
    // Get user-specific packages
    const userDataKey = `userData_${currentUser.userId}`;
    const userData = localStorage.getItem(userDataKey);
    
    if (userData) {
        const data = JSON.parse(userData);
        return data.purchasedPackages || [];
    }
    
    // Fallback to general purchasedPackages (for backward compatibility)
    return JSON.parse(localStorage.getItem('purchasedPackages')) || [];
}

// Calculate days left
function getDaysLeft(purchaseDate, duration) {
    const purchase = new Date(purchaseDate);
    const expiry = new Date(purchase);
    expiry.setDate(expiry.getDate() + duration);
    
    const today = new Date();
    const diffTime = expiry - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 0;
}

// Calculate income earned
function calculateIncome(purchaseDate, dailyIncome, duration) {
    const purchase = new Date(purchaseDate);
    const today = new Date();
    const diffTime = today - purchase;
    const daysPassed = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    const earnedDays = Math.min(daysPassed, duration);
    return earnedDays * dailyIncome;
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// Load and display packages
async function loadPackages() {
    const packages = getPurchasedPackages();
    const container = document.getElementById('packagesContainer');
    const emptyState = document.getElementById('emptyState');
    
    // Always check if user is logged in
    const currentUser = getCurrentUser();
    if (!currentUser) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    // If no packages purchased, show empty state
    if (packages.length === 0) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    container.innerHTML = packages.map((pkg, index) => {
        const daysLeft = getDaysLeft(pkg.purchaseDate, pkg.duration);
        const isExpired = daysLeft === 0;
        const progress = isExpired ? 100 : Math.round(((pkg.duration - daysLeft) / pkg.duration) * 100);
        const incomeEarned = calculateIncome(pkg.purchaseDate, pkg.dailyIncome, pkg.duration);
        
        const expiryDate = new Date(pkg.purchaseDate);
        expiryDate.setDate(expiryDate.getDate() + pkg.duration);
        
        return `
            <div class="package-card ${isExpired ? 'expired' : 'active'}" data-status="${isExpired ? 'expired' : 'active'}" data-amount="${pkg.price}" data-expiry="${expiryDate.toISOString()}" data-income="${incomeEarned}">
                <div class="card-shine"></div>
                <div class="package-status-badge ${isExpired ? 'expired' : 'active'}">${isExpired ? 'Expired' : 'Active'}</div>
                
                <div class="package-header">
                    <h3 class="package-name">${pkg.ads} Ads Package</h3>
                    <p class="package-amount">৳${pkg.price.toLocaleString()}</p>
                </div>

                <div class="package-info-grid">
                    <div class="info-item">
                        <div class="info-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"/>
                                <polyline points="12 6 12 12 16 14"/>
                            </svg>
                        </div>
                        <div class="info-text">
                            <p class="info-label">Duration</p>
                            <p class="info-value">${pkg.duration} Days</p>
                        </div>
                    </div>

                    <div class="info-item">
                        <div class="info-icon highlight">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                            </svg>
                        </div>
                        <div class="info-text">
                            <p class="info-label">${isExpired ? 'Total Income' : 'Income Earned'}</p>
                            <p class="info-value income">৳${incomeEarned.toLocaleString()}</p>
                        </div>
                    </div>

                    <div class="info-item">
                        <div class="info-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                                <line x1="16" y1="2" x2="16" y2="6"/>
                                <line x1="8" y1="2" x2="8" y2="6"/>
                                <line x1="3" y1="10" x2="21" y2="10"/>
                            </svg>
                        </div>
                        <div class="info-text">
                            <p class="info-label">${isExpired ? 'Status' : 'Days Left'}</p>
                            <p class="info-value">${isExpired ? 'Completed' : daysLeft + ' Days'}</p>
                        </div>
                    </div>

                    <div class="info-item">
                        <div class="info-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                            </svg>
                        </div>
                        <div class="info-text">
                            <p class="info-label">Daily Income</p>
                            <p class="info-value">৳${pkg.dailyIncome.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                <div class="package-dates">
                    <div class="date-item">
                        <span class="date-label">Purchase:</span>
                        <span class="date-value">${formatDate(pkg.purchaseDate)}</span>
                    </div>
                    <div class="date-item">
                        <span class="date-label">${isExpired ? 'Expired:' : 'Expires:'}</span>
                        <span class="date-value">${formatDate(expiryDate)}</span>
                    </div>
                </div>

                <div class="progress-bar">
                    <div class="progress-fill ${isExpired ? 'complete' : ''}" style="width: ${progress}%"></div>
                </div>
                <p class="progress-text">${progress}% Complete</p>
                
                ${isExpired ? `
                    <button class="reinvest-btn" onclick="reinvestPackage(${index})">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="23 4 23 10 17 10"/>
                            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
                        </svg>
                        <span>Re-Invest</span>
                    </button>
                ` : ''}
            </div>
        `;
    }).join('');
    
    // Animate cards
    animateCards();
}

// Animate cards on load
function animateCards() {
    const cards = document.querySelectorAll('.package-card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Reinvest package
function reinvestPackage(index) {
    const packages = getPurchasedPackages();
    const pkg = packages[index];
    
    showMessage(`Redirecting to invest ${pkg.ads} Ads Package...`, 'success');
    
    setTimeout(() => {
        window.location.href = 'invest.html';
    }, 1500);
}

// Filter packages
const filterButtons = document.querySelectorAll('.filter-btn');
filterButtons.forEach(button => {
    button.addEventListener('click', function() {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        
        const filter = this.dataset.filter;
        const cards = document.querySelectorAll('.package-card');
        
        cards.forEach(card => {
            if (filter === 'all') {
                card.style.display = 'block';
            } else {
                card.style.display = card.dataset.status === filter ? 'block' : 'none';
            }
        });
    });
});

// Sort packages
function sortPackages(sortBy) {
    const container = document.querySelector('.packages-container');
    const cards = Array.from(document.querySelectorAll('.package-card'));
    
    cards.sort((a, b) => {
        switch(sortBy) {
            case 'amount':
                return parseInt(b.dataset.amount) - parseInt(a.dataset.amount);
            case 'expiry':
                return new Date(a.dataset.expiry) - new Date(b.dataset.expiry);
            case 'income':
                return parseInt(b.dataset.income) - parseInt(a.dataset.income);
            case 'date':
            default:
                return 0;
        }
    });
    
    cards.forEach(card => card.remove());
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        container.appendChild(card);
        
        setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 50);
    });
}

// Show message
function showMessage(text, type = 'success') {
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0.8);
        background: ${type === 'success' ? 'linear-gradient(135deg, #10b981 0%, #34d399 100%)' : 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)'};
        color: #ffffff;
        padding: 20px 30px;
        border-radius: 20px;
        box-shadow: 0 12px 40px rgba(16, 185, 129, 0.5);
        z-index: 10000;
        font-weight: 600;
        font-size: 16px;
        text-align: center;
        opacity: 0;
        transition: all 0.3s ease;
        max-width: 85%;
    `;
    message.textContent = text;
    
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.style.opacity = '1';
        message.style.transform = 'translate(-50%, -50%) scale(1)';
    }, 10);
    
    setTimeout(() => {
        message.style.opacity = '0';
        message.style.transform = 'translate(-50%, -50%) scale(0.8)';
        setTimeout(() => message.remove(), 300);
    }, 2000);
}

// Listen for storage changes (real-time updates)
window.addEventListener('storage', (e) => {
    if (e.key === 'purchasedPackages') {
        loadPackages();
    }
    // Also listen for user-specific data changes
    const currentUser = getCurrentUser();
    if (currentUser && e.key === `userData_${currentUser.userId}`) {
        loadPackages();
    }
});

// Listen for custom package purchase event
window.addEventListener('packagePurchased', (e) => {
    console.log('Package purchased event received', e.detail);
    loadPackages();
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadPackages();
});

console.log('NOVARICE My Packages Page Loaded! 📦');
