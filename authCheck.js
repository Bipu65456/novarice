// Authentication Check - Include this in all protected pages
// This script checks if user is logged in and redirects to login if not

(function() {
    // Check if user is logged in
    if (!localStorage.getItem('isLoggedIn') || localStorage.getItem('isLoggedIn') !== 'true') {
        // Redirect to login page
        window.location.href = 'login.html';
        return;
    }
    
    // Get current user
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    
    if (!currentUser) {
        // No user data, redirect to login
        window.location.href = 'login.html';
        return;
    }
    
    // Update user name displays
    document.addEventListener('DOMContentLoaded', function() {
        // Update all elements with class 'user-name'
        const nameElements = document.querySelectorAll('.user-name');
        nameElements.forEach(element => {
            element.textContent = currentUser.name;
        });
        
        // Update user info if exists
        const userInfoElements = document.querySelectorAll('.user-info-name');
        userInfoElements.forEach(element => {
            element.textContent = currentUser.name;
        });
    });
    
    // Save user data periodically
    function saveCurrentUserData() {
        if (currentUser && currentUser.userId) {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const userIndex = users.findIndex(u => u.userId === currentUser.userId);
            
            if (userIndex !== -1) {
                // Update balance
                const balance = parseFloat(localStorage.getItem('userBalance')) || 0;
                users[userIndex].balance = balance;
                
                // Update user record
                localStorage.setItem('users', JSON.stringify(users));
                
                // Update current user
                currentUser.balance = balance;
                localStorage.setItem('currentUser', JSON.stringify(currentUser));
            }
        }
    }
    
    // Listen for balance updates
    window.addEventListener('balanceUpdated', saveCurrentUserData);
    window.addEventListener('depositApproved', saveCurrentUserData);
    
    // Save on page unload
    window.addEventListener('beforeunload', saveCurrentUserData);
})();
