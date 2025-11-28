// Default packages
const defaultPackages = [
    { ads: 10, price: 500, duration: 30, dailyIncome: 25 },
    { ads: 15, price: 750, duration: 30, dailyIncome: 38 },
    { ads: 20, price: 1000, duration: 30, dailyIncome: 50 },
    { ads: 30, price: 1500, duration: 30, dailyIncome: 75 },
    { ads: 50, price: 2500, duration: 30, dailyIncome: 125 },
    { ads: 100, price: 5000, duration: 30, dailyIncome: 250 }
];

let currentEditIndex = -1;

// Initialize packages
function initializePackages() {
    let packages = localStorage.getItem('adPackages');
    if (!packages) {
        localStorage.setItem('adPackages', JSON.stringify(defaultPackages));
        return defaultPackages;
    }
    return JSON.parse(packages);
}

// Get packages
function getPackages() {
    return JSON.parse(localStorage.getItem('adPackages')) || defaultPackages;
}

// Save packages
function savePackages(packages) {
    try {
        localStorage.setItem('adPackages', JSON.stringify(packages));
        // Trigger event for real-time updates
        window.dispatchEvent(new CustomEvent('packagesUpdated', {
            detail: { packages: packages }
        }));
        return true;
    } catch (error) {
        console.error('Error saving packages:', error);
        return false;
    }
}

// Load and display packages
function loadPackages() {
    const packages = getPackages();
    const container = document.getElementById('packagesList');
    
    container.innerHTML = packages.map((pkg, index) => `
        <div class="package-item">
            <div class="package-details">
                <div class="package-name">${pkg.ads} Ads Package</div>
                <div class="package-meta">${pkg.duration} Days • Daily ৳${pkg.dailyIncome || 0}</div>
            </div>
            <div style="display: flex; align-items: center;">
                <div class="package-price">৳${pkg.price.toLocaleString()}</div>
                <div class="package-actions">
                    <button class="edit-btn" onclick="editPackage(${index})" title="Edit Package">✏️</button>
                    <button class="delete-btn" onclick="deletePackage(${index})" title="Delete Package">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Edit package
function editPackage(index) {
    const packages = getPackages();
    const pkg = packages[index];
    
    currentEditIndex = index;
    
    document.getElementById('editAds').value = `${pkg.ads} Ads Package`;
    document.getElementById('editDuration').value = pkg.duration;
    document.getElementById('editPrice').value = pkg.price;
    document.getElementById('editDailyIncome').value = pkg.dailyIncome || 0;
    
    document.getElementById('editModal').classList.add('active');
}

// Save package price
function savePackagePrice() {
    const duration = parseInt(document.getElementById('editDuration').value);
    const price = parseInt(document.getElementById('editPrice').value);
    const dailyIncome = parseInt(document.getElementById('editDailyIncome').value);
    
    if (!price || price <= 0) {
        showNotification('Please enter a valid price', 'error');
        return;
    }
    
    if (!duration || duration <= 0) {
        showNotification('Please enter a valid duration', 'error');
        return;
    }
    
    if (dailyIncome === undefined || dailyIncome < 0) {
        showNotification('Please enter a valid daily income', 'error');
        return;
    }
    
    const packages = getPackages();
    packages[currentEditIndex].price = price;
    packages[currentEditIndex].duration = duration;
    packages[currentEditIndex].dailyIncome = dailyIncome;
    
    const saved = savePackages(packages);
    
    if (saved) {
        loadPackages();
        closeEditModal();
        showNotification('Package updated successfully! Changes will apply to all users immediately.', 'success');
        console.log('Package updated:', packages[currentEditIndex]);
    } else {
        showNotification('Failed to save package. Please try again.', 'error');
    }
}

// Delete package
function deletePackage(index) {
    if (!confirm('Are you sure you want to delete this package?')) {
        return;
    }
    
    const packages = getPackages();
    const deletedPackage = packages[index];
    packages.splice(index, 1);
    
    const saved = savePackages(packages);
    
    if (saved) {
        loadPackages();
        showNotification('Package deleted successfully! Changes will apply to all users immediately.', 'success');
        console.log('Package deleted:', deletedPackage);
    } else {
        showNotification('Failed to delete package. Please try again.', 'error');
    }
}

// Show add package modal
function showAddPackageModal() {
    document.getElementById('newAds').value = '';
    document.getElementById('newDuration').value = '30';
    document.getElementById('newPrice').value = '';
    document.getElementById('addModal').classList.add('active');
}

// Add new package
function addNewPackage() {
    const ads = parseInt(document.getElementById('newAds').value);
    const duration = parseInt(document.getElementById('newDuration').value);
    const price = parseInt(document.getElementById('newPrice').value);
    const dailyIncome = parseInt(document.getElementById('newDailyIncome').value);
    
    if (!ads || ads <= 0) {
        showNotification('Please enter a valid number of ads', 'error');
        return;
    }
    
    if (!duration || duration <= 0) {
        showNotification('Please enter a valid duration', 'error');
        return;
    }
    
    if (!price || price <= 0) {
        showNotification('Please enter a valid price', 'error');
        return;
    }
    
    if (dailyIncome === undefined || dailyIncome < 0) {
        showNotification('Please enter a valid daily income', 'error');
        return;
    }
    
    const packages = getPackages();
    
    // Check if package already exists
    if (packages.some(pkg => pkg.ads === ads)) {
        showNotification('A package with this number of ads already exists!', 'error');
        return;
    }
    
    packages.push({ ads, price, duration, dailyIncome });
    
    // Sort by ads count
    packages.sort((a, b) => a.ads - b.ads);
    
    const saved = savePackages(packages);
    
    if (saved) {
        loadPackages();
        closeAddModal();
        showNotification('Package added successfully! Changes will apply to all users immediately.', 'success');
        console.log('New package added:', { ads, price, duration, dailyIncome });
    } else {
        showNotification('Failed to add package. Please try again.', 'error');
    }
}

// Reset to defaults
function resetToDefaults() {
    if (!confirm('Are you sure you want to reset all packages to default values? This action cannot be undone.')) {
        return;
    }
    
    const saved = savePackages(defaultPackages);
    
    if (saved) {
        loadPackages();
        showNotification('Packages reset to defaults! Changes will apply to all users immediately.', 'success');
        console.log('Packages reset to defaults');
    } else {
        showNotification('Failed to reset packages. Please try again.', 'error');
    }
}

// Close modals
function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
}

function closeAddModal() {
    document.getElementById('addModal').classList.remove('active');
}

// Show notification
function showNotification(message, type) {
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
        z-index: 10000;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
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
document.head.appendChild(style);

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializePackages();
    loadPackages();
});

console.log('Admin Package Management Loaded! 📦');
