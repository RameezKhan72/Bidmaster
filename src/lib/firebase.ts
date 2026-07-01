import { initializeApp, getApp, getApps } from 'firebase/app';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  browserLocalPersistence, 
  setPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  browserPopupRedirectResolver,
  getRedirectResult,
  signInWithCredential
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Import the Firebase configuration
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Use getAuth for standard environment compatibility
export const auth = getAuth(app);
// Proactively set persistence
setPersistence(auth, browserLocalPersistence).catch(err => console.warn("Persistence error:", err));

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

// Add custom parameters to help with mobile redirects
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export const signInWithGoogle = async () => {
  try {
    // Check if we are running on a native platform (Android/iOS)
    if (Capacitor.isNativePlatform()) {
      // Use Native Google Sign-In (No WebView!)
      const result = await FirebaseAuthentication.signInWithGoogle();
      
      if (result.credential) {
        const credential = GoogleAuthProvider.credential(result.credential.idToken);
        return await signInWithCredential(auth, credential);
      }
      throw new Error("Native Google Sign-In failed: No credentials returned");
    } else {
      // For web, use popup with specific error handling for AI Studio environment
      try {
        return await signInWithPopup(auth, googleProvider);
      } catch (popupError: any) {
        if (popupError.code === 'auth/unauthorized-domain') {
          const currentDomain = window.location.hostname;
          throw new Error(`Unauthorized Domain: Please add "${currentDomain}" to Authorized Domains in your Firebase Console (Authentication > Settings).`);
        }
        if (popupError.code === 'auth/popup-blocked') {
          throw new Error("Login popup was blocked. Please allow popups for this site.");
        }
        if (popupError.code === 'auth/operation-not-allowed') {
          throw new Error("Google Sign-In is disabled in Firebase. Enable it in Authentication > Sign-in method.");
        }
        throw popupError;
      }
    }
  } catch (error) {
    console.error("Auth error:", error);
    throw error;
  }
};

export { getRedirectResult };

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
}
testConnection();
