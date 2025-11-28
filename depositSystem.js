// Deposit System - Shared functionality between user and admin
// This simulates a backend using localStorage

// Initialize system
function initDepositSystem() {
    if (!localStorage.getItem('depositRequests')) {
        localStorage.setItem('depositRequests', JSON.stringify([]));
    }
    if (!localStorage.getItem('userBalance')) {
        localStorage.setItem('userBalance', JSON.stringify(15750));
    }
    if (!localStorage.getItem('userId')) {
        localStorage.setItem('userId', 'user_' + Math.random().toString(36).substr(2, 9));
    }
}

// Get current user balance
function getUserBalance() {
    return parseFloat(localStorage.getItem('userBalance')) || 0;
}

// Update user balance
function updateUserBalance(amount) {
    const currentBalance = getUserBalance();
    const newBalance = currentBalance + amount;
    localStorage.setItem('userBalance', JSON.stringify(newBalance));
    
    // Trigger custom event for real-time balance updates across all pages
    window.dispatchEvent(new CustomEvent('balanceUpdated', { 
        detail: { 
            oldBalance: currentBalance,
            newBalance: newBalance,
            change: amount
        } 
    }));
    
    return newBalance;
}

// Create deposit request
function createDepositRequest(amount, method, userNumber, transactionId = '') {
    initDepositSystem();
    
    const requests = getDepositRequests();
    const userId = localStorage.getItem('userId');
    const currentUser = getCurrentUser();
    const userName = currentUser ? (currentUser.name || currentUser.username) : 'User';
    
    const newRequest = {
        id: 'DEP_' + Date.now(),
        userId: userId,
        userName: userName,
        amount: parseFloat(amount),
        method: method,
        userNumber: userNumber,
        transactionId: transactionId,
        status: 'pending',
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    requests.push(newRequest);
    localStorage.setItem('depositRequests', JSON.stringify(requests));
    
    // Also save to user-specific data
    const userDataKey = `userData_${userId}`;
    const userData = JSON.parse(localStorage.getItem(userDataKey) || '{}');
    if (!userData.deposits) {
        userData.deposits = [];
    }
    userData.deposits.push(newRequest);
    localStorage.setItem(userDataKey, JSON.stringify(userData));
    
    // Try to save to Firebase (async, won't block)
    saveDepositToFirebase(userId, newRequest);
    
    // Trigger storage event for real-time updates
    window.dispatchEvent(new Event('depositRequestCreated'));
    
    return newRequest;
}

// Save deposit to Firebase depositRequests collection
async function saveDepositToFirebase(userId, depositData) {
    try {
        // Dynamically import Firebase function
        const { createDepositRequestCollection, getCurrentFirebaseUser } = await import('./firebase-helpers.js');
        
        const firebaseUser = getCurrentFirebaseUser();
        if (firebaseUser) {
            const result = await createDepositRequestCollection(depositData);
            if (result.success) {
                console.log('✅ Deposit saved to depositRequests collection');
            } else {
                console.error('❌ Failed to save deposit:', result.message);
            }
        }
    } catch (error) {
        console.log('⚠️ Firebase deposit save skipped:', error);
    }
}

// Get all deposit requests
function getDepositRequests() {
    initDepositSystem();
    return JSON.parse(localStorage.getItem('depositRequests')) || [];
}

// Get pending deposit requests
function getPendingDepositRequests() {
    return getDepositRequests().filter(req => req.status === 'pending');
}

// Get user's deposit requests
function getUserDepositRequests() {
    const userId = localStorage.getItem('userId');
    return getDepositRequests().filter(req => req.userId === userId);
}

// Approve deposit request (Admin only)
function approveDepositRequest(requestId) {
    const requests = getDepositRequests();
    const requestIndex = requests.findIndex(req => req.id === requestId);
    
    if (requestIndex === -1) {
        return { success: false, message: 'Request not found' };
    }
    
    const request = requests[requestIndex];
    
    if (request.status !== 'pending') {
        return { success: false, message: 'Request already processed' };
    }
    
    // Update request status
    request.status = 'approved';
    request.updatedAt = new Date().toISOString();
    request.approvedBy = 'Admin';
    
    // Update user balance
    const newBalance = updateUserBalance(request.amount);
    
    // Save updated requests
    requests[requestIndex] = request;
    localStorage.setItem('depositRequests', JSON.stringify(requests));
    
    // Trigger event for real-time updates
    window.dispatchEvent(new CustomEvent('depositApproved', { 
        detail: { requestId, amount: request.amount, newBalance } 
    }));
    
    return { 
        success: true, 
        message: 'Deposit approved successfully',
        newBalance: newBalance
    };
}

// Reject deposit request (Admin only)
function rejectDepositRequest(requestId, reason = 'Invalid transaction') {
    const requests = getDepositRequests();
    const requestIndex = requests.findIndex(req => req.id === requestId);
    
    if (requestIndex === -1) {
        return { success: false, message: 'Request not found' };
    }
    
    const request = requests[requestIndex];
    
    if (request.status !== 'pending') {
        return { success: false, message: 'Request already processed' };
    }
    
    // Update request status
    request.status = 'rejected';
    request.updatedAt = new Date().toISOString();
    request.rejectedBy = 'Admin';
    request.rejectionReason = reason;
    
    // Save updated requests
    requests[requestIndex] = request;
    localStorage.setItem('depositRequests', JSON.stringify(requests));
    
    // Trigger event for real-time updates
    window.dispatchEvent(new CustomEvent('depositRejected', { 
        detail: { requestId, reason } 
    }));
    
    return { 
        success: true, 
        message: 'Deposit rejected'
    };
}

// Get deposit statistics
function getDepositStats() {
    const requests = getDepositRequests();
    
    return {
        total: requests.length,
        pending: requests.filter(r => r.status === 'pending').length,
        approved: requests.filter(r => r.status === 'approved').length,
        rejected: requests.filter(r => r.status === 'rejected').length,
        totalAmount: requests
            .filter(r => r.status === 'approved')
            .reduce((sum, r) => sum + r.amount, 0)
    };
}

// Format currency
function formatCurrency(amount) {
    return '৳' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Setup real-time balance synchronization
function setupBalanceSync(elementId) {
    // Update balance display
    function updateDisplay() {
        const balance = getUserBalance();
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = formatCurrency(balance);
        }
    }
    
    // Initial update
    updateDisplay();
    
    // Listen for balance updates
    window.addEventListener('balanceUpdated', updateDisplay);
    
    // Listen for deposit approvals
    window.addEventListener('depositApproved', updateDisplay);
    
    // Listen for storage changes (cross-tab sync)
    window.addEventListener('storage', (e) => {
        if (e.key === 'userBalance') {
            updateDisplay();
        }
    });
    
    return updateDisplay;
}

// Initialize on load
if (typeof window !== 'undefined') {
    initDepositSystem();
}
