// Firebase Helper Functions for NOVARICE
// This file contains utility functions for Firebase operations

import { 
    auth, 
    db, 
    analytics,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    collection,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    query,
    where,
    getDocs,
    serverTimestamp,
    increment,
    logEvent
} from './firebase-config.js';

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

/**
 * Register a new user with Firebase Authentication
 * @param {string} email - User's email (we'll use number@novarice.com format)
 * @param {string} password - User's password
 * @param {string} name - User's full name
 * @param {string} number - User's mobile number
 * @param {string} referralCode - Optional referral code
 * @returns {Promise<Object>} - User data and success status
 */
export async function registerUserWithFirebase(email, password, name, number, referralCode = '') {
    try {
        // Create user in Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Generate unique referral code
        const userReferralCode = generateReferralCode(name, number);
        
        // Create complete user document in Firestore with all fields
        const userData = {
            uid: user.uid,
            name: name,
            number: number,
            email: email,
            phone: number,
            username: name,
            referralCode: userReferralCode,
            referredBy: referralCode || null,
            balance: 0,
            totalDeposit: 0,
            totalWithdraw: 0,
            totalIncome: 0,
            status: 'active',
            referrals: [],
            deposits: [],
            purchasedPackages: [],
            withdrawals: [],
            incomeHistory: [],
            bonusHistory: [],
            createdAt: serverTimestamp(),
            lastLogin: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        await setDoc(doc(db, 'users', user.uid), userData);
        
        // If referred, add referral bonus
        if (referralCode) {
            await processReferralBonus(referralCode, user.uid, name);
        }
        
        // Log analytics event
        logEvent(analytics, 'sign_up', {
            method: 'email',
            user_id: user.uid,
            user_name: name
        });
        
        return {
            success: true,
            user: userData,
            message: 'Registration successful'
        };
        
    } catch (error) {
        console.error('Registration error:', error);
        
        let message = 'Registration failed';
        if (error.code === 'auth/email-already-in-use') {
            message = 'This mobile number is already registered';
        } else if (error.code === 'auth/weak-password') {
            message = 'Password should be at least 6 characters';
        }
        
        return {
            success: false,
            message: message,
            error: error.code
        };
    }
}

/**
 * Login user with Firebase Authentication
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} - User data and success status
 */
export async function loginUserWithFirebase(email, password) {
    try {
        // Sign in with Firebase Authentication
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Get user data from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (!userDoc.exists()) {
            throw new Error('User data not found');
        }
        
        const userData = userDoc.data();
        
        // Update last login
        await updateDoc(doc(db, 'users', user.uid), {
            lastLogin: serverTimestamp()
        });
        
        // Log analytics event
        logEvent(analytics, 'login', {
            method: 'email',
            user_id: user.uid
        });
        
        return {
            success: true,
            user: { ...userData, uid: user.uid },
            message: 'Login successful'
        };
        
    } catch (error) {
        console.error('Login error:', error);
        
        let message = 'Login failed';
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
            message = 'Invalid mobile number or password';
        } else if (error.code === 'auth/too-many-requests') {
            message = 'Too many failed attempts. Please try again later';
        }
        
        return {
            success: false,
            message: message,
            error: error.code
        };
    }
}

/**
 * Logout current user
 * @returns {Promise<Object>} - Success status
 */
export async function logoutUserFromFirebase() {
    try {
        await signOut(auth);
        
        // Log analytics event
        logEvent(analytics, 'logout');
        
        return {
            success: true,
            message: 'Logout successful'
        };
        
    } catch (error) {
        console.error('Logout error:', error);
        return {
            success: false,
            message: 'Logout failed',
            error: error.code
        };
    }
}

/**
 * Get current authenticated user
 * @returns {Promise<Object|null>} - Current user or null
 */
export function getCurrentFirebaseUser() {
    return auth.currentUser;
}

/**
 * Listen for authentication state changes
 * @param {Function} callback - Callback function to handle auth state
 */
export function onAuthStateChange(callback) {
    return onAuthStateChanged(auth, callback);
}

// ============================================
// FIRESTORE FUNCTIONS
// ============================================

/**
 * Get user data from Firestore
 * @param {string} uid - User ID
 * @returns {Promise<Object>} - User data
 */
export async function getUserData(uid) {
    try {
        const userDoc = await getDoc(doc(db, 'users', uid));
        
        if (userDoc.exists()) {
            return {
                success: true,
                data: { ...userDoc.data(), uid: uid }
            };
        } else {
            return {
                success: false,
                message: 'User not found'
            };
        }
        
    } catch (error) {
        console.error('Error getting user data:', error);
        return {
            success: false,
            message: 'Error loading user data',
            error: error.code
        };
    }
}

/**
 * Update user balance
 * @param {string} uid - User ID
 * @param {number} amount - Amount to add (positive) or subtract (negative)
 * @returns {Promise<Object>} - Success status
 */
export async function updateUserBalance(uid, amount) {
    try {
        const userRef = doc(db, 'users', uid);
        
        await updateDoc(userRef, {
            balance: increment(amount)
        });
        
        // Log analytics event
        logEvent(analytics, 'balance_update', {
            user_id: uid,
            amount: amount
        });
        
        return {
            success: true,
            message: 'Balance updated'
        };
        
    } catch (error) {
        console.error('Error updating balance:', error);
        return {
            success: false,
            message: 'Error updating balance',
            error: error.code
        };
    }
}

/**
 * Save user data to Firestore
 * @param {string} uid - User ID
 * @param {Object} data - Data to save
 * @returns {Promise<Object>} - Success status
 */
export async function saveUserData(uid, data) {
    try {
        await updateDoc(doc(db, 'users', uid), data);
        
        return {
            success: true,
            message: 'Data saved'
        };
        
    } catch (error) {
        console.error('Error saving data:', error);
        return {
            success: false,
            message: 'Error saving data',
            error: error.code
        };
    }
}

/**
 * Validate referral code
 * @param {string} referralCode - Referral code to validate
 * @returns {Promise<Object>} - Validation result
 */
export async function validateReferralCode(referralCode) {
    try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('referralCode', '==', referralCode));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
            const referrerDoc = querySnapshot.docs[0];
            return {
                success: true,
                valid: true,
                referrerId: referrerDoc.id,
                referrerData: referrerDoc.data()
            };
        } else {
            return {
                success: true,
                valid: false,
                message: 'Invalid referral code'
            };
        }
        
    } catch (error) {
        console.error('Error validating referral code:', error);
        return {
            success: false,
            message: 'Error validating referral code',
            error: error.code
        };
    }
}

/**
 * Process referral bonus
 * @param {string} referralCode - Referral code
 * @param {string} newUserId - New user's ID
 * @param {string} newUserName - New user's name
 * @returns {Promise<Object>} - Success status
 */
async function processReferralBonus(referralCode, newUserId, newUserName) {
    try {
        const validation = await validateReferralCode(referralCode);
        
        if (validation.valid) {
            const referrerId = validation.referrerId;
            const referrerRef = doc(db, 'users', referrerId);
            
            // Add bonus to referrer
            await updateDoc(referrerRef, {
                balance: increment(100),
                referrals: [...(validation.referrerData.referrals || []), {
                    userId: newUserId,
                    name: newUserName,
                    joinedAt: serverTimestamp(),
                    bonus: 100
                }]
            });
            
            // Log analytics event
            logEvent(analytics, 'referral_bonus', {
                referrer_id: referrerId,
                new_user_id: newUserId,
                bonus_amount: 100
            });
            
            return {
                success: true,
                message: 'Referral bonus added'
            };
        }
        
        return {
            success: false,
            message: 'Invalid referral code'
        };
        
    } catch (error) {
        console.error('Error processing referral bonus:', error);
        return {
            success: false,
            message: 'Error processing referral',
            error: error.code
        };
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generate referral code
 * @param {string} name - User's name
 * @param {string} number - User's mobile number
 * @returns {string} - Generated referral code
 */
function generateReferralCode(name, number) {
    const namePrefix = name.substring(0, 3).toUpperCase();
    const numberSuffix = number.substring(number.length - 4);
    const random = Math.random().toString(36).substr(2, 3).toUpperCase();
    return namePrefix + numberSuffix + random;
}

/**
 * Convert mobile number to email format
 * @param {string} number - Mobile number
 * @returns {string} - Email format
 */
export function numberToEmail(number) {
    return `${number}@novarice.com`;
}

/**
 * Convert email to mobile number
 * @param {string} email - Email address
 * @returns {string} - Mobile number
 */
export function emailToNumber(email) {
    return email.replace('@novarice.com', '');
}

// ============================================
// ANALYTICS FUNCTIONS
// ============================================

/**
 * Log custom analytics event
 * @param {string} eventName - Event name
 * @param {Object} eventParams - Event parameters
 */
export function logAnalyticsEvent(eventName, eventParams = {}) {
    logEvent(analytics, eventName, eventParams);
}

/**
 * Track page view
 * @param {string} pageName - Page name
 */
export function trackPageView(pageName) {
    logEvent(analytics, 'page_view', {
        page_title: pageName,
        page_location: window.location.href,
        page_path: window.location.pathname
    });
}

/**
 * Save purchased package to Firestore
 * @param {string} uid - User ID
 * @param {Object} packageData - Package purchase data
 * @returns {Promise<Object>} - Success status
 */
export async function savePurchasedPackage(uid, packageData) {
    try {
        const userRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            const purchasedPackages = userData.purchasedPackages || [];
            
            purchasedPackages.push({
                ...packageData,
                purchaseDate: serverTimestamp()
            });
            
            await updateDoc(userRef, {
                purchasedPackages: purchasedPackages
            });
            
            // Log analytics event
            logEvent(analytics, 'package_purchase', {
                user_id: uid,
                package_ads: packageData.ads,
                package_price: packageData.price,
                daily_income: packageData.dailyIncome
            });
            
            return {
                success: true,
                message: 'Package saved'
            };
        }
        
        return {
            success: false,
            message: 'User not found'
        };
        
    } catch (error) {
        console.error('Error saving package:', error);
        return {
            success: false,
            message: 'Error saving package',
            error: error.code
        };
    }
}

/**
 * Get user's purchased packages from Firestore
 * @param {string} uid - User ID
 * @returns {Promise<Object>} - Packages data
 */
export async function getUserPackages(uid) {
    try {
        const userDoc = await getDoc(doc(db, 'users', uid));
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            return {
                success: true,
                packages: userData.purchasedPackages || []
            };
        } else {
            return {
                success: false,
                message: 'User not found',
                packages: []
            };
        }
        
    } catch (error) {
        console.error('Error getting packages:', error);
        return {
            success: false,
            message: 'Error loading packages',
            packages: [],
            error: error.code
        };
    }
}

// Log initialization
console.log('🔥 Firebase helpers loaded successfully!');

// ============================================
// ADMIN PANEL FUNCTIONS
// ============================================

/**
 * Get all users from Firestore (Admin only)
 * @returns {Promise<Object>} - All users data
 */
export async function getAllUsers() {
    try {
        const usersRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersRef);
        
        const users = [];
        querySnapshot.forEach((doc) => {
            users.push({
                uid: doc.id,
                ...doc.data()
            });
        });
        
        // Log analytics event
        logEvent(analytics, 'admin_view_all_users', {
            total_users: users.length
        });
        
        return {
            success: true,
            users: users,
            count: users.length
        };
        
    } catch (error) {
        console.error('Error getting all users:', error);
        return {
            success: false,
            message: 'Error loading users',
            users: [],
            error: error.code
        };
    }
}

/**
 * Get user statistics (Admin only)
 * @returns {Promise<Object>} - User statistics
 */
export async function getUserStatistics() {
    try {
        const usersRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersRef);
        
        let totalBalance = 0;
        let totalDeposits = 0;
        let totalWithdrawals = 0;
        let totalIncome = 0;
        let activeUsers = 0;
        let blockedUsers = 0;
        
        querySnapshot.forEach((doc) => {
            const userData = doc.data();
            totalBalance += userData.balance || 0;
            totalIncome += userData.totalIncome || 0;
            
            if (userData.deposits && Array.isArray(userData.deposits)) {
                totalDeposits += userData.deposits
                    .filter(d => d.status === 'approved')
                    .reduce((sum, d) => sum + (d.amount || 0), 0);
            }
            
            if (userData.withdrawals && Array.isArray(userData.withdrawals)) {
                totalWithdrawals += userData.withdrawals
                    .filter(w => w.status === 'approved')
                    .reduce((sum, w) => sum + (w.amount || 0), 0);
            }
            
            if (userData.status === 'active') activeUsers++;
            if (userData.status === 'blocked') blockedUsers++;
        });
        
        return {
            success: true,
            statistics: {
                totalUsers: querySnapshot.size,
                activeUsers: activeUsers,
                blockedUsers: blockedUsers,
                totalBalance: totalBalance,
                totalDeposits: totalDeposits,
                totalWithdrawals: totalWithdrawals,
                totalIncome: totalIncome
            }
        };
        
    } catch (error) {
        console.error('Error getting statistics:', error);
        return {
            success: false,
            message: 'Error loading statistics',
            error: error.code
        };
    }
}

/**
 * Get pending deposit requests (Admin only)
 * @returns {Promise<Object>} - Pending deposits
 */
export async function getPendingDeposits() {
    try {
        const usersRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersRef);
        
        const pendingDeposits = [];
        
        querySnapshot.forEach((doc) => {
            const userData = doc.data();
            if (userData.deposits && Array.isArray(userData.deposits)) {
                userData.deposits
                    .filter(d => d.status === 'pending')
                    .forEach(deposit => {
                        pendingDeposits.push({
                            ...deposit,
                            userId: doc.id,
                            userName: userData.name || userData.username,
                            userEmail: userData.email
                        });
                    });
            }
        });
        
        // Sort by date (most recent first)
        pendingDeposits.sort((a, b) => {
            const dateA = a.createdAt?.toDate?.() || new Date(a.date);
            const dateB = b.createdAt?.toDate?.() || new Date(b.date);
            return dateB - dateA;
        });
        
        return {
            success: true,
            deposits: pendingDeposits,
            count: pendingDeposits.length
        };
        
    } catch (error) {
        console.error('Error getting pending deposits:', error);
        return {
            success: false,
            message: 'Error loading pending deposits',
            deposits: [],
            error: error.code
        };
    }
}

/**
 * Approve deposit request (Admin only)
 * @param {string} userId - User ID
 * @param {string} depositId - Deposit request ID
 * @returns {Promise<Object>} - Success status
 */
export async function approveDepositAdmin(userId, depositId) {
    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
            return {
                success: false,
                message: 'User not found'
            };
        }
        
        const userData = userDoc.data();
        const deposits = userData.deposits || [];
        
        // Find the deposit
        const depositIndex = deposits.findIndex(d => d.id === depositId);
        
        if (depositIndex === -1) {
            return {
                success: false,
                message: 'Deposit not found'
            };
        }
        
        const deposit = deposits[depositIndex];
        
        if (deposit.status !== 'pending') {
            return {
                success: false,
                message: 'Deposit already processed'
            };
        }
        
        // Update deposit status
        deposits[depositIndex].status = 'approved';
        deposits[depositIndex].approvedAt = serverTimestamp();
        
        // Update user balance and deposits
        await updateDoc(userRef, {
            balance: increment(deposit.amount),
            deposits: deposits
        });
        
        // Log analytics event
        logEvent(analytics, 'admin_approve_deposit', {
            user_id: userId,
            deposit_id: depositId,
            amount: deposit.amount
        });
        
        return {
            success: true,
            message: 'Deposit approved',
            amount: deposit.amount,
            newBalance: (userData.balance || 0) + deposit.amount
        };
        
    } catch (error) {
        console.error('Error approving deposit:', error);
        return {
            success: false,
            message: 'Error approving deposit',
            error: error.code
        };
    }
}

/**
 * Reject deposit request (Admin only)
 * @param {string} userId - User ID
 * @param {string} depositId - Deposit request ID
 * @param {string} reason - Rejection reason
 * @returns {Promise<Object>} - Success status
 */
export async function rejectDepositAdmin(userId, depositId, reason = '') {
    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
            return {
                success: false,
                message: 'User not found'
            };
        }
        
        const userData = userDoc.data();
        const deposits = userData.deposits || [];
        
        // Find the deposit
        const depositIndex = deposits.findIndex(d => d.id === depositId);
        
        if (depositIndex === -1) {
            return {
                success: false,
                message: 'Deposit not found'
            };
        }
        
        const deposit = deposits[depositIndex];
        
        if (deposit.status !== 'pending') {
            return {
                success: false,
                message: 'Deposit already processed'
            };
        }
        
        // Update deposit status
        deposits[depositIndex].status = 'rejected';
        deposits[depositIndex].rejectedAt = serverTimestamp();
        deposits[depositIndex].rejectionReason = reason;
        
        // Update deposits
        await updateDoc(userRef, {
            deposits: deposits
        });
        
        // Log analytics event
        logEvent(analytics, 'admin_reject_deposit', {
            user_id: userId,
            deposit_id: depositId,
            amount: deposit.amount,
            reason: reason
        });
        
        return {
            success: true,
            message: 'Deposit rejected'
        };
        
    } catch (error) {
        console.error('Error rejecting deposit:', error);
        return {
            success: false,
            message: 'Error rejecting deposit',
            error: error.code
        };
    }
}

/**
 * Listen to real-time user updates (Admin only)
 * @param {Function} callback - Callback function to handle updates
 * @returns {Function} - Unsubscribe function
 */
export function listenToAllUsers(callback) {
    try {
        const usersRef = collection(db, 'users');
        
        const unsubscribe = onSnapshot(usersRef, (snapshot) => {
            const users = [];
            snapshot.forEach((doc) => {
                users.push({
                    uid: doc.id,
                    ...doc.data()
                });
            });
            
            callback({
                success: true,
                users: users,
                count: users.length
            });
        }, (error) => {
            console.error('Error listening to users:', error);
            callback({
                success: false,
                message: 'Error listening to users',
                error: error.code
            });
        });
        
        return unsubscribe;
        
    } catch (error) {
        console.error('Error setting up listener:', error);
        return () => {};
    }
}

/**
 * Listen to real-time pending deposits (Admin only)
 * @param {Function} callback - Callback function to handle updates
 * @returns {Function} - Unsubscribe function
 */
export function listenToPendingDeposits(callback) {
    try {
        const usersRef = collection(db, 'users');
        
        const unsubscribe = onSnapshot(usersRef, async (snapshot) => {
            const pendingDeposits = [];
            
            snapshot.forEach((doc) => {
                const userData = doc.data();
                if (userData.deposits && Array.isArray(userData.deposits)) {
                    userData.deposits
                        .filter(d => d.status === 'pending')
                        .forEach(deposit => {
                            pendingDeposits.push({
                                ...deposit,
                                userId: doc.id,
                                userName: userData.name || userData.username,
                                userEmail: userData.email
                            });
                        });
                }
            });
            
            // Sort by date
            pendingDeposits.sort((a, b) => {
                const dateA = a.createdAt?.toDate?.() || new Date(a.date);
                const dateB = b.createdAt?.toDate?.() || new Date(b.date);
                return dateB - dateA;
            });
            
            callback({
                success: true,
                deposits: pendingDeposits,
                count: pendingDeposits.length
            });
        }, (error) => {
            console.error('Error listening to deposits:', error);
            callback({
                success: false,
                message: 'Error listening to deposits',
                error: error.code
            });
        });
        
        return unsubscribe;
        
    } catch (error) {
        console.error('Error setting up listener:', error);
        return () => {};
    }
}

console.log('🔐 Admin panel functions loaded successfully!');

/**
 * Create deposit request in Firebase (called from Main Site)
 * @param {string} userId - User ID
 * @param {Object} depositData - Deposit request data
 * @returns {Promise<Object>} - Success status
 */
export async function createDepositRequestFirebase(userId, depositData) {
    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
            return {
                success: false,
                message: 'User not found'
            };
        }
        
        const userData = userDoc.data();
        const deposits = userData.deposits || [];
        
        // Add new deposit request
        const newDeposit = {
            ...depositData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        };
        
        deposits.push(newDeposit);
        
        // Update user document
        await updateDoc(userRef, {
            deposits: deposits,
            updatedAt: serverTimestamp()
        });
        
        // Log analytics event
        logEvent(analytics, 'deposit_request_created', {
            user_id: userId,
            amount: depositData.amount,
            method: depositData.method
        });
        
        return {
            success: true,
            message: 'Deposit request created',
            deposit: newDeposit
        };
        
    } catch (error) {
        console.error('Error creating deposit request:', error);
        return {
            success: false,
            message: 'Error creating deposit request',
            error: error.code
        };
    }
}

/**
 * Save package purchase to Firebase (called from Main Site)
 * @param {string} userId - User ID
 * @param {Object} packageData - Package purchase data
 * @param {number} newBalance - New balance after purchase
 * @returns {Promise<Object>} - Success status
 */
export async function savePackagePurchaseFirebase(userId, packageData, newBalance) {
    try {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
            return {
                success: false,
                message: 'User not found'
            };
        }
        
        const userData = userDoc.data();
        const packages = userData.purchasedPackages || [];
        
        // Add new package
        const newPackage = {
            ...packageData,
            purchaseDate: serverTimestamp()
        };
        
        packages.push(newPackage);
        
        // Update user document
        await updateDoc(userRef, {
            purchasedPackages: packages,
            balance: newBalance,
            updatedAt: serverTimestamp()
        });
        
        // Log analytics event
        logEvent(analytics, 'package_purchase', {
            user_id: userId,
            package_ads: packageData.ads,
            package_price: packageData.price
        });
        
        return {
            success: true,
            message: 'Package purchase saved'
        };
        
    } catch (error) {
        console.error('Error saving package purchase:', error);
        return {
            success: false,
            message: 'Error saving package purchase',
            error: error.code
        };
    }
}

/**
 * Update user balance in Firebase (called from Main Site)
 * @param {string} userId - User ID
 * @param {number} newBalance - New balance
 * @returns {Promise<Object>} - Success status
 */
export async function updateUserBalanceFirebase(userId, newBalance) {
    try {
        const userRef = doc(db, 'users', userId);
        
        await updateDoc(userRef, {
            balance: newBalance,
            updatedAt: serverTimestamp()
        });
        
        return {
            success: true,
            message: 'Balance updated'
        };
        
    } catch (error) {
        console.error('Error updating balance:', error);
        return {
            success: false,
            message: 'Error updating balance',
            error: error.code
        };
    }
}

/**
 * Sync all user data to Firebase (called periodically from Main Site)
 * @param {string} userId - User ID
 * @param {Object} userData - Complete user data
 * @returns {Promise<Object>} - Success status
 */
export async function syncUserDataToFirebase(userId, userData) {
    try {
        const userRef = doc(db, 'users', userId);
        
        await updateDoc(userRef, {
            ...userData,
            updatedAt: serverTimestamp()
        });
        
        return {
            success: true,
            message: 'User data synced'
        };
        
    } catch (error) {
        console.error('Error syncing user data:', error);
        return {
            success: false,
            message: 'Error syncing user data',
            error: error.code
        };
    }
}

console.log('🔄 Firebase sync functions loaded successfully!');

// ============================================
// DEPOSIT REQUESTS COLLECTION (SEPARATE)
// ============================================

/**
 * Create deposit request in separate depositRequests collection
 * @param {Object} depositData - Deposit request data
 * @returns {Promise<Object>} - Success status with document ID
 */
export async function createDepositRequestCollection(depositData) {
    try {
        // Add to depositRequests collection (not inside users)
        const docRef = await addDoc(collection(db, 'depositRequests'), {
            userId: depositData.userId,
            userName: depositData.userName,
            amount: depositData.amount,
            method: depositData.method,
            userNumber: depositData.userNumber,
            transactionId: depositData.transactionId || '',
            status: 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            date: new Date().toISOString()
        });
        
        // Log analytics event
        logEvent(analytics, 'deposit_request_created', {
            user_id: depositData.userId,
            amount: depositData.amount,
            method: depositData.method
        });
        
        console.log('✅ Deposit saved to depositRequests collection:', docRef.id);
        
        return {
            success: true,
            message: 'Deposit request created',
            docId: docRef.id
        };
        
    } catch (error) {
        console.error('❌ Error creating deposit request:', error);
        return {
            success: false,
            message: 'Error creating deposit request',
            error: error.code
        };
    }
}

/**
 * Get all deposit requests from depositRequests collection (Admin)
 * @returns {Promise<Object>} - All deposit requests
 */
export async function getAllDepositRequests() {
    try {
        const querySnapshot = await getDocs(collection(db, 'depositRequests'));
        
        const requests = [];
        querySnapshot.forEach((doc) => {
            requests.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        // Sort by date (most recent first)
        requests.sort((a, b) => {
            const dateA = a.createdAt?.toDate?.() || new Date(a.date);
            const dateB = b.createdAt?.toDate?.() || new Date(b.date);
            return dateB - dateA;
        });
        
        return {
            success: true,
            requests: requests,
            count: requests.length
        };
        
    } catch (error) {
        console.error('Error getting deposit requests:', error);
        return {
            success: false,
            message: 'Error loading deposit requests',
            requests: [],
            error: error.code
        };
    }
}

/**
 * Get pending deposit requests from depositRequests collection (Admin)
 * @returns {Promise<Object>} - Pending deposit requests
 */
export async function getPendingDepositRequestsCollection() {
    try {
        const q = query(
            collection(db, 'depositRequests'),
            where('status', '==', 'pending')
        );
        
        const querySnapshot = await getDocs(q);
        
        const requests = [];
        querySnapshot.forEach((doc) => {
            requests.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        // Sort by date (most recent first)
        requests.sort((a, b) => {
            const dateA = a.createdAt?.toDate?.() || new Date(a.date);
            const dateB = b.createdAt?.toDate?.() || new Date(b.date);
            return dateB - dateA;
        });
        
        return {
            success: true,
            requests: requests,
            count: requests.length
        };
        
    } catch (error) {
        console.error('Error getting pending deposits:', error);
        return {
            success: false,
            message: 'Error loading pending deposits',
            requests: [],
            error: error.code
        };
    }
}

/**
 * Approve deposit request from depositRequests collection (Admin)
 * @param {string} requestId - Document ID in depositRequests collection
 * @returns {Promise<Object>} - Success status
 */
export async function approveDepositRequestCollection(requestId) {
    try {
        // Get the deposit request
        const requestRef = doc(db, 'depositRequests', requestId);
        const requestDoc = await getDoc(requestRef);
        
        if (!requestDoc.exists()) {
            return {
                success: false,
                message: 'Deposit request not found'
            };
        }
        
        const requestData = requestDoc.data();
        
        if (requestData.status !== 'pending') {
            return {
                success: false,
                message: 'Request already processed'
            };
        }
        
        // Update request status
        await updateDoc(requestRef, {
            status: 'approved',
            approvedAt: serverTimestamp(),
            updatedAt: serverTimestamp()
        });
        
        // Update user balance
        const userRef = doc(db, 'users', requestData.userId);
        await updateDoc(userRef, {
            balance: increment(requestData.amount),
            updatedAt: serverTimestamp()
        });
        
        // Log analytics event
        logEvent(analytics, 'deposit_approved', {
            request_id: requestId,
            user_id: requestData.userId,
            amount: requestData.amount
        });
        
        console.log('✅ Deposit approved:', requestId);
        
        return {
            success: true,
            message: 'Deposit approved',
            amount: requestData.amount
        };
        
    } catch (error) {
        console.error('❌ Error approving deposit:', error);
        return {
            success: false,
            message: 'Error approving deposit',
            error: error.code
        };
    }
}

/**
 * Reject deposit request from depositRequests collection (Admin)
 * @param {string} requestId - Document ID in depositRequests collection
 * @param {string} reason - Rejection reason
 * @returns {Promise<Object>} - Success status
 */
export async function rejectDepositRequestCollection(requestId, reason = '') {
    try {
        // Get the deposit request
        const requestRef = doc(db, 'depositRequests', requestId);
        const requestDoc = await getDoc(requestRef);
        
        if (!requestDoc.exists()) {
            return {
                success: false,
                message: 'Deposit request not found'
            };
        }
        
        const requestData = requestDoc.data();
        
        if (requestData.status !== 'pending') {
            return {
                success: false,
                message: 'Request already processed'
            };
        }
        
        // Update request status
        await updateDoc(requestRef, {
            status: 'rejected',
            rejectedAt: serverTimestamp(),
            rejectionReason: reason,
            updatedAt: serverTimestamp()
        });
        
        // Log analytics event
        logEvent(analytics, 'deposit_rejected', {
            request_id: requestId,
            user_id: requestData.userId,
            amount: requestData.amount,
            reason: reason
        });
        
        console.log('✅ Deposit rejected:', requestId);
        
        return {
            success: true,
            message: 'Deposit rejected'
        };
        
    } catch (error) {
        console.error('❌ Error rejecting deposit:', error);
        return {
            success: false,
            message: 'Error rejecting deposit',
            error: error.code
        };
    }
}

/**
 * Listen to deposit requests in real-time (Admin)
 * @param {Function} callback - Callback function to handle updates
 * @returns {Function} - Unsubscribe function
 */
export function listenToDepositRequests(callback) {
    try {
        const q = query(
            collection(db, 'depositRequests'),
            where('status', '==', 'pending')
        );
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const requests = [];
            snapshot.forEach((doc) => {
                requests.push({
                    id: doc.id,
                    ...doc.data()
                });
            });
            
            // Sort by date
            requests.sort((a, b) => {
                const dateA = a.createdAt?.toDate?.() || new Date(a.date);
                const dateB = b.createdAt?.toDate?.() || new Date(b.date);
                return dateB - dateA;
            });
            
            console.log('🔄 Real-time update: Pending deposits:', requests.length);
            
            callback({
                success: true,
                requests: requests,
                count: requests.length
            });
        }, (error) => {
            console.error('Error listening to deposits:', error);
            callback({
                success: false,
                message: 'Error listening to deposits',
                error: error.code
            });
        });
        
        return unsubscribe;
        
    } catch (error) {
        console.error('Error setting up listener:', error);
        return () => {};
    }
}

console.log('💰 Deposit requests collection functions loaded!');
