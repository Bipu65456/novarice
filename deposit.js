let selectedMethod = 'bkash';

// Company numbers for different payment methods
const companyNumbers = {
    'bkash': '01712345678',
    'nagad': '01812345678',
    'rocket': '01912345678',
    'bank': '1234567890123456'
};

// Select payment method
function selectPayment(method) {
    selectedMethod = method;
    
    // Update active state
    document.querySelectorAll('.payment-method').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.closest('.payment-method').classList.add('active');
    
    // Update method name in form
    const methodNames = {
        'bkash': 'Bkash',
        'nagad': 'Nagad',
        'rocket': 'Rocket',
        'bank': 'Bank'
    };
    document.getElementById('methodName').textContent = methodNames[method];
    document.getElementById('companyMethodName').textContent = methodNames[method];
    
    // Update company number
    document.getElementById('companyNumber').textContent = companyNumbers[method];
}

// Copy company number to clipboard
function copyNumber() {
    const companyNumber = document.getElementById('companyNumber').textContent;
    
    // Copy to clipboard
    navigator.clipboard.writeText(companyNumber).then(() => {
        // Visual feedback
        const copyBtn = document.querySelector('.copy-btn');
        const originalHTML = copyBtn.innerHTML;
        
        copyBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>';
        copyBtn.style.background = 'rgba(76, 175, 80, 0.4)';
        
        setTimeout(() => {
            copyBtn.innerHTML = originalHTML;
            copyBtn.style.background = '';
        }, 1500);
        
        // Show alert
        showAlert('Number copied to clipboard!', 'success');
    }).catch(() => {
        showAlert('Failed to copy number', 'error');
    });
}

// Update amount display
function updateAmount() {
    // Remove active state from preset buttons
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.classList.remove('active');
    });
}

// Set amount from preset buttons
function setAmount(amount) {
    document.getElementById('depositAmount').value = amount;
    updateAmount();
    
    // Add active state to clicked button
    document.querySelectorAll('.preset-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Animation
    event.target.style.transform = 'scale(1.1)';
    setTimeout(() => {
        event.target.style.transform = 'scale(1)';
    }, 200);
}

// Format number with commas
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// Confirm deposit
function confirmDeposit() {
    const amount = document.getElementById('depositAmount').value;
    const userNumber = document.getElementById('userNumber').value;
    const confirmBtn = document.querySelector('.confirm-btn');
    
    // Validation
    if (!amount || amount < 100) {
        showAlert('Please enter a valid amount (minimum ৳100)', 'error');
        return;
    }
    
    if (!userNumber || userNumber.length !== 11) {
        showAlert('Please enter a valid 11-digit mobile number', 'error');
        return;
    }
    
    if (!userNumber.startsWith('01')) {
        showAlert('Mobile number must start with 01', 'error');
        return;
    }
    
    // Processing state
    const originalHTML = confirmBtn.innerHTML;
    confirmBtn.innerHTML = '<span>Processing...</span>';
    confirmBtn.style.background = 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)';
    confirmBtn.disabled = true;
    
    setTimeout(() => {
        const methodNames = {
            'bkash': 'Bkash',
            'nagad': 'Nagad',
            'rocket': 'Rocket',
            'bank': 'Bank'
        };
        
        // Create deposit request in the system
        const request = createDepositRequest(amount, selectedMethod, userNumber);
        
        showAlert(
            `Deposit Request Submitted!\n\nRequest ID: ${request.id}\nMethod: ${methodNames[selectedMethod]}\nAmount: ৳${formatNumber(amount)}\nNumber: ${userNumber}\n\nYour request is pending admin approval. You will be notified once processed.`,
            'success'
        );
        
        // Reset form
        setTimeout(() => {
            document.getElementById('depositAmount').value = '';
            document.getElementById('userNumber').value = '';
            document.querySelectorAll('.preset-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            confirmBtn.innerHTML = originalHTML;
            confirmBtn.style.background = '';
            confirmBtn.disabled = false;
        }, 2000);
    }, 1500);
}

// Show alert
function showAlert(message, type) {
    alert(message);
}

// Validate number input
document.addEventListener('DOMContentLoaded', () => {
    const userNumberInput = document.getElementById('userNumber');
    
    userNumberInput.addEventListener('input', (e) => {
        // Only allow numbers
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
        
        // Limit to 11 digits
        if (e.target.value.length > 11) {
            e.target.value = e.target.value.slice(0, 11);
        }
    });
});
