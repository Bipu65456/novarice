// Income System
// Initialize income data
function initIncomeSystem() {
    if (!localStorage.getItem('incomeData')) {
        const initialData = {
            todayIncome: 0,
            totalIncome: 0,
            weeklyIncome: 0,
            monthlyIncome: 0,
            adsWatched: 0,
            maxAds: 10,
            lastUpdate: new Date().toISOString(),
            history: []
        };
        localStorage.setItem('incomeData', JSON.stringify(initialData));
    }
}

// Get income data
function getIncomeData() {
    initIncomeSystem();
    return JSON.parse(localStorage.getItem('incomeData'));
}

// Save income data
function saveIncomeData(data) {
    localStorage.setItem('incomeData', JSON.stringify(data));
}

// Add income entry
function addIncome(amount, source) {
    const data = getIncomeData();
    const now = new Date();
    
    // Add to totals
    data.todayIncome += amount;
    data.totalIncome += amount;
    data.weeklyIncome += amount;
    data.monthlyIncome += amount;
    
    // Add to history
    data.history.unshift({
        amount: amount,
        source: source,
        date: now.toISOString(),
        dateString: now.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    });
    
    // Keep only last 100 entries
    if (data.history.length > 100) {
        data.history = data.history.slice(0, 100);
    }
    
    data.lastUpdate = now.toISOString();
    saveIncomeData(data);
    
    return data;
}

// Watch ad and earn
function watchAd() {
    const data = getIncomeData();
    
    if (data.adsWatched >= data.maxAds) {
        showNotification('No more ads available today!', 'info');
        return false;
    }
    
    const adIncome = 5; // ৳5 per ad
    data.adsWatched++;
    
    addIncome(adIncome, 'Ad Watch');
    updateIncomeDisplay();
    
    showNotification(`Ad watched! +৳${adIncome}`, 'success');
    return true;
}

// Update income display
function updateIncomeDisplay() {
    const data = getIncomeData();
    
    // Today's income
    document.getElementById('todayIncome').textContent = formatCurrency(data.todayIncome);
    
    // Total income
    document.getElementById('totalIncome').textContent = formatCurrency(data.totalIncome);
    
    // Weekly income
    document.getElementById('weeklyIncome').textContent = formatCurrency(data.weeklyIncome);
    
    // Monthly income
    document.getElementById('monthlyIncome').textContent = formatCurrency(data.monthlyIncome);
    
    // Ads stats
    const remaining = data.maxAds - data.adsWatched;
    document.getElementById('remainingAds').textContent = `${remaining} / ${data.maxAds}`;
    document.getElementById('adsWatched').textContent = data.adsWatched;
    
    // Today's date
    const today = new Date();
    document.getElementById('todayDate').textContent = today.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Open income history modal
function openIncomeHistory() {
    const modal = document.getElementById('historyModal');
    modal.classList.add('active');
    
    loadIncomeHistory();
}

// Close income history modal
function closeIncomeHistory() {
    const modal = document.getElementById('historyModal');
    modal.classList.remove('active');
}

// Load income history
function loadIncomeHistory() {
    const data = getIncomeData();
    const historyList = document.getElementById('historyList');
    
    if (data.history.length === 0) {
        historyList.innerHTML = `
            <div style="text-align: center; padding: 40px; color: rgba(255, 255, 255, 0.7);">
                <p>No income history yet</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    data.history.forEach(entry => {
        html += `
            <div class="history-item">
                <div class="history-info">
                    <h4>${entry.source}</h4>
                    <p>${entry.dateString}</p>
                </div>
                <div class="history-amount">+${formatCurrency(entry.amount)}</div>
            </div>
        `;
    });
    
    historyList.innerHTML = html;
}

// Check and reset daily data
function checkDailyReset() {
    const data = getIncomeData();
    const lastUpdate = new Date(data.lastUpdate);
    const now = new Date();
    
    // Reset if it's a new day
    if (lastUpdate.toDateString() !== now.toDateString()) {
        data.todayIncome = 0;
        data.adsWatched = 0;
        
        // Reset weekly if it's a new week
        const lastWeek = getWeekNumber(lastUpdate);
        const currentWeek = getWeekNumber(now);
        if (lastWeek !== currentWeek) {
            data.weeklyIncome = 0;
        }
        
        // Reset monthly if it's a new month
        if (lastUpdate.getMonth() !== now.getMonth() || lastUpdate.getFullYear() !== now.getFullYear()) {
            data.monthlyIncome = 0;
        }
        
        data.lastUpdate = now.toISOString();
        saveIncomeData(data);
    }
}

// Get week number
function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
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

// Listen for bonus claims and add to income
window.addEventListener('depositApproved', (e) => {
    // When bonus is claimed, add to income
    if (e.detail && e.detail.amount) {
        addIncome(e.detail.amount, 'Bonus Claimed');
        updateIncomeDisplay();
    }
});

// Listen for balance updates to refresh income display
window.addEventListener('balanceUpdated', (e) => {
    updateIncomeDisplay();
});

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('historyModal');
    if (e.target === modal) {
        closeIncomeHistory();
    }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initIncomeSystem();
    checkDailyReset();
    updateIncomeDisplay();
});
