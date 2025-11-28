// Bonus System
// Initialize bonus data
function initBonusSystem() {
    if (!localStorage.getItem('bonusData')) {
        const initialData = {
            dailyLogin: { claimed: false, amount: 50, lastClaim: null },
            watchAds: { adsWatched: 0, maxAds: 3, amountPerAd: 10 },
            referral: { pending: 0, amount: 100 },
            level: { currentLevel: 2, claimed: true, amount: 200 },
            milestone: { currentDay: 3, targetDay: 7, amount: 500 },
            event: { claimed: false, amount: 300 }
        };
        localStorage.setItem('bonusData', JSON.stringify(initialData));
    }
}

// Get bonus data
function getBonusData() {
    initBonusSystem();
    return JSON.parse(localStorage.getItem('bonusData'));
}

// Save bonus data
function saveBonusData(data) {
    localStorage.setItem('bonusData', JSON.stringify(data));
}

// Calculate total available bonus
function calculateTotalBonus() {
    const data = getBonusData();
    let total = 0;
    
    // Daily login
    if (!data.dailyLogin.claimed) {
        total += data.dailyLogin.amount;
    }
    
    // Watch ads
    const remainingAds = data.watchAds.maxAds - data.watchAds.adsWatched;
    total += remainingAds * data.watchAds.amountPerAd;
    
    // Event bonus
    if (!data.event.claimed) {
        total += data.event.amount;
    }
    
    return total;
}

// Update total bonus display
function updateTotalBonus() {
    const total = calculateTotalBonus();
    const element = document.getElementById('totalBonusAmount');
    if (element) {
        element.textContent = formatCurrency(total);
    }
}

// Claim specific bonus
function claimBonus(type) {
    const data = getBonusData();
    let amount = 0;
    let message = '';
    
    switch(type) {
        case 'daily':
            if (!data.dailyLogin.claimed) {
                amount = data.dailyLogin.amount;
                data.dailyLogin.claimed = true;
                data.dailyLogin.lastClaim = new Date().toISOString();
                message = `Daily Login Bonus claimed! +${formatCurrency(amount)}`;
                
                // Update UI
                document.getElementById('dailyStatus').innerHTML = '<span class="status-badge claimed">Claimed</span>';
                const dailyBtn = document.querySelector('#dailyLoginCard .claim-btn');
                dailyBtn.classList.add('disabled');
                dailyBtn.disabled = true;
                dailyBtn.innerHTML = '<span>Come back tomorrow</span>';
            } else {
                showNotification('Daily bonus already claimed today!', 'info');
                return;
            }
            break;
            
        case 'ads':
            if (data.watchAds.adsWatched < data.watchAds.maxAds) {
                amount = data.watchAds.amountPerAd;
                data.watchAds.adsWatched++;
                const remaining = data.watchAds.maxAds - data.watchAds.adsWatched;
                message = `Ad watched! +${formatCurrency(amount)}`;
                
                // Update UI
                if (remaining > 0) {
                    document.getElementById('adsStatus').innerHTML = `<span class="status-badge available">${remaining} ads available</span>`;
                } else {
                    document.getElementById('adsStatus').innerHTML = '<span class="status-badge claimed">All watched</span>';
                    const adsBtn = document.querySelector('#watchAdsCard .claim-btn');
                    adsBtn.classList.add('disabled');
                    adsBtn.disabled = true;
                    adsBtn.innerHTML = '<span>Come back tomorrow</span>';
                }
            } else {
                showNotification('No more ads available today!', 'info');
                return;
            }
            break;
            
        case 'event':
            if (!data.event.claimed) {
                amount = data.event.amount;
                data.event.claimed = true;
                message = `Special Event Bonus claimed! +${formatCurrency(amount)}`;
                
                // Update UI
                document.getElementById('eventStatus').innerHTML = '<span class="status-badge claimed">Claimed</span>';
                const eventBtn = document.querySelector('#eventCard .claim-btn');
                eventBtn.classList.add('disabled');
                eventBtn.disabled = true;
                eventBtn.innerHTML = '<span>Claimed</span>';
            } else {
                showNotification('Event bonus already claimed!', 'info');
                return;
            }
            break;
            
        default:
            showNotification('Invalid bonus type', 'error');
            return;
    }
    
    // Save data
    saveBonusData(data);
    
    // Update user balance
    const newBalance = updateUserBalance(amount);
    
    // Update total bonus
    updateTotalBonus();
    
    // Show success notification
    showNotification(message, 'success');
    
    // Trigger balance update event
    window.dispatchEvent(new CustomEvent('depositApproved', { 
        detail: { amount: amount, newBalance: newBalance } 
    }));
}

// Claim all available bonuses
function claimAllBonuses() {
    const data = getBonusData();
    let totalAmount = 0;
    let claimedCount = 0;
    
    // Daily login
    if (!data.dailyLogin.claimed) {
        totalAmount += data.dailyLogin.amount;
        data.dailyLogin.claimed = true;
        data.dailyLogin.lastClaim = new Date().toISOString();
        claimedCount++;
        
        document.getElementById('dailyStatus').innerHTML = '<span class="status-badge claimed">Claimed</span>';
        const dailyBtn = document.querySelector('#dailyLoginCard .claim-btn');
        dailyBtn.classList.add('disabled');
        dailyBtn.disabled = true;
        dailyBtn.innerHTML = '<span>Come back tomorrow</span>';
    }
    
    // Watch ads
    const remainingAds = data.watchAds.maxAds - data.watchAds.adsWatched;
    if (remainingAds > 0) {
        totalAmount += remainingAds * data.watchAds.amountPerAd;
        data.watchAds.adsWatched = data.watchAds.maxAds;
        claimedCount++;
        
        document.getElementById('adsStatus').innerHTML = '<span class="status-badge claimed">All watched</span>';
        const adsBtn = document.querySelector('#watchAdsCard .claim-btn');
        adsBtn.classList.add('disabled');
        adsBtn.disabled = true;
        adsBtn.innerHTML = '<span>Come back tomorrow</span>';
    }
    
    // Event bonus
    if (!data.event.claimed) {
        totalAmount += data.event.amount;
        data.event.claimed = true;
        claimedCount++;
        
        document.getElementById('eventStatus').innerHTML = '<span class="status-badge claimed">Claimed</span>';
        const eventBtn = document.querySelector('#eventCard .claim-btn');
        eventBtn.classList.add('disabled');
        eventBtn.disabled = true;
        eventBtn.innerHTML = '<span>Claimed</span>';
    }
    
    if (claimedCount === 0) {
        showNotification('No bonuses available to claim!', 'info');
        return;
    }
    
    // Save data
    saveBonusData(data);
    
    // Update user balance
    const newBalance = updateUserBalance(totalAmount);
    
    // Update total bonus
    updateTotalBonus();
    
    // Show success notification
    showNotification(`${claimedCount} bonuses claimed! +${formatCurrency(totalAmount)}`, 'success');
    
    // Trigger balance update event
    window.dispatchEvent(new CustomEvent('depositApproved', { 
        detail: { amount: totalAmount, newBalance: newBalance } 
    }));
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? 'linear-gradient(135deg, #4CAF50, #45a049)' : 
                     type === 'error' ? 'linear-gradient(135deg, #f44336, #d32f2f)' : 
                     'linear-gradient(135deg, #2196F3, #1976D2)'};
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        font-weight: 600;
        z-index: 10000;
        animation: slideDown 0.5s ease;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        max-width: 90%;
        text-align: center;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideDown 0.5s ease reverse';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initBonusSystem();
    updateTotalBonus();
    
    // Check if daily bonus should reset
    const data = getBonusData();
    const lastClaim = data.dailyLogin.lastClaim;
    
    if (lastClaim) {
        const lastClaimDate = new Date(lastClaim);
        const today = new Date();
        
        // Reset if it's a new day
        if (lastClaimDate.toDateString() !== today.toDateString()) {
            data.dailyLogin.claimed = false;
            data.watchAds.adsWatched = 0;
            saveBonusData(data);
            
            // Update UI
            document.getElementById('dailyStatus').innerHTML = '<span class="status-badge available">Available</span>';
            const dailyBtn = document.querySelector('#dailyLoginCard .claim-btn');
            dailyBtn.classList.remove('disabled');
            dailyBtn.disabled = false;
            dailyBtn.innerHTML = '<span>Claim Now</span>';
            
            document.getElementById('adsStatus').innerHTML = '<span class="status-badge available">3 ads available</span>';
            const adsBtn = document.querySelector('#watchAdsCard .claim-btn');
            adsBtn.classList.remove('disabled');
            adsBtn.disabled = false;
            adsBtn.innerHTML = '<span>Watch Ad</span>';
            
            updateTotalBonus();
        }
    }
});
