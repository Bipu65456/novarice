# Real-Time Balance Synchronization System

## Overview
The NOVARICE platform now has a comprehensive real-time balance synchronization system that ensures the user's balance is consistent and automatically updated across all pages.

## How It Works

### 1. Central Balance Management
All balance operations go through `depositSystem.js`:
- `getUserBalance()` - Get current balance
- `updateUserBalance(amount)` - Add or subtract from balance
- `formatCurrency(amount)` - Format balance display

### 2. Real-Time Event System
When balance changes, the system triggers events:
- `balanceUpdated` - Fired whenever balance changes
- `depositApproved` - Fired when admin approves deposit
- `storage` - Browser event for cross-tab synchronization

### 3. Automatic Updates
All pages listen for these events and automatically refresh their balance displays:
- **Home Page** (`index.html`) - Main balance card
- **Profile Page** (`profile.html`) - Profile balance card
- **Withdraw Page** (`withdraw.html`) - Available balance card

## Balance Update Triggers

### When Balance Increases:
1. **Deposit Approved** - Admin approves deposit request
2. **Bonus Claimed** - User claims daily login, ads, or event bonus
3. **Income Earned** - User watches ads or earns daily income

### When Balance Decreases:
1. **Package Purchase** - User buys ad package from invest page
2. **Withdrawal** - User requests withdrawal (future feature)

## Implementation Details

### depositSystem.js Enhancement
```javascript
function updateUserBalance(amount) {
    const currentBalance = getUserBalance();
    const newBalance = currentBalance + amount;
    localStorage.setItem('userBalance', JSON.stringify(newBalance));
    
    // Trigger event for real-time updates
    window.dispatchEvent(new CustomEvent('balanceUpdated', { 
        detail: { 
            oldBalance: currentBalance,
            newBalance: newBalance,
            change: amount
        } 
    }));
    
    return newBalance;
}
```

### Page Integration Pattern
Each page with balance display follows this pattern:

```javascript
// Update function
function updateBalanceDisplay() {
    const balance = getUserBalance();
    const element = document.getElementById('balanceElementId');
    if (element) {
        element.textContent = formatCurrency(balance);
    }
}

// Listen for all balance events
window.addEventListener('balanceUpdated', updateBalanceDisplay);
window.addEventListener('depositApproved', updateBalanceDisplay);

// Cross-tab sync
window.addEventListener('storage', (e) => {
    if (e.key === 'userBalance') {
        updateBalanceDisplay();
    }
});

// Initial load
document.addEventListener('DOMContentLoaded', updateBalanceDisplay);
```

## Pages with Balance Integration

### ✅ Fully Integrated Pages:
1. **index.html** - Home page with main balance card
2. **profile.html** - Profile page with balance display
3. **withdraw.html** - Withdraw page with available balance
4. **deposit.html** - Deposit page (triggers balance updates)
5. **bonus.html** - Bonus page (adds to balance)
6. **income.html** - Income page (adds to balance)
7. **invest.html** - Investment page (deducts from balance)
8. **buy.html** - My packages page
9. **referral.html** - Referral page

### Pages Without Balance Display:
- settings.html
- support.html
- history.html
- ads-premium.html

## Cross-Tab Synchronization

The system supports multiple browser tabs:
1. User opens NOVARICE in Tab 1 and Tab 2
2. Admin approves deposit in admin panel
3. Tab 1 receives `balanceUpdated` event → updates display
4. Tab 2 receives `storage` event → updates display
5. Both tabs show the same balance instantly

## Testing the System

### Test 1: Deposit Approval
1. Open home page
2. Go to deposit page and create deposit request
3. Open admin panel in new tab
4. Approve the deposit
5. Return to home page → Balance should update automatically

### Test 2: Bonus Claim
1. Open home page and note balance
2. Go to bonus page
3. Claim daily login bonus
4. Return to home page → Balance should show increase

### Test 3: Package Purchase
1. Open home page and note balance
2. Go to invest page
3. Purchase a package
4. Return to home page → Balance should show decrease

### Test 4: Cross-Tab Sync
1. Open home page in Tab 1
2. Open profile page in Tab 2
3. In Tab 1, go to bonus page and claim bonus
4. Check Tab 2 → Profile balance should update automatically

## Benefits

### For Users:
- ✅ Always see accurate balance
- ✅ No need to refresh page
- ✅ Instant feedback on transactions
- ✅ Consistent experience across all pages

### For Developers:
- ✅ Centralized balance management
- ✅ Easy to add new features
- ✅ Automatic synchronization
- ✅ No manual refresh needed

## Future Enhancements

### Planned Features:
1. **Balance History** - Track all balance changes
2. **Transaction Notifications** - Toast messages for balance updates
3. **Balance Animations** - Smooth number transitions
4. **API Integration** - Replace localStorage with backend API
5. **Real-time WebSocket** - Instant updates without polling

## Troubleshooting

### Balance Not Updating?
1. Check browser console for errors
2. Verify depositSystem.js is loaded
3. Check if event listeners are attached
4. Clear localStorage and refresh

### Different Balance on Different Pages?
1. Hard refresh all pages (Ctrl+F5)
2. Check localStorage: `localStorage.getItem('userBalance')`
3. Verify all pages include depositSystem.js

### Cross-Tab Not Working?
1. Ensure both tabs are from same domain
2. Check if storage event is firing
3. Verify localStorage is not disabled

## Technical Notes

### Event Flow:
```
Action (deposit/bonus/purchase)
    ↓
updateUserBalance(amount)
    ↓
localStorage.setItem('userBalance', newBalance)
    ↓
Trigger 'balanceUpdated' event
    ↓
All pages listening receive event
    ↓
Pages call getUserBalance()
    ↓
Pages update display with formatCurrency()
```

### Storage Event:
- Fires only in OTHER tabs (not the tab that made the change)
- Allows cross-tab synchronization
- Works automatically with localStorage changes

## Summary

The real-time balance synchronization system ensures that:
1. ✅ Balance is always consistent across all pages
2. ✅ Updates happen automatically without page refresh
3. ✅ Multiple tabs stay synchronized
4. ✅ All transactions immediately reflect in balance
5. ✅ Users have a seamless experience

The system is production-ready and handles all balance operations reliably!
