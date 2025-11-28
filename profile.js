// Navigation functionality
const navItems = document.querySelectorAll('.nav-item');

navItems.forEach(item => {
    item.addEventListener('click', function() {
        navItems.forEach(nav => nav.classList.remove('active'));
        this.classList.add('active');
    });
});

// Option box click animations
const optionBoxes = document.querySelectorAll('.option-box');

optionBoxes.forEach(box => {
    box.addEventListener('click', function() {
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 150);
        
        // Get the option name
        const optionName = this.querySelector('span').textContent;
        console.log(`${optionName} clicked`);
        
        // Handle Settings navigation
        if (optionName === 'Settings') {
            window.location.href = 'settings.html';
            return;
        }
        
        // Handle Support navigation
        if (optionName === 'Support') {
            window.location.href = 'support.html';
            return;
        }
        
        // Handle History navigation
        if (optionName === 'History') {
            window.location.href = 'history.html';
            return;
        }
        
        // Handle Logout
        if (optionName === 'Logout') {
            if (confirm('Are you sure you want to logout?')) {
                logoutUser();
            }
            return;
        }
        
        // Add ripple effect
        const ripple = document.createElement('div');
        ripple.style.position = 'absolute';
        ripple.style.borderRadius = '50%';
        ripple.style.background = 'rgba(255, 255, 255, 0.5)';
        ripple.style.width = '10px';
        ripple.style.height = '10px';
        ripple.style.animation = 'ripple 0.6s ease-out';
        ripple.style.pointerEvents = 'none';
        
        this.style.position = 'relative';
        this.style.overflow = 'hidden';
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// Add ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        0% {
            transform: scale(0);
            opacity: 1;
        }
        100% {
            transform: scale(10);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Profile card hover effect
const profileCard = document.querySelector('.profile-card');

profileCard.addEventListener('mousemove', function(e) {
    const rect = this.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = (y - centerY) / 30;
    const rotateY = (centerX - x) / 30;
    
    this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
});

profileCard.addEventListener('mouseleave', function() {
    this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0)';
});

profileCard.style.transition = 'transform 0.3s ease';

console.log('NOVARICE Profile Page Loaded! 👤');


// Messages functionality
function openMessages() {
    const modal = document.getElementById('messagesModal');
    modal.classList.add('active');
    
    // Focus on input
    setTimeout(() => {
        document.getElementById('messageInput').focus();
    }, 300);
}

function closeMessages() {
    const modal = document.getElementById('messagesModal');
    modal.classList.remove('active');
}

// Close modal when clicking outside
document.addEventListener('click', (e) => {
    const modal = document.getElementById('messagesModal');
    if (e.target === modal) {
        closeMessages();
    }
});

// Send message function
function sendMessage() {
    const input = document.getElementById('messageInput');
    const messageText = input.value.trim();
    
    if (!messageText) return;
    
    // Add user message to list
    addMessageToList(messageText, 'user');
    
    // Check for admin trigger keyword
    if (messageText.toLowerCase() === 'mamun') {
        triggerAdminPanel();
    } else {
        // Send normal response
        setTimeout(() => {
            addMessageToList('Thank you for your message. Support will respond shortly.', 'system');
        }, 500);
    }
    
    // Clear input
    input.value = '';
}

// Add message to list
function addMessageToList(text, type) {
    const messageList = document.getElementById('messageList');
    const messageItem = document.createElement('div');
    messageItem.className = `message-item ${type}-message`;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    messageItem.innerHTML = `
        <p class="message-text">${text}</p>
        <span class="message-time">${timeString}</span>
    `;
    
    messageList.appendChild(messageItem);
    
    // Scroll to bottom
    messageList.scrollTop = messageList.scrollHeight;
}

// Trigger admin panel
function triggerAdminPanel() {
    // Show notification
    showAdminNotification();
    
    // Add system message
    setTimeout(() => {
        addMessageToList('🔐 Admin access granted! Redirecting to Admin Panel...', 'system');
    }, 500);
    
    // Redirect to admin panel after 2 seconds
    setTimeout(() => {
        window.location.href = 'admin.html';
    }, 2000);
}

// Show admin trigger notification
function showAdminNotification() {
    const notification = document.createElement('div');
    notification.className = 'admin-trigger-notification';
    notification.innerHTML = '✅ Admin Panel Access Granted!';
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.5s ease reverse';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 2500);
}

// Allow Enter key to send message
document.addEventListener('DOMContentLoaded', () => {
    const messageInput = document.getElementById('messageInput');
    if (messageInput) {
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    }
});


// ========================================
// PROFILE EDIT FUNCTIONALITY
// ========================================

// User profile data structure
function getUserProfile() {
    const defaultProfile = {
        fullName: 'John Doe',
        email: 'user@novarice.com',
        phone: '+880 1XXX-XXXXXX',
        address: '',
        dob: '',
        profilePic: '',
        password: 'password123' // In real app, this should be hashed
    };
    
    const profile = localStorage.getItem('userProfile');
    return profile ? JSON.parse(profile) : defaultProfile;
}

function saveUserProfile(profile) {
    localStorage.setItem('userProfile', JSON.stringify(profile));
}

// Open Edit Profile Modal
function openEditModal() {
    const modal = document.getElementById('editProfileModal');
    const profile = getUserProfile();
    
    // Populate form with current data
    document.getElementById('fullName').value = profile.fullName || '';
    document.getElementById('email').value = profile.email || '';
    document.getElementById('phone').value = profile.phone || '';
    document.getElementById('address').value = profile.address || '';
    document.getElementById('dob').value = profile.dob || '';
    
    // Clear password fields
    document.getElementById('currentPasswordEdit').value = '';
    document.getElementById('newPasswordEdit').value = '';
    
    // Show profile picture if exists
    if (profile.profilePic) {
        const preview = document.getElementById('profilePicPreview');
        preview.innerHTML = `<img src="${profile.profilePic}" alt="Profile">`;
    }
    
    modal.classList.add('active');
}

// Close Edit Profile Modal
function closeEditModal() {
    const modal = document.getElementById('editProfileModal');
    modal.classList.remove('active');
}

// Preview Profile Picture
function previewProfilePic(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById('profilePicPreview');
            preview.innerHTML = `<img src="${e.target.result}" alt="Profile">`;
        };
        reader.readAsDataURL(file);
    }
}

// Validate Phone Number
function validatePhone(phone) {
    // Bangladesh phone number format: +880 1XXX-XXXXXX
    const phoneRegex = /^\+880\s?1[0-9]{3}-?[0-9]{6}$/;
    return phoneRegex.test(phone);
}

// Validate Email
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Save Profile
function saveProfile(event) {
    event.preventDefault();
    
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const dob = document.getElementById('dob').value;
    const currentPasswordEdit = document.getElementById('currentPasswordEdit').value;
    const newPasswordEdit = document.getElementById('newPasswordEdit').value;
    
    // Validation
    if (!fullName) {
        showNotification('Please enter your full name', 'error');
        return;
    }
    
    if (email && !validateEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    if (!validatePhone(phone)) {
        showNotification('Please enter a valid phone number (+880 1XXX-XXXXXX)', 'error');
        return;
    }
    
    // Get current profile
    const profile = getUserProfile();
    
    // Handle password change if provided
    if (newPasswordEdit) {
        if (!currentPasswordEdit) {
            showNotification('Please enter your current password to change it', 'error');
            return;
        }
        
        if (currentPasswordEdit !== profile.password) {
            showNotification('Current password is incorrect', 'error');
            return;
        }
        
        if (newPasswordEdit.length < 8) {
            showNotification('New password must be at least 8 characters', 'error');
            return;
        }
        
        const strength = checkPasswordStrength(newPasswordEdit);
        if (strength === 'weak') {
            showNotification('Please choose a stronger password', 'error');
            return;
        }
        
        profile.password = newPasswordEdit;
    }
    
    // Get profile picture
    const preview = document.getElementById('profilePicPreview');
    const img = preview.querySelector('img');
    const profilePic = img ? img.src : '';
    
    // Update profile data
    profile.fullName = fullName;
    profile.email = email;
    profile.phone = phone;
    profile.address = address;
    profile.dob = dob;
    if (profilePic) {
        profile.profilePic = profilePic;
    }
    
    // Save to localStorage
    saveUserProfile(profile);
    
    // Update display
    updateProfileDisplay();
    
    // Close modal
    closeEditModal();
    
    // Show success message
    const message = newPasswordEdit ? 'Profile and password updated successfully!' : 'Profile updated successfully!';
    showNotification(message, 'success');
}

// Update Profile Display
function updateProfileDisplay() {
    const profile = getUserProfile();
    
    // Update name in balance card
    const nameElements = document.querySelectorAll('.user-name');
    nameElements.forEach(el => {
        el.textContent = profile.fullName;
    });
    
    // Update profile avatar if picture exists
    if (profile.profilePic) {
        const avatars = document.querySelectorAll('.profile-avatar');
        avatars.forEach(avatar => {
            avatar.innerHTML = `<img src="${profile.profilePic}" alt="Profile" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">`;
        });
    }
}

// ========================================
// PASSWORD CHANGE FUNCTIONALITY
// ========================================
// Password change is now integrated into the main edit form

// Toggle Password Visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    if (input.type === 'password') {
        input.type = 'text';
    } else {
        input.type = 'password';
    }
}

// Check Password Strength
function checkPasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    if (strength <= 2) return 'weak';
    if (strength <= 4) return 'medium';
    return 'strong';
}

// Update profile display on load
document.addEventListener('DOMContentLoaded', () => {
    updateProfileDisplay();
    
    // Check if coming from settings with edit action
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'edit') {
        // Open edit modal after a short delay
        setTimeout(() => {
            openEditModal();
        }, 300);
    }
});



// Show Notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #10b981, #34d399)' : 'linear-gradient(135deg, #ef4444, #f87171)'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        font-weight: 600;
        font-size: 15px;
        z-index: 20000;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        animation: slideInRight 0.3s ease;
        max-width: 90%;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyle);

// Close modal on outside click
document.addEventListener('click', (e) => {
    const editModal = document.getElementById('editProfileModal');
    
    if (e.target === editModal) {
        closeEditModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeEditModal();
    }
});
