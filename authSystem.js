// Authentication System for NOVARICE
// Handles user registration, login, and session management

// Initialize auth system
function initAuthSystem() {
    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([]));
    }
}

// Generate unique user ID
function generateUserId() {
    return 'USER_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Generate referral code
function generateReferralCode(name, number) {
    const namePrefix = name.substring(0, 3).toUpperCase();
    const numberSuffix = number.substring(number.length - 4);
    const random = Math.random().toString(36).substr(2, 3).toUpperCase();
    return namePrefix + numberSuffix + random;
}

// Validate phone number
function validatePhone(number) {
    // Must be 11 digits and start with 01
    return /^01[0-9]{9}$/.test(number);
}

// Check if user exists
function userExists(number) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    return users.some(user => user.number === number);
}

// Register new user
function registerUser(name, number, password, referralCode = '') {
    initAuthSystem();
    
    // Check if user already exists
    if (userExists(number)) {
        return {
            success: false,
            message: 'This mobile number is already registered'
        };
    }
    
    // Validate referral code if provided
    let referredBy = null;
    if (referralCode) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const referrer = users.find(user => user.referralCode === referralCode);
        
        if (!referrer) {
            return {
                success: false,
                message: 'Invalid referral code'
            };
        }
        
        referredBy = referrer.userId;
    }
    
    // Create new user
    const userId = generateUserId();
    const userReferralCode = generateReferralCode(name, number);
    
    const newUser = {
        userId: userId,
        name: name,
        number: number,
        password: password, // In production, this should be hashed
        referralCode: userReferralCode,
        referredBy: referredBy,
        balance: 0,
        totalDeposit: 0,
        totalWithdraw: 0,
        totalIncome: 0,
        referrals: [],
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
    };
    
    // Save user
    const users = JSON.parse(localStorage.getItem('users')) || [];
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // If referred, add to referrer's referral list and give bonus
    if (referredBy) {
        addReferralBonus(referredBy, userId, name);
    }
    
    // Set current user session
    setCurrentUser(newUser);
    
    // Initialize user data
    initializeUserData(userId);
    
    return {
        success: true,
        message: 'Registration successful',
        user: newUser
    };
}

// Login user
function loginUser(number, password) {
    initAuthSystem();
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.number === number && u.password === password);
    
    if (!user) {
        return {
            success: false,
            message: 'Invalid mobile number or password'
        };
    }
    
    // Update last login
    user.lastLogin = new Date().toISOString();
    const userIndex = users.findIndex(u => u.userId === user.userId);
    users[userIndex] = user;
    localStorage.setItem('users', JSON.stringify(users));
    
    // Set current user session
    setCurrentUser(user);
    
    // Load user data
    loadUserData(user.userId);
    
    return {
        success: true,
        message: 'Login successful',
        user: user
    };
}

// Set current user session
function setCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userId', user.userId);
    
    // Set user balance
    localStorage.setItem('userBalance', JSON.stringify(user.balance));
}

// Get current user
function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('isLoggedIn') === 'true';
}

// Logout user
function logoutUser() {
    // Save current balance to user record before logout
    const currentUser = getCurrentUser();
    if (currentUser) {
        saveUserData(currentUser.userId);
    }
    
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
    window.location.href = 'login.html';
}

// Initialize user data
function initializeUserData(userId) {
    // Set default balance
    localStorage.setItem('userBalance', JSON.stringify(0));
    
    // Initialize other data structures
    if (!localStorage.getItem('depositRequests')) {
        localStorage.setItem('depositRequests', JSON.stringify([]));
    }
    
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
    
    if (!localStorage.getItem('bonusData')) {
        const initialData = {
            dailyLogin: { claimed: false, amount: 50, lastClaim: null },
            watchAds: { adsWatched: 0, maxAds: 3, amountPerAd: 10 },
            referral: { pending: 0, amount: 100 },
            level: { currentLevel: 1, claimed: false, amount: 200 },
            milestone: { currentDay: 1, targetDay: 7, amount: 500 },
            event: { claimed: false, amount: 300 }
        };
        localStorage.setItem('bonusData', JSON.stringify(initialData));
    }
}

// Load user data
function loadUserData(userId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.userId === userId);
    
    if (user) {
        // Load user balance
        localStorage.setItem('userBalance', JSON.stringify(user.balance));
        
        // Load user-specific data if exists
        const userDataKey = `userData_${userId}`;
        const userData = localStorage.getItem(userDataKey);
        
        if (userData) {
            const data = JSON.parse(userData);
            
            if (data.depositRequests) {
                localStorage.setItem('depositRequests', JSON.stringify(data.depositRequests));
            }
            if (data.incomeData) {
                localStorage.setItem('incomeData', JSON.stringify(data.incomeData));
            }
            if (data.bonusData) {
                localStorage.setItem('bonusData', JSON.stringify(data.bonusData));
            }
            if (data.purchasedPackages) {
                localStorage.setItem('purchasedPackages', JSON.stringify(data.purchasedPackages));
            }
        }
    }
}

// Save user data
function saveUserData(userId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.userId === userId);
    
    if (userIndex !== -1) {
        // Update user balance
        const balance = parseFloat(localStorage.getItem('userBalance')) || 0;
        users[userIndex].balance = balance;
        
        // Save user record
        localStorage.setItem('users', JSON.stringify(users));
        
        // Save user-specific data
        const userDataKey = `userData_${userId}`;
        const userData = {
            depositRequests: JSON.parse(localStorage.getItem('depositRequests') || '[]'),
            incomeData: JSON.parse(localStorage.getItem('incomeData') || '{}'),
            bonusData: JSON.parse(localStorage.getItem('bonusData') || '{}'),
            purchasedPackages: JSON.parse(localStorage.getItem('purchasedPackages') || '[]')
        };
        
        localStorage.setItem(userDataKey, JSON.stringify(userData));
    }
}

// Add referral bonus
function addReferralBonus(referrerId, newUserId, newUserName) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const referrerIndex = users.findIndex(u => u.userId === referrerId);
    
    if (referrerIndex !== -1) {
        // Add to referrer's referral list
        if (!users[referrerIndex].referrals) {
            users[referrerIndex].referrals = [];
        }
        
        users[referrerIndex].referrals.push({
            userId: newUserId,
            name: newUserName,
            joinedAt: new Date().toISOString(),
            bonus: 100
        });
        
        // Add bonus to referrer's balance
        users[referrerIndex].balance += 100;
        
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Update current user in storage
function updateCurrentUser() {
    const currentUser = getCurrentUser();
    if (currentUser) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.userId === currentUser.userId);
        if (user) {
            localStorage.setItem('currentUser', JSON.stringify(user));
        }
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Sync user data to Firebase
async function syncToFirebase() {
    if (!isLoggedIn()) return;
    
    try {
        const currentUser = getCurrentUser();
        if (!currentUser) return;
        
        // Dynamically import Firebase functions
        const { syncUserDataToFirebase, getCurrentFirebaseUser } = await import('./firebase-helpers.js');
        
        const firebaseUser = getCurrentFirebaseUser();
        if (!firebaseUser) return;
        
        // Get all user data
        const userDataKey = `userData_${currentUser.userId}`;
        const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
        
        // Prepare complete data for sync
        const syncData = {
            name: currentUser.name,
            number: currentUser.number,
            balance: getUserBalance(),
            totalIncome: userData.totalIncome || 0,
            deposits: userData.deposits || [],
            purchasedPackages: userData.purchasedPackages || [],
            withdrawals: userData.withdrawals || [],
            referrals: currentUser.referrals || [],
            incomeHistory: userData.incomeHistory || [],
            bonusHistory: userData.bonusHistory || []
        };
        
        await syncUserDataToFirebase(firebaseUser.uid, syncData);
        console.log('User data synced to Firebase');
        
    } catch (error) {
        console.log('Firebase sync skipped:', error);
    }
}

// Auto-save user data periodically
setInterval(() => {
    if (isLoggedIn()) {
        const currentUser = getCurrentUser();
        if (currentUser) {
            saveUserData(currentUser.userId);
            // Also sync to Firebase
            syncToFirebase();
        }
    }
}, 30000); // Save every 30 seconds

// Save user data before page unload
window.addEventListener('beforeunload', () => {
    if (isLoggedIn()) {
        const currentUser = getCurrentUser();
        if (currentUser) {
            saveUserData(currentUser.userId);
        }
    }
});

// Sync to Firebase on page load
window.addEventListener('load', () => {
    if (isLoggedIn()) {
        syncToFirebase();
    }
});

// Initialize on load
initAuthSystem();
