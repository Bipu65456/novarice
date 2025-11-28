// Video Ads System with 15-second countdown and daily rotation

// Video playlist (YouTube embed URLs or self-hosted MP4)
const videoPlaylist = [
    {
        id: 1,
        // YouTube embed (will be converted to iframe)
        url: 'https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1&controls=0',
        type: 'youtube',
        title: 'Advertisement 1'
    },
    {
        id: 2,
        url: 'https://www.youtube.com/embed/jNQXAC9IVRw?autoplay=1&mute=1&controls=0',
        type: 'youtube',
        title: 'Advertisement 2'
    },
    {
        id: 3,
        url: 'https://www.youtube.com/embed/9bZkp7q19f0?autoplay=1&mute=1&controls=0',
        type: 'youtube',
        title: 'Advertisement 3'
    }
    // Add more videos here
    // For self-hosted: { id: 4, url: 'videos/ad4.mp4', type: 'mp4', title: 'Ad 4' }
];

// Configuration
const VIDEO_DURATION = 15; // seconds
const MAX_ADS_PER_DAY = 10;
const REWARD_PER_AD = 5;

// State
let currentVideoIndex = 0;
let timeLeft = VIDEO_DURATION;
let countdownInterval = null;
let watchedToday = 0;
let isMuted = true;

// Initialize
function init() {
    loadDailyProgress();
    selectDailyVideo();
    loadVideo();
    updateStats();
}

// Load daily progress from localStorage
function loadDailyProgress() {
    const today = new Date().toDateString();
    const stored = localStorage.getItem('videoAdsProgress');
    
    if (stored) {
        const data = JSON.parse(stored);
        if (data.date === today) {
            watchedToday = data.watched || 0;
            currentVideoIndex = data.currentIndex || 0;
        } else {
            // New day, reset
            watchedToday = 0;
            currentVideoIndex = 0;
            saveDailyProgress();
        }
    } else {
        saveDailyProgress();
    }
}

// Save daily progress
function saveDailyProgress() {
    const today = new Date().toDateString();
    localStorage.setItem('videoAdsProgress', JSON.stringify({
        date: today,
        watched: watchedToday,
        currentIndex: currentVideoIndex
    }));
}

// Select daily video (rotates based on day of year)
function selectDailyVideo() {
    const today = new Date();
    const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    currentVideoIndex = dayOfYear % videoPlaylist.length;
}

// Load video
function loadVideo() {
    const video = videoPlaylist[currentVideoIndex];
    const videoElement = document.getElementById('adVideo');
    const videoWrapper = videoElement.parentElement;
    
    if (video.type === 'youtube') {
        // Replace video element with iframe for YouTube
        const iframe = document.createElement('iframe');
        iframe.id = 'adVideo';
        iframe.width = '100%';
        iframe.height = '250';
        iframe.src = video.url;
        iframe.frameBorder = '0';
        iframe.allow = 'autoplay; encrypted-media';
        iframe.allowFullscreen = true;
        iframe.style.borderRadius = '10px';
        
        videoElement.replaceWith(iframe);
        
        // Start countdown immediately for YouTube
        startCountdown();
    } else {
        // Self-hosted video
        videoElement.src = video.url;
        videoElement.load();
        
        videoElement.addEventListener('loadeddata', () => {
            videoElement.play();
            startCountdown();
        });
        
        videoElement.addEventListener('ended', () => {
            onVideoComplete();
        });
    }
    
    document.querySelector('.ad-title').textContent = video.title;
}

// Start countdown timer
function startCountdown() {
    timeLeft = VIDEO_DURATION;
    updateCountdownDisplay();
    
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
    
    countdownInterval = setInterval(() => {
        timeLeft--;
        updateCountdownDisplay();
        updateProgress();
        
        if (timeLeft <= 0) {
            clearInterval(countdownInterval);
            onVideoComplete();
        }
    }, 1000);
}

// Update countdown display
function updateCountdownDisplay() {
    document.getElementById('countdown').textContent = timeLeft;
}

// Update progress bar
function updateProgress() {
    const progress = ((VIDEO_DURATION - timeLeft) / VIDEO_DURATION) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

// Video complete
function onVideoComplete() {
    if (watchedToday >= MAX_ADS_PER_DAY) {
        document.getElementById('videoStatus').textContent = 'Daily limit reached!';
        showNotification('Daily limit reached! Come back tomorrow.', 'info');
        return;
    }
    
    // Mark as watched
    watchedToday++;
    saveDailyProgress();
    
    // Add reward
    if (typeof addIncome === 'function') {
        addIncome(REWARD_PER_AD, 'Video Ad');
    }
    const newBalance = updateUserBalance(REWARD_PER_AD);
    
    // Update UI
    updateStats();
    document.getElementById('videoStatus').textContent = `Video complete! +৳${REWARD_PER_AD} earned`;
    document.getElementById('nextBtn').classList.add('show');
    
    // Show notification
    showNotification(`Video watched! +৳${REWARD_PER_AD} earned`, 'success');
    
    // Trigger balance update event
    window.dispatchEvent(new CustomEvent('depositApproved', { 
        detail: { amount: REWARD_PER_AD, newBalance: newBalance } 
    }));
}

// Load next video
function loadNextVideo() {
    if (watchedToday >= MAX_ADS_PER_DAY) {
        showNotification('Daily limit reached! Come back tomorrow.', 'info');
        return;
    }
    
    // Move to next video in playlist
    currentVideoIndex = (currentVideoIndex + 1) % videoPlaylist.length;
    saveDailyProgress();
    
    // Reset UI
    document.getElementById('nextBtn').classList.remove('show');
    document.getElementById('videoStatus').textContent = 'Video playing...';
    document.getElementById('progressFill').style.width = '0%';
    
    // Reload page to load new video
    location.reload();
}

// Update stats
function updateStats() {
    document.getElementById('adsWatched').textContent = watchedToday;
    document.getElementById('remainingAds').textContent = MAX_ADS_PER_DAY - watchedToday;
}

// Toggle mute
function toggleMute() {
    const videoElement = document.getElementById('adVideo');
    const muteBtn = document.getElementById('muteBtn');
    
    if (videoElement.tagName === 'VIDEO') {
        isMuted = !isMuted;
        videoElement.muted = isMuted;
        
        if (isMuted) {
            muteBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                    <line x1="23" y1="9" x2="17" y2="15"/>
                    <line x1="17" y1="9" x2="23" y2="15"/>
                </svg>
            `;
        } else {
            muteBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>
                </svg>
            `;
        }
    }
}

// Show notification
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? 'linear-gradient(135deg, #4CAF50, #45a049)' : 
                     type === 'error' ? 'linear-gradient(135deg, #f44336, #d32f2f)' : 
                     'linear-gradient(135deg, #2196F3, #1976D2)'};
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        max-width: 90%;
        text-align: center;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    init();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (countdownInterval) {
        clearInterval(countdownInterval);
    }
});
