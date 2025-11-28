// Firebase Configuration and Initialization for NOVARICE
// Import Firebase modules from CDN (using modular SDK v9+)

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence, browserLocalPersistence } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore, collection, doc, setDoc, getDoc, updateDoc, query, where, getDocs, serverTimestamp, increment } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { getAnalytics, logEvent } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js';

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyC7i8c-ynjoOtslA13kXBFsp2Mew_QezLQ",
    authDomain: "novarice-897b6.firebaseapp.com",
    projectId: "novarice-897b6",
    storageBucket: "novarice-897b6.firebasestorage.app",
    messagingSenderId: "843739324784",
    appId: "1:843739324784:web:afbfc7bc4d52d59115afb5",
    measurementId: "G-13R4B70Z28"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);

// Set persistence to LOCAL (user stays logged in)
setPersistence(auth, browserLocalPersistence)
    .then(() => {
        console.log('Firebase persistence set to LOCAL');
    })
    .catch((error) => {
        console.error('Error setting persistence:', error);
    });

// Export Firebase services for use in other files
export { 
    app, 
    auth, 
    db, 
    analytics,
    // Auth functions
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    // Firestore functions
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
    // Analytics functions
    logEvent
};

// Log successful initialization
console.log('🔥 Firebase initialized successfully!');
console.log('✓ Authentication ready');
console.log('✓ Firestore ready');
console.log('✓ Analytics ready');

// Track page views
logEvent(analytics, 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: window.location.pathname
});
