// Transaction History Management
console.log('NOVARICE Transaction History Page Loaded! 📊');

let currentFilter = 'all';

// Sample transaction data structure
function getTransactionHistory() {
    const stored = localStorage.getItem('transactionHistory');
    if (stored) {
        return JSON.parse(stored);
    }
    
    // Demo data for initial display
    const demoTransactions = [
        {
            id: 'TXN001',
            type: 'deposit',
            amount: 5000,
            date: new Date('2024-11-25T14:30:00'),
            status: 'completed',
            method: 'Bkash'
        },
        {
            id: 'TXN002',
            type: 'withdraw',
            amount: 2000,
            date: new Date('2024-11-24T10:15:00'),
            status: 'completed',
            method: 'Nagad'
        },
        {
            id: 'TXN003',
            type: 'deposit',
            amount: 3000,
            date: new Date('2024-11-23T16:45:00'),
            status: 'pending',
            method: 'Rocket'
        },
        {
            id: 'TXN004',
            type: 'withdraw',
            amount: 1500,
            date: new Date('2024-11-22T09:20:00'),
            status: 'rejected',
            method: 'Bkash'
        },
        {
            id: 'TXN005',
            type: 'deposit',
            amount: 10000,
            date: new Date('2024-11-20T11:00:00'),
            status: 'completed',
            method: 'Bkash'
        }
    ];
    
    localStorage.setItem('transactionHistory', JSON.stringify(demoTransactions));
    return demoTransactions;
}

// Save transaction history
function saveTransactionHistory(transactions) {
    localStorage.setItem('transactionHistory', JSON.stringify(transactions));
}

// Add new transaction
function addTransaction(type, amount, method, status = 'pending') {
    const transactions = getTransactionHistory();
    const newTransaction = {
        id: 'TXN' + String(transactions.length + 1).padStart(3, '0'),
        type: type,
        amount: amount,
        date: new Date(),
        status: status,
        method: method
    };
    
    transactions.unshift(newTransaction);
    saveTransactionHistory(transactions);
    return newTransaction;
}

// Format date
function formatDate(date) {
    const d = new Date(date);
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return d.toLocaleDateString('en-US', options);
}

// Format amount
function formatAmount(amount) {
    return '৳' + amount.toLocaleString('en-IN');
}

// Calculate totals
function calculateTotals(transactions) {
    let totalDeposits = 0;
    let totalWithdraws = 0;
    
    transactions.forEach(txn => {
        if (txn.status === 'completed') {
            if (txn.type === 'deposit') {
                totalDeposits += txn.amount;
            } else if (txn.type === 'withdraw') {
                totalWithdraws += txn.amount;
            }
        }
    });
    
    return { totalDeposits, totalWithdraws };
}

// Update summary cards
function updateSummary() {
    const transactions = getTransactionHistory();
    const { totalDeposits, totalWithdraws } = calculateTotals(transactions);
    
    document.getElementById('totalDeposits').textContent = formatAmount(totalDeposits);
    document.getElementById('totalWithdraws').textContent = formatAmount(totalWithdraws);
}

// Render transactions
function renderTransactions(filter = 'all') {
    const transactions = getTransactionHistory();
    const transactionsList = document.getElementById('transactionsList');
    const emptyState = document.getElementById('emptyState');
    
    // Filter transactions
    let filteredTransactions = transactions;
    if (filter !== 'all') {
        filteredTransactions = transactions.filter(txn => txn.type === filter);
    }
    
    // Check if empty
    if (filteredTransactions.length === 0) {
        transactionsList.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    transactionsList.style.display = 'flex';
    emptyState.style.display = 'none';
    
    // Render transaction cards
    transactionsList.innerHTML = filteredTransactions.map(txn => `
        <div class="transaction-card">
            <div class="transaction-header">
                <div class="transaction-type">
                    <div class="type-icon ${txn.type}">
                        ${txn.type === 'deposit' ? `
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M12 5v14M5 12l7 7 7-7"/>
                            </svg>
                        ` : `
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M12 19V5M5 12l7-7 7 7"/>
                            </svg>
                        `}
                    </div>
                    <div class="type-info">
                        <h3>${txn.type === 'deposit' ? 'Deposit' : 'Withdraw'}</h3>
                        <p>${txn.method} • ${txn.id}</p>
                    </div>
                </div>
                <div class="transaction-amount">
                    <div class="amount ${txn.type}">
                        ${txn.type === 'deposit' ? '+' : '-'}${formatAmount(txn.amount)}
                    </div>
                </div>
            </div>
            <div class="transaction-details">
                <div class="transaction-date">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <polyline points="12 6 12 12 16 14"/>
                    </svg>
                    ${formatDate(txn.date)}
                </div>
                <span class="status-badge ${txn.status}">${txn.status}</span>
            </div>
        </div>
    `).join('');
}

// Filter transactions
function filterTransactions(filter) {
    currentFilter = filter;
    
    // Update active tab
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Render filtered transactions
    renderTransactions(filter);
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    updateSummary();
    renderTransactions('all');
    
    // Add entrance animations
    animatePageLoad();
});

// Page load animations
function animatePageLoad() {
    const filterTabs = document.querySelector('.filter-tabs');
    const summaryCards = document.querySelectorAll('.summary-card');
    const transactionCards = document.querySelectorAll('.transaction-card');
    
    // Animate filter tabs
    if (filterTabs) {
        filterTabs.style.opacity = '0';
        filterTabs.style.transform = 'translateY(-20px)';
        setTimeout(() => {
            filterTabs.style.transition = 'all 0.5s ease';
            filterTabs.style.opacity = '1';
            filterTabs.style.transform = 'translateY(0)';
        }, 100);
    }
    
    // Animate summary cards
    summaryCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'scale(0.9)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
        }, 200 + (index * 100));
    });
    
    // Animate transaction cards
    transactionCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateX(-30px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateX(0)';
        }, 400 + (index * 100));
    });
}

// Export functions for use in other pages
window.addTransaction = addTransaction;
window.getTransactionHistory = getTransactionHistory;
