# Ads System Documentation

## Overview
A mobile-friendly ads page integrated with Google AdSense AMP Auto-Ads for real ad display and user rewards.

## Features

### 1. AMP Auto-Ads Integration
- **Technology**: Google AdSense AMP (Accelerated Mobile Pages)
- **Ad Client ID**: ca-pub-8803924437289289
- **Auto-Loading**: Ads load automatically without user interaction
- **Real Ads**: Only live, real ads from Google AdSense (no demo ads)

### 2. User Statistics
**Ads Watched Today**
- Shows number of ads watched in current day
- Green checkmark icon
- Resets daily at midnight

**Remaining Ads**
- Shows how many ads left to watch
- Video icon
- Format: "10" (remaining count)
- Daily limit: 10 ads

### 3. Information Card
- **Icon**: Hourglass emoji (⏳)
- **Title**: "How It Works"
- **Instructions**: 
  - "Ads will load automatically"
  - "Just wait a few seconds to see the ads"
  - "Watch the full ad to earn rewards!"

### 4. Ads Display Section
- **Container**: Large card with glassmorphism effect
- **Title**: "Advertisement"
- **Loading Text**: "Loading ads... Please wait"
- **Auto-Display**: Ads appear automatically via AMP Auto-Ads
- **Minimum Height**: 300px for ad space

### 5. Reward Information
- **Display**: Green gradient card
- **Text**: "Earn per ad watched"
- **Amount**: ৳5 per ad
- **Prominent**: Large, bold amount display

## Technical Implementation

### AMP Requirements

#### 1. HTML Declaration
```html
<!DOCTYPE html>
<html ⚡ lang="en">
```
The `⚡` symbol indicates this is an AMP page.

#### 2. Required Scripts
```html
<!-- AMP Core -->
<script async src="https://cdn.ampproject.org/v0.js"></script>

<!-- AMP Auto-Ads -->
<script async custom-element="amp-auto-ads" 
        src="https://cdn.ampproject.org/v0/amp-auto-ads-0.1.js"></script>
```

#### 3. AMP Boilerplate
Required CSS for AMP pages (included in `<style amp-boilerplate>`).

#### 4. Auto-Ads Tag
```html
<amp-auto-ads type="adsense"
              data-ad-client="ca-pub-8803924437289289">
</amp-auto-ads>
```
Place immediately after `<body>` tag.

### Design Features

#### Layout
- **Max Width**: 480px (mobile-optimized)
- **Grid System**: 2-column for stats
- **Responsive**: Adapts to all screen sizes
- **Bottom Nav**: Fixed navigation bar

#### Color Scheme
- **Background**: Purple gradient (#667eea → #764ba2)
- **Cards**: Glassmorphism with blur effect
- **Icons**: Green gradient (#4CAF50 → #45a049)
- **Text**: White with varying opacity

#### Card Styling
- **Border Radius**: 15px
- **Border**: 2px solid rgba(255, 255, 255, 0.2)
- **Backdrop Filter**: blur(10px)
- **Padding**: 18-20px
- **Hover**: Slight lift animation

## How It Works

### User Flow
1. **Navigate**: User clicks "Ads" from home page
2. **Load**: Page loads with AMP Auto-Ads script
3. **Display**: Ads appear automatically in designated area
4. **Watch**: User watches the advertisement
5. **Earn**: User earns ৳5 per ad watched
6. **Track**: Stats update (ads watched, remaining)

### Ad Loading Process
1. AMP Auto-Ads script loads
2. Google AdSense analyzes page
3. Optimal ad placements determined
4. Ads inserted automatically
5. Ads display based on user location/interests

### Reward System
- **Per Ad**: ৳5
- **Daily Limit**: 10 ads
- **Total Daily**: Up to ৳50
- **Integration**: Connects with income system
- **Balance Update**: Automatic when ad watched

## Integration

### With Income System
```javascript
// When ad is watched (to be implemented)
function onAdWatched() {
    addIncome(5, 'Ad Watch');
    updateAdsWatched();
}
```

### With Bonus System
- Ads watched count affects bonus eligibility
- Daily ad limit tracked
- Progress shown in bonus page

## AdSense Configuration

### Publisher ID
- **Ad Client**: ca-pub-8803924437289289
- **Type**: Auto Ads
- **Platform**: AMP (Accelerated Mobile Pages)

### Ad Settings
- **Auto Placement**: Enabled
- **Ad Formats**: All formats allowed
- **Responsive**: Yes
- **Mobile Optimized**: Yes

### Requirements
1. **AdSense Account**: Must be approved
2. **Site Verification**: Domain must be verified
3. **Policy Compliance**: Content must follow AdSense policies
4. **Traffic**: Real, organic traffic required

## Mobile Optimization

### Responsive Design
- **Mobile First**: Designed for mobile screens
- **Touch Friendly**: Large tap targets
- **Fast Loading**: Minimal CSS, optimized images
- **AMP Compliant**: Follows AMP standards

### Performance
- **Fast Load**: AMP ensures quick page load
- **Smooth Scroll**: Optimized scrolling
- **Low Data**: Minimal data usage
- **Battery Efficient**: Optimized for mobile devices

## User Instructions

### Displayed on Page
"Ads will load automatically. Just wait a few seconds to see the ads."

### Additional Tips
1. Wait for ads to fully load
2. Watch the complete ad
3. Don't refresh too frequently
4. Check daily limit
5. Earn rewards automatically

## Statistics Tracking

### Daily Stats
- **Ads Watched**: Count of ads viewed today
- **Remaining**: Ads left to watch today
- **Earnings**: Total earned from ads today

### Reset Schedule
- **Daily**: Midnight (00:00)
- **Ads Watched**: Reset to 0
- **Remaining**: Reset to 10

## Limitations

### Daily Limits
- **Max Ads**: 10 per day
- **Max Earnings**: ৳50 per day
- **Reset**: Daily at midnight

### AdSense Policies
- **Click Fraud**: Prohibited
- **Invalid Traffic**: Not allowed
- **Self-Clicking**: Forbidden
- **Incentivized Clicks**: Against policy

## Future Enhancements

### Possible Additions
1. **Video Ads**: Dedicated video ad section
2. **Rewarded Ads**: Higher rewards for longer ads
3. **Ad Categories**: Choose ad types
4. **Streak Bonuses**: Extra rewards for daily watching
5. **Referral Rewards**: Earn when referrals watch ads
6. **Premium Ads**: Higher paying ads for premium users
7. **Ad History**: Track which ads watched
8. **Earnings Graph**: Visualize ad earnings

## Troubleshooting

### Ads Not Showing
1. **Wait Time**: Allow 10-30 seconds for loading
2. **Ad Blocker**: Disable ad blocking extensions
3. **Account Status**: Check AdSense account approval
4. **Policy Issues**: Ensure content compliance
5. **Traffic**: Need real, organic traffic

### Low Ad Fill Rate
1. **Location**: Some regions have lower ad inventory
2. **Content**: Improve content quality
3. **Traffic**: Increase site traffic
4. **Settings**: Adjust AdSense settings

## Testing

### Development
- **Test Mode**: Use AdSense test mode during development
- **Real Ads**: Only show in production
- **Validation**: Use AMP validator tool
- **Performance**: Test on real mobile devices

### Production
- **Monitor**: Check AdSense dashboard
- **Analytics**: Track ad performance
- **User Feedback**: Collect user reports
- **Optimization**: Adjust based on data

## Compliance

### AdSense Policies
- Follow all Google AdSense policies
- No click fraud or invalid traffic
- Quality content required
- User experience priority

### AMP Requirements
- Valid AMP HTML
- Required scripts included
- Proper tag placement
- Performance standards met

## Support

### Resources
- [Google AdSense Help](https://support.google.com/adsense)
- [AMP Documentation](https://amp.dev/documentation/)
- [AMP Auto-Ads Guide](https://amp.dev/documentation/components/amp-auto-ads/)

### Contact
- AdSense Support for ad-related issues
- AMP Support for technical issues

## Notes

- Real ads only (no demo/fake ads)
- Requires approved AdSense account
- Mobile-optimized design
- AMP compliant for fast loading
- Integrated with reward system
- Daily limits enforced
- Professional appearance
- User-friendly interface

## Important

⚠️ **AdSense Account Required**: This page requires an active, approved Google AdSense account to display real ads.

⚠️ **Policy Compliance**: Ensure all content and traffic comply with Google AdSense policies to avoid account suspension.

⚠️ **Testing**: Use AdSense test mode during development. Only use real ads in production with real traffic.
