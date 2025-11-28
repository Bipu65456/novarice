# Income System Documentation

## Overview
A comprehensive income tracking system that displays earnings, ad statistics, and income history with a clean, professional interface.

## Features

### 1. Today's Income Card
- **Display**: Shows earnings for the current day
- **Amount**: Large, bold number (e.g., ৳150)
- **Date**: Current date displayed below amount
- **Icon**: Green gradient with dollar sign
- **Updates**: Real-time when income is earned

### 2. Total Income Card
- **Display**: Lifetime total earnings
- **Amount**: Cumulative all-time income
- **Label**: "Lifetime Earnings"
- **Icon**: Blue gradient with chart icon
- **Persistent**: Never resets

### 3. Remaining Ads Card
- **Display**: How many ads left to watch today
- **Format**: "6 / 10" (remaining / total)
- **Icon**: Orange gradient with video icon
- **Limit**: 10 ads per day
- **Reset**: Daily at midnight

### 4. Ads Watched Card
- **Display**: Number of ads watched today
- **Format**: Simple number (e.g., "4")
- **Icon**: Purple gradient with checkmark
- **Tracks**: Daily ad viewing progress
- **Reset**: Daily at midnight

### 5. Weekly Summary Card
- **Display**: Total income for current week
- **Icon**: Cyan gradient with calendar
- **Reset**: Every Monday
- **Compact**: Small card in 2-column grid

### 6. Monthly Summary Card
- **Display**: Total income for current month
- **Icon**: Pink gradient with calendar
- **Reset**: First day of each month
- **Compact**: Small card in 2-column grid

### 7. Income History
- **Button**: "View Income History"
- **Opens**: Modal with scrollable list
- **Shows**: All past earnings with:
  - Source (e.g., "Bonus Claimed", "Ad Watch")
  - Date and time
  - Amount earned
- **Limit**: Last 100 entries
- **Sorted**: Most recent first

## Layout

### Grid Structure
All cards displayed in **2-column grid** for perfect mobile layout:

**Row 1**: Today's Income | Total Income
**Row 2**: Remaining Ads | Ads Watched  
**Row 3**: Weekly Summary | Monthly Summary
**Row 4**: Income History Button (full width)

### Card Design
- **Background**: Glassmorphism with gradient
- **Border**: 2px solid rgba(255, 255, 255, 0.2)
- **Border Radius**: 15px (consistent with site)
- **Shadow**: Subtle elevation
- **Hover**: Slight lift animation
- **Icons**: Circular gradient backgrounds

## Income Sources

### Automatic Tracking
Income is automatically added from:
1. **Bonus Claims**: When user claims any bonus
2. **Ad Watching**: ৳5 per ad (up to 10/day)
3. **Referral Rewards**: When referrals complete actions
4. **Investment Returns**: Daily package income
5. **Special Events**: Event bonuses

### Manual Addition
Can be extended to add income from:
- Task completion
- Surveys
- Games
- Promotions

## Data Management

### Storage Structure
```javascript
{
  todayIncome: 150,
  totalIncome: 5420,
  weeklyIncome: 350,
  monthlyIncome: 1200,
  adsWatched: 4,
  maxAds: 10,
  lastUpdate: "2024-11-25T10:30:00.000Z",
  history: [
    {
      amount: 50,
      source: "Bonus Claimed",
      date: "2024-11-25T10:30:00.000Z",
      dateString: "Nov 25, 2024, 10:30 AM"
    }
  ]
}
```

### Auto-Reset System
- **Daily Reset**: Midnight
  - Today's income → 0
  - Ads watched → 0
  
- **Weekly Reset**: Monday 00:00
  - Weekly income → 0
  
- **Monthly Reset**: 1st of month
  - Monthly income → 0

### History Management
- Stores last 100 income entries
- Automatically trims older entries
- Sorted by date (newest first)
- Includes source and timestamp

## User Interface

### Color Scheme
- **Today's Income**: Green (#4CAF50)
- **Total Income**: Blue (#2196F3)
- **Remaining Ads**: Orange (#FF9800)
- **Ads Watched**: Purple (#9C27B0)
- **Weekly**: Cyan (#00BCD4)
- **Monthly**: Pink (#E91E63)

### Typography
- **Card Titles**: 13px, semi-bold
- **Main Amounts**: 24px, bold
- **Stat Values**: 18px, bold
- **Summary Amounts**: 16px, bold
- **Dates**: 11px, regular

### Responsive Design
- **Mobile (< 480px)**: Compact sizing, 2 columns
- **Tablet (480-768px)**: Slightly larger cards
- **Desktop (> 768px)**: Optimal spacing

## Integration

### With Bonus System
```javascript
// When bonus is claimed
window.addEventListener('depositApproved', (e) => {
    addIncome(e.detail.amount, 'Bonus Claimed');
});
```

### With Ad System
```javascript
// When ad is watched
function watchAd() {
    if (adsWatched < maxAds) {
        addIncome(5, 'Ad Watch');
        adsWatched++;
    }
}
```

### With Balance System
- Income adds to user balance
- Uses depositSystem.js
- Real-time sync
- Persistent storage

## Functions

### Core Functions
- `initIncomeSystem()` - Initialize data
- `getIncomeData()` - Retrieve income data
- `saveIncomeData(data)` - Save income data
- `addIncome(amount, source)` - Add new income entry
- `updateIncomeDisplay()` - Refresh UI
- `checkDailyReset()` - Check and reset daily data

### UI Functions
- `openIncomeHistory()` - Show history modal
- `closeIncomeHistory()` - Hide history modal
- `loadIncomeHistory()` - Load history entries
- `showNotification(message, type)` - Show alerts

### Utility Functions
- `getWeekNumber(date)` - Calculate week number
- `formatCurrency(amount)` - Format as ৳X,XXX

## Usage Examples

### View Income
1. Click "Income" from home page
2. See all income statistics
3. Check today's earnings
4. View remaining ads

### Check History
1. Click "View Income History"
2. Modal opens with list
3. Scroll through entries
4. See source and date for each

### Track Progress
1. Monitor daily income
2. Compare weekly/monthly
3. Track ad watching progress
4. View lifetime earnings

## Testing

### Test Income Addition
1. Claim a bonus (e.g., ৳50)
2. Check Today's Income increases
3. Check Total Income increases
4. Verify history entry added

### Test Daily Reset
1. Note current values
2. Change system date to next day
3. Reload page
4. Today's income should be ৳0
5. Ads watched should be 0
6. Total income unchanged

### Test History
1. Earn income from multiple sources
2. Open history modal
3. Verify all entries shown
4. Check dates and amounts correct

## Notes

- All data uses real income tracking
- No demo or fake data
- Persistent across sessions
- Mobile-optimized design
- Professional appearance
- Easy to extend

## Future Enhancements

### Possible Additions
1. **Charts**: Visual income graphs
2. **Goals**: Set income targets
3. **Streaks**: Track earning streaks
4. **Leaderboard**: Compare with others
5. **Export**: Download income report
6. **Categories**: Group by income type
7. **Predictions**: Estimate future income
8. **Achievements**: Income milestones

## Support

To reset income system:
```javascript
localStorage.removeItem('incomeData');
location.reload();
```

To check income data:
```javascript
console.log(JSON.parse(localStorage.getItem('incomeData')));
```

To manually add income:
```javascript
addIncome(100, 'Test Income');
updateIncomeDisplay();
```
