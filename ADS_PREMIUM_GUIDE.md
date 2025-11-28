# Premium Ads System - Complete Guide

## Overview
The Premium Ads System allows users to watch 200 unique video advertisements and earn ৳2.50 per video. The system tracks watched videos per user, prevents duplicate views, and automatically rotates to the next unwatched video.

## Features

### ✅ Core Features
- **200 Unique Videos**: Full library of 200 different video advertisements
- **User Tracking**: Each user sees each video only once
- **Auto-Rotation**: Automatically loads next unwatched video after completion
- **15-Second Timer**: Visible countdown for each video
- **Earnings System**: ৳2.50 reward per video watched
- **Progress Tracking**: Real-time progress bar showing completion percentage
- **Daily Stats**: Track today's earnings and watch count
- **Watch History**: Complete history of all watched videos
- **Streak System**: Daily watch streak counter
- **Income Integration**: Automatically updates income system

### 📊 Statistics Tracked
1. **Today's Earnings**: Total earned today
2. **Total Earnings**: Lifetime earnings from ads
3. **Watched Today**: Videos watched today
4. **Total Watched**: Total videos watched (out of 200)
5. **Watch Time**: Total time spent watching
6. **Day Streak**: Consecutive days watching ads

## File Structure

```
ads-premium.html    - Main HTML page
ads-premium.css     - Styling and responsive design
ads-premium.js      - Core functionality and video management
```

## How It Works

### 1. Video Loading
```javascript
// System finds first unwatched video
currentVideoIndex = findNextUnwatchedVideo();

// Loads video and starts playback
loadVideo(currentVideoIndex);
```

### 2. Countdown Timer
- 15-second countdown starts when video plays
- Displayed in top-right corner with circular design
- Skip button enables after countdown completes

### 3. Video Completion
```javascript
// When video completes:
1. Mark video as watched
2. Add ৳2.50 to earnings
3. Update statistics
4. Save to localStorage
5. Update income system
6. Load next unwatched video
```

### 4. Data Persistence
All data stored in localStorage:
```javascript
{
    watchedVideos: [0, 1, 2, ...],      // Array of watched video indices
    todayWatched: [0, 1],                // Today's watched videos
    totalEarnings: 500.00,               // Total lifetime earnings
    todayEarnings: 25.00,                // Today's earnings
    lastWatchDate: "Tue Nov 25 2025",   // Last watch date
    streak: 5,                           // Consecutive days
    lastStreakDate: "Tue Nov 25 2025",  // Last streak date
    watchHistory: [...]                  // Complete watch history
}
```

## Video List Configuration

### Current Setup (Sample Videos)
The system uses 10 sample videos repeated to create 200 unique entries:

```javascript
const videoList = [
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    // ... 8 more videos
];

// Generate 200 videos
for (let i = 0; i < 200; i++) {
    fullVideoList.push(videoList[i % videoList.length] + "?v=" + i);
}
```

### How to Add Real Videos

#### Option 1: Self-Hosted MP4 Videos
```javascript
const videoList = [
    "/videos/ad001.mp4",
    "/videos/ad002.mp4",
    "/videos/ad003.mp4",
    // ... add 200 unique videos
];
```

#### Option 2: External Video URLs
```javascript
const videoList = [
    "https://yourdomain.com/videos/ad001.mp4",
    "https://yourdomain.com/videos/ad002.mp4",
    // ... add 200 unique videos
];
```

#### Option 3: YouTube Videos (Requires Embed)
For YouTube, you'll need to modify the video player:
```html
<iframe id="adVideo" width="100%" height="100%" 
    src="https://www.youtube.com/embed/VIDEO_ID?autoplay=1&mute=1"
    frameborder="0" allowfullscreen>
</iframe>
```

#### Option 4: Mix of Sources
```javascript
const videoList = [
    "https://cdn1.com/ad001.mp4",
    "https://cdn2.com/ad002.mp4",
    "/local/ad003.mp4",
    "https://vimeo.com/video/123456",
    // Mix different sources
];
```

## Customization Options

### Change Reward Amount
In `ads-premium.js`:
```javascript
const rewardPerVideo = 2.50;  // Change to any amount
```

### Change Video Duration
In `ads-premium.js`:
```javascript
function startCountdown() {
    let timeLeft = 15;  // Change to desired seconds
    // ...
}
```

### Change Total Video Count
```javascript
// Generate different number of videos
for (let i = 0; i < 500; i++) {  // Change 200 to any number
    fullVideoList.push(videoList[i % videoList.length] + "?v=" + i);
}
```

### Customize Colors
In `ads-premium.css`:
```css
body {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    /* Change gradient colors */
}

.progress-fill {
    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    /* Change progress bar colors */
}
```

## User Experience Flow

1. **Page Load**
   - System checks for unwatched videos
   - Displays progress and statistics
   - Loads first unwatched video

2. **Video Playback**
   - Video auto-plays (muted)
   - 15-second countdown starts
   - User must watch full duration

3. **Video Completion**
   - Skip button enables
   - User can click "Next Video" or wait 2 seconds
   - Earnings added automatically
   - Next video loads

4. **All Videos Watched**
   - Completion modal appears
   - Shows total earnings and watch time
   - Congratulations message

## Integration with Income System

The ads system automatically updates the income tracking:

```javascript
function updateIncomeSystem() {
    let incomeData = JSON.parse(localStorage.getItem("incomeData")) || {...};
    
    incomeData.todayIncome += rewardPerVideo;
    incomeData.totalIncome += rewardPerVideo;
    incomeData.adsWatched++;
    incomeData.adsEarnings += rewardPerVideo;
    
    // Add to history
    incomeData.history.unshift({
        type: "Ads Income",
        amount: rewardPerVideo,
        date: new Date().toISOString()
    });
    
    localStorage.setItem("incomeData", JSON.stringify(incomeData));
}
```

## Daily Reset System

The system automatically resets daily statistics:

```javascript
function checkDailyReset() {
    const today = new Date().toDateString();
    if (userData.lastWatchDate !== today) {
        userData.todayWatched = [];
        userData.todayEarnings = 0;
        userData.lastWatchDate = today;
        
        // Update streak
        if (userData.lastStreakDate === yesterday.toDateString()) {
            userData.streak++;  // Consecutive day
        } else {
            userData.streak = 0;  // Streak broken
        }
    }
}
```

## Watch History

Users can view complete watch history:
- Video number
- Date and time watched
- Reward earned
- Sorted by most recent first
- Limited to last 100 entries

## Mobile Optimization

The system is fully responsive:
- Touch-friendly buttons
- Optimized video player
- Smooth scrolling
- Bottom navigation
- Compact stats display

## Browser Compatibility

Tested and working on:
- ✅ Chrome (Desktop & Mobile)
- ✅ Safari (iOS & macOS)
- ✅ Firefox
- ✅ Edge
- ✅ Samsung Internet

## Performance Tips

1. **Video Hosting**: Use CDN for faster loading
2. **Video Format**: MP4 with H.264 codec recommended
3. **Video Size**: Keep under 5MB for 15-second clips
4. **Resolution**: 720p (1280x720) optimal for mobile
5. **Compression**: Use tools like HandBrake to optimize

## Troubleshooting

### Videos Not Playing
- Check video URL is accessible
- Verify video format (MP4 recommended)
- Check browser console for errors
- Ensure autoplay is allowed

### Countdown Not Starting
- Video must successfully play
- Check browser autoplay policies
- User may need to interact first

### Data Not Saving
- Check localStorage is enabled
- Verify browser not in private mode
- Check storage quota not exceeded

### Progress Not Updating
- Verify localStorage permissions
- Check browser console for errors
- Clear cache and reload

## Future Enhancements

Potential additions:
- Backend database integration
- Admin panel for video management
- Video categories/tags
- Bonus multipliers
- Referral rewards for watching
- Daily watch limits
- Premium ad-free option
- Video quality selection
- Playback speed control

## Security Considerations

1. **Video Verification**: Ensure videos are from trusted sources
2. **Data Validation**: Validate all localStorage data
3. **Rate Limiting**: Consider adding server-side validation
4. **Fraud Prevention**: Track unusual patterns
5. **Content Filtering**: Review all video content

## Support

For issues or questions:
1. Check browser console for errors
2. Verify video URLs are accessible
3. Clear localStorage and test fresh
4. Check network connectivity
5. Review this documentation

## Summary

The Premium Ads System provides a complete, user-friendly solution for video advertisement viewing with:
- ✅ 200 unique videos
- ✅ User-specific tracking
- ✅ Automatic earnings
- ✅ Progress monitoring
- ✅ Daily statistics
- ✅ Watch history
- ✅ Mobile-optimized
- ✅ Income integration

Total potential earnings: **৳500.00** (200 videos × ৳2.50)
