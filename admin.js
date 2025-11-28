// Import Firebase functions
import { 
    getAllUsers, 
    getUserStatistics, 
    getPendingDepositRequestsCollection,
    approveDepositRequestCollection,
    rejectDepositRequestCollection,
    listenToAllUsers,
    listenToDepositRequests
} from './firebase-helpers.js';

// Current selections
let currentCategory = 'all-users';
let currentTab = 'pending-deposit';
let allUsersData = [];
let pendingDepositsData = [];
let unsubscribeUsers = null;
let unsubscribeDeposits = null;

// Initialize Firebase real-time listeners
function initializeRealtimeListeners() {
    console.log('🔄 Initializing real-time listeners...');
    
    // Listen to all users
    unsubscribeUsers = listenToAllUsers((result) => {
        if (result.success) {
            allUsersData = result.users;
            console.log('👥 Users updated:', result.users.length);
            updateDashboardStats();
            
            // Reload current view if showing users
            if (currentCategory.includes('users') || currentCategory === 'all-users') {
                loadCategoryContent(currentCategory);
            }
        }
    });
    
    // Listen to pending deposits from depositRequests collection
    unsubscribeDeposits = listenToDepositRequests((result) => {
        if (result.success) {
            pendingDepositsData = result.requests;
            console.log('💰 Pending deposits updated:', result.count);
            
            // Update pending count
            updatePendingCount(result.count);
            
            // Reload if viewing pending deposits
            if (currentTab === 'pending-deposit') {
                loadTabContent('pending-deposit');
            }
        }
    });
    
    console.log('✅ Real-time listeners initialized');
}

// Update pending count
function updatePendingCount(count) {
    const reportPendingCount = document.getElementById('reportPendingCount');
    if (reportPendingCount) {
        reportPendingCount.textContent = `${count} pending requests`;
    }
}

// Select main category
function selectCategory(category) {
    currentCategory = category;
    
    // Update active state
    document.querySelectorAll('.category-card').forEach(card => {
        card.classList.remove('active');
    });
    event.target.closest('.category-card').classList.add('active');
    
    // Load content based on category
    loadCategoryContent(category);
}

// Select sub-category tab
function selectTab(tab) {
    currentTab = tab;
    
    // Update active state
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Load content based on tab
    loadTabContent(tab);
}

// Load category content
async function loadCategoryContent(category) {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = '<p style="color: white; text-align: center; padding: 40px;">Loading...</p>';
    
    const contentMap = {
        'all-users': () => generateUsersList('all'),
        'active-users': () => generateUsersList('active'),
        'top-balance': () => generateUsersList('top-balance'),
        'deposits': () => generateTransactionsList('deposits'),
        'withdrawals': () => generateTransactionsList('withdrawals'),
        'blocked': () => generateUsersList('blocked'),
        'deleted': () => generateUsersList('deleted'),
        'messages': () => generateMessagesList()
    };
    
    const content = await (contentMap[category] ? contentMap[category]() : '<p style="color: white;">Select a category to view content</p>');
    contentArea.innerHTML = content;
}

// Load tab content
async function loadTabContent(tab) {
    const contentArea = document.getElementById('contentArea');
    contentArea.innerHTML = '<p style="color: white; text-align: center; padding: 40px;">Loading...</p>';
    
    const contentMap = {
        'pending-deposit': () => generatePendingDepositsFromFirebase(),
        'pending-withdraw': () => generatePendingList('withdraw'),
        'verified': () => generateVerifiedList(),
        'history': () => generateHistoryList()
    };
    
    const content = await (contentMap[tab] ? contentMap[tab]() : '<p style="color: white;">Select a tab to view content</p>');
    contentArea.innerHTML = content;
}

// Generate users list from Firebase
async function generateUsersList(type) {
    const users = allUsersData.length > 0 ? allUsersData : (await getAllUsers()).users || [];
    
    let filteredUsers = users;
    
    // Filter based on type
    if (type === 'active') {
        filteredUsers = users.filter(u => u.status === 'active' || !u.status);
    } else if (type === 'blocked') {
        filteredUsers = users.filter(u => u.status === 'blocked');
    } else if (type === 'deleted') {
        filteredUsers = users.filter(u => u.status === 'deleted');
    } else if (type === 'top-balance') {
        filteredUsers = [...users].sort((a, b) => (b.balance || 0) - (a.balance || 0));
    }
    
    let html = `
        <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; color: white;">
                <thead>
                    <tr style="border-bottom: 2px solid rgba(255, 255, 255, 0.2);">
                        <th style="padding: 12px; text-align: left;">Name</th>
                        <th style="padding: 12px; text-align: left;">Email/Phone</th>
                        <th style="padding: 12px; text-align: right;">Balance</th>
                        <th style="padding: 12px; text-align: right;">Total Income</th>
                        <th style="padding: 12px; text-align: center;">Packages</th>
                        <th style="padding: 12px; text-align: center;">Status</th>
                        <th style="padding: 12px; text-align: center;">Actions</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    if (filteredUsers.length === 0) {
        html += `
            <tr>
                <td colspan="7" style="padding: 40px; text-align: center; opacity: 0.7;">
                    No users found
                </td>
            </tr>
        `;
    } else {
        filteredUsers.forEach(user => {
            const status = user.status || 'active';
            const statusColors = {
                'active': 'rgba(76, 175, 80, 0.3)',
                'blocked': 'rgba(244, 67, 54, 0.3)',
                'deleted': 'rgba(158, 158, 158, 0.3)'
            };
            
            html += `
                <tr style="border-bottom: 1px solid rgba(255, 255, 255, 0.1);">
                    <td style="padding: 12px; font-weight: 600;">${user.name || user.username || 'N/A'}</td>
                    <td style="padding: 12px; opacity: 0.8; font-size: 13px;">${user.email || user.phone || 'N/A'}</td>
                    <td style="padding: 12px; text-align: right; font-weight: 600; color: #4CAF50;">৳${(user.balance || 0).toLocaleString()}</td>
                    <td style="padding: 12px; text-align: right; font-weight: 600; color: #2196F3;">৳${(user.totalIncome || 0).toLocaleString()}</td>
                    <td style="padding: 12px; text-align: center; font-weight: 600;">${(user.purchasedPackages || []).length}</td>
                    <td style="padding: 12px; text-align: center;">
                        <span style="background: ${statusColors[status]}; 
                                     padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">
                            ${status}
                        </span>
                    </td>
                    <td style="padding: 12px; text-align: center;">
                        <button onclick="viewUserDetails('${user.uid}')" style="background: rgba(33, 150, 243, 0.3); border: none; 
                                padding: 6px 12px; border-radius: 8px; color: white; cursor: pointer; margin: 0 2px; font-size: 12px;">View</button>
                    </td>
                </tr>
            `;
        });
    }
    
    html += `
                </tbody>
            </table>
        </div>
    `;
    
    return html;
}

// Generate pending deposits from Firebase
async function generatePendingDepositsFromFirebase() {
    const result = await getPendingDeposits();
    
    if (!result.success) {
        return `
            <div style="color: white; text-align: center; padding: 40px;">
                <p style="color: #f44336;">Error loading pending deposits</p>
                <p style="opacity: 0.7; font-size: 14px; margin-top: 10px;">${result.message}</p>
            </div>
        `;
    }
    
    const pendingDeposits = result.deposits;
    
    if (pendingDeposits.length === 0) {
        return `
            <div style="color: white; text-align: center; padding: 40px;">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 20px; opacity: 0.5;">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <h3 style="margin-bottom: 10px;">No Pending Deposits</h3>
                <p style="opacity: 0.7;">All deposit requests have been processed.</p>
            </div>
        `;
    }
    
    let html = `
        <div style="color: white;">
            <h3 style="margin-bottom: 20px;">Pending Deposit Requests (${pendingDeposits.length})</h3>
            <div style="display: flex; flex-direction: column; gap: 15px;">
    `;
    
    pendingDeposits.forEach(deposit => {
        const methodNames = {
            'bkash': 'Bkash',
            'nagad': 'Nagad',
            'rocket': 'Rocket',
            'bank': 'Bank'
        };
        
        const depositDate = deposit.createdAt?.toDate?.() || new Date(deposit.date);
        
        html += `
            <div style="background: rgba(255, 255, 255, 0.1); border: 2px solid rgba(255, 255, 255, 0.2); 
                        border-radius: 15px; padding: 20px;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px; flex-wrap: wrap; gap: 10px;">
                    <div>
                        <h4 style="margin: 0 0 5px 0; font-size: 16px;">${deposit.userName}</h4>
                        <p style="margin: 0; opacity: 0.7; font-size: 12px;">User ID: ${deposit.userId}</p>
                        <p style="margin: 5px 0 0 0; opacity: 0.7; font-size: 12px;">Request ID: ${deposit.id}</p>
                    </div>
                    <div style="text-align: right;">
                        <p style="margin: 0; font-size: 24px; font-weight: 700; color: #4CAF50;">৳${deposit.amount.toLocaleString()}</p>
                        <p style="margin: 5px 0 0 0; opacity: 0.7; font-size: 12px;">${depositDate.toLocaleString()}</p>
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-bottom: 15px;">
                    <div>
                        <p style="margin: 0; opacity: 0.7; font-size: 12px;">Method</p>
                        <p style="margin: 5px 0 0 0; font-weight: 600;">${methodNames[deposit.method] || deposit.method}</p>
                    </div>
                    <div>
                        <p style="margin: 0; opacity: 0.7; font-size: 12px;">User Number</p>
                        <p style="margin: 5px 0 0 0; font-weight: 600;">${deposit.userNumber}</p>
                    </div>
                    <div>
                        <p style="margin: 0; opacity: 0.7; font-size: 12px;">Transaction ID</p>
                        <p style="margin: 5px 0 0 0; font-weight: 600;">${deposit.transactionId || 'N/A'}</p>
                    </div>
                </div>
                <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                    <button onclick="approveDepositFirebase('${deposit.userId}', '${deposit.id}')" 
                            style="flex: 1; min-width: 120px; background: linear-gradient(135deg, #4CAF50, #45a049); 
                                   border: none; padding: 12px 20px; border-radius: 12px; color: white; 
                                   font-weight: 600; cursor: pointer; transition: all 0.3s ease;">
                        ✓ Approve
                    </button>
                    <button onclick="rejectDepositFirebase('${deposit.userId}', '${deposit.id}')" 
                            style="flex: 1; min-width: 120px; background: linear-gradient(135deg, #f44336, #d32f2f); 
                                   border: none; padding: 12px 20px; border-radius: 12px; color: white; 
                                   font-weight: 600; cursor: pointer; transition: all 0.3s ease;">
                        ✗ Reject
                    </button>
                </div>
            </div>
        `;
    });
    
    html += `
            </div>
        </div>
    `;
    
    return html;
}

// Approve deposit from Firebase
async function approveDepositFirebase(userId, depositId) {
    if (!confirm('Approve this deposit request?')) {
        return;
    }
    
    showNotification('Processing...', 'info');
    
    const result = await approveDepositAdmin(userId, depositId);
    
    if (result.success) {
        showNotification(`Deposit approved! New balance: ৳${result.newBalance.toLocaleString()}`, 'success');
        // Content will auto-reload via real-time listener
    } else {
        showNotification(result.message, 'error');
    }
}

// Reject deposit from Firebase
async function rejectDepositFirebase(userId, depositId) {
    const reason = prompt('Enter rejection reason (optional):') || 'Invalid transaction';
    
    if (!confirm('Reject this deposit request?')) {
        return;
    }
    
    showNotification('Processing...', 'info');
    
    const result = await rejectDepositAdmin(userId, depositId, reason);
    
    if (result.success) {
        showNotification('Deposit rejected', 'error');
        // Content will auto-reload via real-time listener
    } else {
        showNotification(result.message, 'error');
    }
}

// View user details
async function viewUserDetails(userId) {
    const user = allUsersData.find(u => u.uid === userId);
    
    if (!user) {
        showNotification('User not found', 'error');
        return;
    }
    
    const deposits = user.deposits || [];
    const packages = user.purchasedPackages || [];
    const withdrawals = user.withdrawals || [];
    
    const modalHtml = `
        <div id="userModal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
                                    background: rgba(0, 0, 0, 0.8); z-index: 10000; display: flex; 
                                    align-items: center; justify-content: center; padding: 20px;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                        border-radius: 20px; max-width: 800px; width: 100%; max-height: 90vh; 
                        overflow-y: auto; padding: 30px; position: relative;">
                <button onclick="closeUserModal()" style="position: absolute; top: 15px; right: 15px; 
                        background: rgba(255, 255, 255, 0.2); border: none; width: 40px; height: 40px; 
                        border-radius: 50%; color: white; font-size: 20px; cursor: pointer;">×</button>
                
                <h2 style="color: white; margin-bottom: 20px;">User Details</h2>
                
                <div style="background: rgba(255, 255, 255, 0.1); border-radius: 15px; padding: 20px; margin-bottom: 20px;">
                    <h3 style="color: white; margin-bottom: 15px;">Personal Information</h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; color: white;">
                        <div>
                            <p style="opacity: 0.7; font-size: 12px; margin-bottom: 5px;">Name</p>
                            <p style="font-weight: 600;">${user.name || user.username || 'N/A'}</p>
                        </div>
                        <div>
                            <p style="opacity: 0.7; font-size: 12px; margin-bottom: 5px;">Email/Phone</p>
                            <p style="font-weight: 600;">${user.email || user.phone || 'N/A'}</p>
                        </div>
                        <div>
                            <p style="opacity: 0.7; font-size: 12px; margin-bottom: 5px;">Balance</p>
                            <p style="font-weight: 600; color: #4CAF50;">৳${(user.balance || 0).toLocaleString()}</p>
                        </div>
                        <div>
                            <p style="opacity: 0.7; font-size: 12px; margin-bottom: 5px;">Total Income</p>
                            <p style="font-weight: 600; color: #2196F3;">৳${(user.totalIncome || 0).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                
                <div style="background: rgba(255, 255, 255, 0.1); border-radius: 15px; padding: 20px; margin-bottom: 20px;">
                    <h3 style="color: white; margin-bottom: 15px;">Statistics</h3>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; color: white;">
                        <div style="text-align: center;">
                            <p style="font-size: 24px; font-weight: 700; color: #4CAF50;">${deposits.filter(d => d.status === 'approved').length}</p>
                            <p style="opacity: 0.7; font-size: 12px;">Deposits</p>
                        </div>
                        <div style="text-align: center;">
                            <p style="font-size: 24px; font-weight: 700; color: #2196F3;">${packages.length}</p>
                            <p style="opacity: 0.7; font-size: 12px;">Packages</p>
                        </div>
                        <div style="text-align: center;">
                            <p style="font-size: 24px; font-weight: 700; color: #FF9800;">${withdrawals.length}</p>
                            <p style="opacity: 0.7; font-size: 12px;">Withdrawals</p>
                        </div>
                        <div style="text-align: center;">
                            <p style="font-size: 24px; font-weight: 700; color: #9C27B0;">${(user.referrals || []).length}</p>
                            <p style="opacity: 0.7; font-size: 12px;">Referrals</p>
                        </div>
                    </div>
                </div>
                
                <div style="background: rgba(255, 255, 255, 0.1); border-radius: 15px; padding: 20px;">
                    <h3 style="color: white; margin-bottom: 15px;">Recent Activity</h3>
                    <div style="color: white; max-height: 300px; overflow-y: auto;">
                        ${deposits.length === 0 && packages.length === 0 && withdrawals.length === 0 
                            ? '<p style="opacity: 0.7; text-align: center; padding: 20px;">No activity yet</p>'
                            : generateUserActivity(deposits, packages, withdrawals)}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

// Generate user activity
function generateUserActivity(deposits, packages, withdrawals) {
    const activities = [];
    
    deposits.forEach(d => {
        activities.push({
            type: 'deposit',
            amount: d.amount,
            status: d.status,
            date: d.createdAt?.toDate?.() || new Date(d.date)
        });
    });
    
    packages.forEach(p => {
        activities.push({
            type: 'package',
            amount: p.price,
            name: `${p.ads} Ads Package`,
            date: p.purchaseDate?.toDate?.() || new Date(p.purchaseDate)
        });
    });
    
    withdrawals.forEach(w => {
        activities.push({
            type: 'withdrawal',
            amount: w.amount,
            status: w.status,
            date: w.createdAt?.toDate?.() || new Date(w.date)
        });
    });
    
    activities.sort((a, b) => b.date - a.date);
    
    return activities.slice(0, 10).map(activity => {
        const icons = {
            deposit: '💰',
            package: '📦',
            withdrawal: '💸'
        };
        
        const colors = {
            deposit: '#4CAF50',
            package: '#2196F3',
            withdrawal: '#FF9800'
        };
        
        return `
            <div style="display: flex; justify-content: space-between; align-items: center; 
                        padding: 10px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-size: 20px;">${icons[activity.type]}</span>
                    <div>
                        <p style="margin: 0; font-weight: 600;">${activity.name || activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}</p>
                        <p style="margin: 5px 0 0 0; opacity: 0.7; font-size: 12px;">${activity.date.toLocaleString()}</p>
                    </div>
                </div>
                <div style="text-align: right;">
                    <p style="margin: 0; font-weight: 700; color: ${colors[activity.type]};">৳${activity.amount.toLocaleString()}</p>
                    ${activity.status ? `<p style="margin: 5px 0 0 0; font-size: 11px; opacity: 0.8;">${activity.status}</p>` : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Close user modal
function closeUserModal() {
    const modal = document.getElementById('userModal');
    if (modal) {
        modal.remove();
    }
}

// Make functions global
window.selectCategory = selectCategory;
window.selectTab = selectTab;
window.approveDepositFirebase = approveDepositFirebase;
window.rejectDepositFirebase = rejectDepositFirebase;
window.viewUserDetails = viewUserDetails;
window.closeUserModal = closeUserModal;

// Generate transactions list
function generateTransactionsList(type) {
    return `
        <div style="color: white; text-align: center; padding: 40px;">
            <p>Transaction history will be loaded from Firebase</p>
        </div>
    `;
}

// Generate pending list
function generatePendingList(type) {
    return `
        <div style="color: white; text-align: center; padding: 40px;">
            <p>Pending ${type} requests will be loaded from Firebase</p>
        </div>
    `;
}

// Generate verified list
function generateVerifiedList() {
    return generateUsersList('active');
}

// Generate history list
function generateHistoryList() {
    return `
        <div style="color: white; text-align: center; padding: 40px;">
            <p>Transaction history will be loaded from Firebase</p>
        </div>
    `;
}

// Generate messages list
function generateMessagesList() {
    return `
        <div style="color: white; text-align: center; padding: 40px;">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 20px; opacity: 0.5;">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <h3 style="margin-bottom: 10px;">No Messages</h3>
            <p style="opacity: 0.7;">Message system will be available soon.</p>
        </div>
    `;
}

// Open settings
function openSettings(type) {
    if (type === 'packages') {
        window.location.href = 'admin-packages.html';
    } else {
        showNotification(`${type} settings coming soon`, 'info');
    }
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        // Unsubscribe from listeners
        if (unsubscribeUsers) unsubscribeUsers();
        if (unsubscribeDeposits) unsubscribeDeposits();
        
        window.location.href = 'index.html';
    }
}

// Show notification
function showNotification(message, type) {
    const colors = {
        'success': 'linear-gradient(135deg, #4CAF50, #45a049)',
        'error': 'linear-gradient(135deg, #f44336, #d32f2f)',
        'info': 'linear-gradient(135deg, #2196F3, #1976D2)'
    };
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${colors[type] || colors.info};
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        font-weight: 600;
        z-index: 10000;
        animation: slideInRight 0.5s ease;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        max-width: 300px;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.5s ease reverse';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
}

// Update dashboard statistics
async function updateDashboardStats() {
    const result = await getUserStatistics();
    
    if (result.success) {
        const stats = result.statistics;
        
        // Update category cards
        document.getElementById('allUsersCount').textContent = stats.totalUsers;
        document.getElementById('activeUsersCount').textContent = stats.activeUsers;
        document.getElementById('topBalanceAmount').textContent = `৳${stats.totalBalance.toLocaleString()}`;
        document.getElementById('totalDepositsAmount').textContent = `৳${stats.totalDeposits.toLocaleString()}`;
        document.getElementById('totalWithdrawalsAmount').textContent = `৳${stats.totalWithdrawals.toLocaleString()}`;
        document.getElementById('blockedUsersCount').textContent = stats.blockedUsers;
        document.getElementById('deletedUsersCount').textContent = '0';
        document.getElementById('messagesCount').textContent = '0';
        
        // Update reports
        document.getElementById('reportTotalDeposits').textContent = `৳${stats.totalDeposits.toLocaleString()}`;
        document.getElementById('reportDepositsCount').textContent = `${stats.totalUsers} users`;
        document.getElementById('reportTotalWithdrawals').textContent = `৳${stats.totalWithdrawals.toLocaleString()}`;
        document.getElementById('reportWithdrawalsCount').textContent = `${stats.totalUsers} users`;
        document.getElementById('reportCurrentBalance').textContent = `৳${stats.totalBalance.toLocaleString()}`;
    }
}

// Make functions global
window.openSettings = openSettings;
window.logout = logout;

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Firebase real-time listeners
    initializeRealtimeListeners();
    
    // Load initial data
    await updateDashboardStats();
    await loadCategoryContent('all-users');
    await loadTabContent('pending-deposit');
    
    // Update stats every 30 seconds
    setInterval(updateDashboardStats, 30000);
});

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

console.log('🔐 Admin Panel loaded with Firebase real-time sync!');
