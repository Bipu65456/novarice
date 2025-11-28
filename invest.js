// Default package pricing (admin can override)
const defaultPackages = [
    { ads: 10, price: 500, duration: 30, dailyIncome: 25 },
    { ads: 15, price: 750, duration: 30, dailyIncome: 38 },
    { ads: 20, price: 1000, duration: 30, dailyIncome: 50 },
    { ads: 30, price: 1500, duration: 30, dailyIncome: 75 },
    { ads: 50, price: 2500, duration: 30, dailyIncome: 125 },
    { ads: 100, price: 5000, duration: 30, dailyIncome: 250 }
];

// Initialize packages in localStorage if not exists
function initializePackages() {
    let packages = localStorage.getItem('adPackages');
    if (!packages) {
        localStorage.setItem('adPackages', JSON.stringify(defaultPackages));
        return defaultPackages;
    }
    return JSON.parse(packages);
}

// Get current packages
function getPackages() {
    return JSON.parse(localStorage.getItem('adPackages')) || defaultPackages;
}

// Load and display packages
function loadPackages() {
    const packages = getPackages();
    const container = document.getElementById('packagesContainer');
    
    container.innerHTML = packages.map(pkg => `
        <div class="package-card" data-ads="${pkg.ads}" data-price="${pkg.price}">
            <div class="package-header">
                <h3 class="package-title">${pkg.ads} Ads</h3>
                <div class="package-badge">${pkg.duration} Days</div>
            </div>
            <div class="daily-income-highlight">
                <div class="income-label">Daily Income</div>
                <div class="income-amount">৳${pkg.dailyIncome || 0}</div>
            </div>
            <div class="package-details">
                <div class="detail-row">
                    <span class="detail-label">Total Price</span>
                    <span class="detail-value">৳${pkg.price.toLocaleString()}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Total Earnings</span>
                    <span class="detail-value">৳${((pkg.dailyIncome || 0) * pkg.duration).toLocaleString()}</span>
                </div>
            </div>
            <button class="buy-btn" onclick="buyPackage(${pkg.ads}, ${pkg.price}, ${pkg.dailyIncome || 0}, ${pkg.duration})">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="9" cy="21" r="1"/>
                    <circle cx="20" cy="21" r="1"/>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                </svg>
                Buy Now
            </button>
        </div>
    `).join('');
    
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

// Buy package function
function buyPackage(ads, price, dailyIncome, duration) {
    const button = event.target.closest('.buy-btn');
    
    // Check if user has sufficient balance
    const currentBalance = getUserBalance();
    if (currentBalance < price) {
        showErrorMessage('Insufficient balance! Please deposit funds first.');
        return;
    }
    
    // Scale animation
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
        button.style.transform = '';
    }, 150);
    
    // Get package details
    const packages = getPackages();
    const packageData = packages.find(pkg => pkg.ads === ads);
    
    if (!packageData) {
        alert('Package not found!');
        return;
    }
    
    // Deduct balance
    updateUserBalance(-price);
    
    // Create purchase record
    const purchase = {
        ads: ads,
        price: price,
        duration: duration,
        dailyIncome: dailyIncome,
        purchaseDate: new Date().toISOString(),
        id: Date.now(),
        userId: getCurrentUser()?.userId || 'unknown'
    };
    
    // Save to user-specific purchased packages
    const currentUser = getCurrentUser();
    if (currentUser) {
        const userDataKey = `userData_${currentUser.userId}`;
        const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
        
        if (!userData.purchasedPackages) {
            userData.purchasedPackages = [];
        }
        
        userData.purchasedPackages.push(purchase);
        localStorage.setItem(userDataKey, JSON.stringify(userData));
        
        // Also save to general storage for backward compatibility
        let purchasedPackages = JSON.parse(localStorage.getItem('purchasedPackages')) || [];
        purchasedPackages.push(purchase);
        localStorage.setItem('purchasedPackages', JSON.stringify(purchasedPackages));
        
        // Save to user record
        saveUserData(currentUser.userId);
        
        // Save to Firebase (async, won't block)
        savePackageToFirebase(currentUser.userId, purchase);
        
        // Trigger event for real-time updates
        window.dispatchEvent(new CustomEvent('packagePurchased', {
            detail: {
                ads: ads,
                price: price,
                dailyIncome: dailyIncome,
                duration: duration,
                userId: currentUser.userId
            }
        }));
    }
    
    console.log(`Buying ${ads} Ads Package for ৳${price} with daily income ৳${dailyIncome}`);
    
    // Show success message
    showPurchaseMessage(ads, price, dailyIncome);
}

// Calculate daily income based on ads count
function calculateDailyIncome(ads) {
    // Simple formula: ads * 2.5 BDT per ad
    return ads * 2.5;
}

// Show purchase message
function showPurchaseMessage(ads, price, dailyIncome) {
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0.8);
        background: linear-gradient(135deg, #10b981 0%, #34d399 100%);
        color: #ffffff;
        padding: 25px 35px;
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
    message.innerHTML = `
        <div style="font-size: 40px; margin-bottom: 15px;">✓</div>
        <div style="font-size: 18px; font-weight: 700; margin-bottom: 8px;">Purchase Successful!</div>
        <div style="font-size: 16px; margin-bottom: 5px;">${ads} Ads Package</div>
        <div style="font-size: 14px; opacity: 0.9; margin-bottom: 5px;">Total: ৳${price.toLocaleString()}</div>
        <div style="font-size: 14px; opacity: 0.9; margin-bottom: 10px;">Daily Income: ৳${dailyIncome}</div>
        <div style="font-size: 13px; opacity: 0.85;">View in My Packages</div>
    `;
    
    document.body.appendChild(message);
    
    // Animate in
    setTimeout(() => {
        message.style.opacity = '1';
        message.style.transform = 'translate(-50%, -50%) scale(1)';
    }, 10);
    
    // Remove after 3 seconds and redirect
    setTimeout(() => {
        message.style.opacity = '0';
        message.style.transform = 'translate(-50%, -50%) scale(0.8)';
        setTimeout(() => {
            message.remove();
            // Optionally redirect to buy page
            // window.location.href = 'buy.html';
        }, 300);
    }, 3000);
}

// Navigation functionality
const navItems = document.querySelectorAll('.nav-item');
navItems.forEach(item => {
    item.addEventListener('click', function() {
        navItems.forEach(nav => nav.classList.remove('active'));
        this.classList.add('active');
    });
});

// Listen for package updates from admin
window.addEventListener('storage', (e) => {
    if (e.key === 'adPackages') {
        console.log('Packages updated from admin panel');
        loadPackages();
    }
});

// Listen for packagesUpdated event
window.addEventListener('packagesUpdated', (e) => {
    console.log('Packages updated event received', e.detail);
    loadPackages();
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializePackages();
    loadPackages();
});

// Show error message
function showErrorMessage(text) {
    const message = document.createElement('div');
    message.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0.8);
        background: linear-gradient(135deg, #ef4444 0%, #f87171 100%);
        color: #ffffff;
        padding: 20px 30px;
        border-radius: 20px;
        box-shadow: 0 12px 40px rgba(239, 68, 68, 0.5);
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
    }, 3000);
}

// Save package to Firebase
async function savePackageToFirebase(userId, packageData) {
    try {
        // Dynamically import Firebase function
        const { savePackagePurchaseFirebase, getCurrentFirebaseUser } = await import('./firebase-helpers.js');
        
        const firebaseUser = getCurrentFirebaseUser();
        if (firebaseUser) {
            const newBalance = getUserBalance();
            await savePackagePurchaseFirebase(firebaseUser.uid, packageData, newBalance);
            console.log('Package saved to Firebase');
        }
    } catch (error) {
        console.log('Firebase package save skipped:', error);
    }
}

console.log('NOVARICE Ad Purchase Packages Loaded! 📦');
