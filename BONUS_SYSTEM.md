# Bonus System Documentation

## Overview
A beautiful and comprehensive bonus rewards system with multiple ways for users to earn extra money.

## Features

### 1. Daily Login Bonus
- **Reward**: ৳50 per day
- **How it works**: Users get a bonus just for logging in daily
- **Reset**: Automatically resets every 24 hours
- **Status**: Shows "Available" or "Claimed"

### 2. Watch Ads Bonus
- **Reward**: ৳10 per ad
- **Limit**: 3 ads per day
- **How it works**: Users watch promotional ads to earn money
- **Reset**: Resets daily
- **Status**: Shows remaining ads available

### 3. Referral Bonus
- **Reward**: ৳100 per successful referral
- **How it works**: Invite friends and earn when they join
- **Link**: Connects to referral page
- **Status**: Shows pending referrals count

### 4. Level Bonus
- **Reward**: Increases with each level
- **Current**: ৳200 for Level 2
- **How it works**: Automatic rewards when reaching new levels
- **Status**: Shows current level and next milestone

### 5. Milestone Bonus
- **Reward**: ৳500 for 7-day streak
- **How it works**: Complete achievements to earn
- **Progress**: Tracks daily login streak
- **Status**: Shows progress (e.g., "Day 3/7")

### 6. Special Event Bonus
- **Reward**: ৳300 (varies by event)
- **How it works**: Limited time festival/event bonuses
- **Availability**: During special occasions
- **Status**: Shows if available or claimed

## User Interface

### Total Bonus Card
- Displays total available bonus amount
- Large, prominent display at the top
- "Claim All Bonuses" button for convenience
- Updates in real-time

### Bonus Cards
Each bonus type has its own card with:
- **Colorful Icon**: Unique gradient for each type
- **Title**: Clear bonus name
- **Description**: Brief explanation
- **Reward Amount**: How much can be earned
- **Status Badge**: Current availability status
- **Claim Button**: Action button to collect bonus

### Color Scheme
- Daily Login: Red gradient (#FF6B6B → #EE5A6F)
- Watch Ads: Teal gradient (#4ECDC4 → #44A08D)
- Referral: Green gradient (#A8E6CF → #56AB91)
- Level: Yellow gradient (#FFD93D → #F6C90E)
- Milestone: Purple gradient (#6C5CE7 → #A29BFE)
- Special Event: Pink gradient (#FD79A8 → #FDCB6E)

## How to Use

### Claim Individual Bonus
1. Navigate to Bonus page
2. Find available bonus (green "Available" badge)
3. Click "Claim Now" button
4. Bonus added to balance immediately
5. Notification confirms success

### Claim All Bonuses
1. Click "Claim All Bonuses" button at top
2. All available bonuses collected at once
3. Balance updated with total amount
4. All claimed bonuses marked as "Claimed"

## Technical Details

### Data Storage
Bonus data stored in localStorage:
```javascript
{
  dailyLogin: { claimed: false, amount: 50, lastClaim: null },
  watchAds: { adsWatched: 0, maxAds: 3, amountPerAd: 10 },
  referral: { pending: 0, amount: 100 },
  level: { currentLevel: 2, claimed: true, amount: 200 },
  milestone: { currentDay: 3, targetDay: 7, amount: 500 },
  event: { claimed: false, amount: 300 }
}
```

### Auto-Reset System
- Checks last claim date on page load
- Resets daily bonuses at midnight
- Updates UI automatically
- No manual intervention needed

### Balance Integration
- Bonuses add directly to user balance
- Uses depositSystem.js for consistency
- Triggers balance update events
- Real-time sync across all pages

## Status Badges

### Available (Green)
- Bonus ready to claim
- User can collect reward
- Action button enabled

### Claimed (Gray)
- Bonus already collected
- Cannot claim again today
- Button shows "Claimed" or "Come back tomorrow"

### Progress (Orange)
- Milestone in progress
- Shows current progress (e.g., "Day 3/7")
- Button shows encouragement

### Info (Blue)
- Informational status
- Shows counts or details
- May link to related page

## Responsive Design

### Mobile (< 480px)
- Single column layout
- Compact card sizes
- Touch-friendly buttons
- Optimized spacing

### Tablet (480px - 768px)
- Single column maintained
- Larger touch targets
- Better readability

### Desktop (> 768px)
- Multi-column grid
- Hover effects enabled
- Larger cards
- More spacing

## Notifications

### Success (Green)
- Bonus claimed successfully
- Shows amount earned
- Appears at top center
- Auto-dismisses after 3 seconds

### Info (Blue)
- Already claimed messages
- No bonuses available
- General information
- Auto-dismisses after 3 seconds

### Error (Red)
- Invalid operations
- System errors
- Rare occurrences
- Auto-dismisses after 3 seconds

## Future Enhancements

### Possible Additions
1. **Spin Wheel**: Lucky spin for random rewards
2. **Task Bonuses**: Complete specific tasks
3. **Social Bonuses**: Share on social media
4. **Friend Bonuses**: Play with friends
5. **Seasonal Events**: Holiday-specific bonuses
6. **VIP Bonuses**: Premium user rewards
7. **Streak Multipliers**: Bonus for long streaks
8. **Lucky Draw**: Random daily prizes

## Testing

### Test Daily Login
1. Go to Bonus page
2. Click "Claim Now" on Daily Login
3. Check balance increased by ৳50
4. Status changes to "Claimed"
5. Button disabled until tomorrow

### Test Watch Ads
1. Click "Watch Ad" button
2. Bonus added (৳10)
3. Counter decreases (2 ads remaining)
4. Repeat 2 more times
5. All ads watched, button disabled

### Test Claim All
1. Have multiple bonuses available
2. Click "Claim All Bonuses"
3. All available bonuses collected
4. Total amount added to balance
5. All statuses updated

## Notes

- All bonuses use real balance system
- No demo or fake data
- Persistent across sessions
- Mobile-friendly design
- Professional appearance
- Easy to extend with new bonus types

## Support

To reset bonus system:
```javascript
localStorage.removeItem('bonusData');
location.reload();
```

To check bonus data:
```javascript
console.log(JSON.parse(localStorage.getItem('bonusData')));
```
