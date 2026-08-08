/**
 * FORGE - Firebase Config Credentials
 * 
 * Replace placeholders with actual Firebase project parameters to connect.
 * Admin Authentication & dynamic content are active once credentials are set up.
 */

window.firebaseConfig = {
  apiKey: "PLACEHOLDER_API_KEY",
  authDomain: "forge-wellness.firebaseapp.com",
  projectId: "forge-wellness",
  storageBucket: "forge-wellness.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:00000000000000000000"
};

// Check if credentials are placeholders
window.isFirebasePlaceholder = function() {
  return !window.firebaseConfig.apiKey || 
         window.firebaseConfig.apiKey.includes("PLACEHOLDER") ||
         window.firebaseConfig.apiKey === "";
};
