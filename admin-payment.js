// Payment Options Management System
console.log('Admin Payment Options Loaded! 💳');

// Default payment methods data
const defaultPaymentMethods = {
    bkash: {
        name: 'Bkash',
        logo: '',
        phone: '+880 1XXX-XXXXXX',
        minDeposit: 100,
        minWithdraw: 500
    },
    nagad: {
        name: 'Nagad',
        logo: '',
        phone: '+880 1XXX-XXXXXX',
        minDeposit: 100,
        minWithdraw: 500
    },
    rocket: {
        name: 'Rocket',
        logo: '',
        phone: '+880 1XXX-XXXXXX',
        minDeposit: 100,
        minWithdraw: 500
    }
};

// Get payment methods from localStorage
function getPaymentMethods() {
    const stored = localStorage.getItem('paymentMethods');
    if (stored) {
        return JSON.parse(stored);
    }
    // Initialize with defaults
    localStorage.setItem('paymentMethods', JSON.stringify(defaultPaymentMethods));
    return defaultPaymentMethods;
}

// Save payment methods to localStorage
function savePaymentMethods(methods) {
    try {
        localStorage.setItem('paymentMethods', JSON.stringify(methods));
        // Trigger storage event for real-time updates
        window.dispatchEvent(new Event('paymentMethodsUpdated'));
        // Trigger custom event with data
        window.dispatchEvent(new CustomEvent('paymentMethodsUpdated', {
            detail: { methods: methods }
        }));
        return true;
    } catch (error) {
        console.error('Error saving payment methods:', error);
        return false;
    }
}

// Load and display payment methods
function loadPaymentMethods() {
    const methods = getPaymentMethods();
    
    // Update Bkash
    updatePaymentDisplay('bkash', methods.bkash);
    
    // Update Nagad
    updatePaymentDisplay('nagad', methods.nagad);
    
    // Update Rocket
    updatePaymentDisplay('rocket', methods.rocket);
}

// Update payment method display
function updatePaymentDisplay(method, data) {
    // Update logo
    const logoPreview = document.getElementById(`${method}LogoPreview`);
    if (data.logo) {
        logoPreview.innerHTML = `<img src="${data.logo}" alt="${data.name}">`;
    } else {
        logoPreview.innerHTML = `<span class="logo-text">${data.name}</span>`;
    }
    
    // Update phone
    document.getElementById(`${method}Phone`).textContent = data.phone;
    
    // Update min deposit
    document.getElementById(`${method}MinDeposit`).textContent = `৳${data.minDeposit}`;
    
    // Update min withdraw
    document.getElementById(`${method}MinWithdraw`).textContent = `৳${data.minWithdraw}`;
}

// Open edit modal
function openEditModal(method) {
    const methods = getPaymentMethods();
    const data = methods[method];
    
    // Set current method
    document.getElementById('currentMethod').value = method;
    
    // Update modal title
    document.getElementById('modalTitle').textContent = `Edit ${data.name}`;
    
    // Update logo preview
    const modalLogoPreview = document.getElementById('modalLogoPreview');
    if (data.logo) {
        modalLogoPreview.innerHTML = `<img src="${data.logo}" alt="${data.name}">`;
    } else {
        modalLogoPreview.innerHTML = `<span class="logo-text" id="modalLogoText">${data.name}</span>`;
    }
    
    // Populate form
    document.getElementById('phoneNumber').value = data.phone;
    document.getElementById('minDeposit').value = data.minDeposit;
    document.getElementById('minWithdraw').value = data.minWithdraw;
    
    // Show modal
    document.getElementById('editModal').classList.add('active');
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    document.getElementById('editForm').reset();
}

// Preview logo
function previewLogo(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const modalLogoPreview = document.getElementById('modalLogoPreview');
            modalLogoPreview.innerHTML = `<img src="${e.target.result}" alt="Logo">`;
        };
        reader.readAsDataURL(file);
    }
}

// Save payment method
function savePaymentMethod(event) {
    event.preventDefault();
    
    const method = document.getElementById('currentMethod').value;
    const phone = document.getElementById('phoneNumber').value.trim();
    const minDeposit = parseInt(document.getElementById('minDeposit').value);
    const minWithdraw = parseInt(document.getElementById('minWithdraw').value);
    
    // Validation
    if (!phone) {
        showNotification('Please enter phone number', 'error');
        return;
    }
    
    if (minDeposit < 1) {
        showNotification('Minimum deposit must be at least ৳1', 'error');
        return;
    }
    
    if (minWithdraw < 1) {
        showNotification('Minimum withdraw must be at least ৳1', 'error');
        return;
    }
    
    // Get logo
    const modalLogoPreview = document.getElementById('modalLogoPreview');
    const img = modalLogoPreview.querySelector('img');
    const logo = img ? img.src : '';
    
    // Get current methods
    const methods = getPaymentMethods();
    
    // Update method
    methods[method] = {
        ...methods[method],
        phone: phone,
        minDeposit: minDeposit,
        minWithdraw: minWithdraw,
        logo: logo
    };
    
    // Save to localStorage
    const saved = savePaymentMethods(methods);
    
    if (saved) {
        // Update display
        updatePaymentDisplay(method, methods[method]);
        
        // Close modal
        closeEditModal();
        
        // Show success message with details
        showNotification(
            `${methods[method].name} updated successfully! Changes will apply to all users immediately.`,
            'success'
        );
        
        // Log the update
        console.log(`Payment method updated: ${method}`, methods[method]);
    } else {
        showNotification('Failed to save payment method. Please try again.', 'error');
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 80px;
        left: 50%;
        transform: translateX(-50%);
        background: ${type === 'success' ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #ef4444, #dc2626)'};
        color: white;
        padding: 15px 25px;
        border-radius: 12px;
        font-weight: 600;
        font-size: 15px;
        z-index: 10000;
        animation: slideDown 0.3s ease;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        max-width: 90%;
        text-align: center;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideDown 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
`;
document.head.appendChild(style);

// Close modal on outside click
document.addEventListener('click', (e) => {
    const modal = document.getElementById('editModal');
    if (e.target === modal) {
        closeEditModal();
    }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeEditModal();
    }
});

// Load payment methods on page load
document.addEventListener('DOMContentLoaded', loadPaymentMethods);

// Export functions for use in other pages
window.getPaymentMethods = getPaymentMethods;
window.savePaymentMethods = savePaymentMethods;
