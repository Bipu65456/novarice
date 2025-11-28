// Load real user referral data
document.addEventListener('DOMContentLoaded', function() {
    loadReferralData();
});

// Load all referral data
function loadReferralData() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        console.log('No user logged in');
        return;
    }
    
    // Load referral code
    if (currentUser.referralCode) {
        document.getElementById('referralCode').textContent = currentUser.referralCode;
    }
    
    // Get user's referrals
    const referrals = currentUser.referrals || [];
    const totalReferred = referrals.length;
    
    // Calculate total referral income
    const totalIncome = referrals.reduce((sum, ref) => sum + (ref.bonus || 100), 0);
    
    // Update stats
    document.getElementById('totalReferred').textContent = totalReferred;
    document.getElementById('activeUsers').textContent = totalReferred; // All are considered active
    document.getElementById('totalReferralIncome').textContent = formatCurrency(totalIncome);
    
    // Update level stats
    document.getElementById('level1Users').textContent = totalReferred;
    document.getElementById('level1Earned').textContent = formatCurrency(totalIncome);
    
    // Load referral history
    loadReferralHistory(referrals);
    
    // Animate stats
    animateStats();
}

// Load referral history
function loadReferralHistory(referrals) {
    const historyList = document.getElementById('historyList');
    
    if (referrals.length === 0) {
        historyList.innerHTML = `
            <div class="empty-history" style="text-align: center; padding: 40px 20px; color: rgba(255, 255, 255, 0.6);">
                <p>No referral bonuses yet</p>
                <p style="font-size: 14px; margin-top: 10px;">Share your referral code to start earning!</p>
            </div>
        `;
        return;
    }
    
    // Sort by date (newest first)
    const sortedReferrals = [...referrals].sort((a, b) => {
        return new Date(b.joinedAt) - new Date(a.joinedAt);
    });
    
    // Display referrals
    historyList.innerHTML = sortedReferrals.map(ref => {
        const date = new Date(ref.joinedAt);
        const timeAgo = getTimeAgo(date);
        const bonus = ref.bonus || 100;
        
        return `
            <div class="history-item">
                <div class="history-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"/>
                    </svg>
                </div>
                <div class="history-details">
                    <p class="history-title">${ref.name} joined</p>
                    <p class="history-time">${timeAgo}</p>
                </div>
                <div class="history-amount">+৳${bonus.toLocaleString()}</div>
            </div>
        `;
    }).join('');
}

// Get time ago string
function getTimeAgo(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 30) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
}

// Animate stats
function animateStats() {
    const statValues = document.querySelectorAll('.stat-value');
    
    statValues.forEach(stat => {
        const finalValue = parseInt(stat.textContent);
        if (isNaN(finalValue) || finalValue === 0) return;
        
        let currentValue = 0;
        const increment = Math.ceil(finalValue / 30);
        const duration = 1000;
        const stepTime = duration / 30;
        
        const counter = setInterval(() => {
            currentValue += increment;
            if (currentValue >= finalValue) {
                stat.textContent = finalValue;
                clearInterval(counter);
            } else {
                stat.textContent = currentValue;
            }
        }, stepTime);
    });
}

// Navigation functionality
const navItems = document.querySelectorAll('.nav-item');

navItems.forEach(item => {
    item.addEventListener('click', function() {
        navItems.forEach(nav => nav.classList.remove('active'));
        this.classList.add('active');
    });
});

// Copy referral code
function copyCode() {
    const codeText = document.getElementById('referralCode').textContent;
    
    // Copy to clipboard
    navigator.clipboard.writeText(codeText).then(() => {
        const copyBtn = document.querySelector('.copy-btn');
        const originalText = copyBtn.innerHTML;
        
        // Change button text
        copyBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
            </svg>
            Copied!
        `;
        
        // Add success animation
        copyBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #34d399 100%)';
        
        // Reset after 2 seconds
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
            copyBtn.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy:', err);
    });
}

// Share button animations
const shareButtons = document.querySelectorAll('.share-btn');

shareButtons.forEach(button => {
    button.addEventListener('click', function() {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
        
        const platform = this.classList.contains('whatsapp') ? 'WhatsApp' :
                        this.classList.contains('messenger') ? 'Messenger' : 'Facebook';
        console.log(`Sharing on ${platform}`);
    });
});

// Level cards animation on scroll
const levelCards = document.querySelectorAll('.level-card');

const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateX(0)';
            }, index * 100);
        }
    });
}, observerOptions);

levelCards.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateX(-30px)';
    card.style.transition = 'all 0.5s ease-out';
    observer.observe(card);
});

// History items hover effect
const historyItems = document.querySelectorAll('.history-item');

historyItems.forEach(item => {
    item.addEventListener('mouseenter', function() {
        this.style.transform = 'translateX(8px)';
    });
    
    item.addEventListener('mouseleave', function() {
        this.style.transform = 'translateX(0)';
    });
});

// Invite button click effect
const inviteBtn = document.querySelector('.invite-btn');

inviteBtn.addEventListener('click', function() {
    this.style.transform = 'scale(0.98)';
    setTimeout(() => {
        this.style.transform = '';
    }, 150);
    
    console.log('Invite Friends clicked!');
});

console.log('NOVARICE Referral Page Loaded! 🎁');
