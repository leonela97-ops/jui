'use client';

import {
  Auth,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  User,
} from 'firebase/auth';
import { Firestore, doc, setDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { FirebaseError } from 'firebase/app';

// --- Sign In with Social Providers ---

const googleProvider = new GoogleAuthProvider();
const facebookProvider = new FacebookAuthProvider();

async function socialSignIn(auth: Auth, provider: GoogleAuthProvider | FacebookAuthProvider) {
    await signInWithRedirect(auth, provider);
}

export const signInWithGoogle = (auth: Auth) => socialSignIn(auth, googleProvider);
export const signInWithFacebook = (auth: Auth) => socialSignIn(auth, facebookProvider);


// --- Handle Redirect Result ---

export const handleRedirectResult = async (auth: Auth) => {
    try {
        const result = await getRedirectResult(auth);
        if (result) {
            // User successfully signed in.
            return { user: result.user, error: null };
        }
        // No user signed in via redirect.
        return { user: null, error: null };
    } catch (error) {
        // Handle Errors here.
        console.error("Redirect result error:", error);
        return { user: null, error: error as FirebaseError };
    }
}


// --- Create or Update User Profile in Firestore ---

export async function createUserProfile(firestore: Firestore, user: User, role: 'client' | 'provider') {
  try {
    const userDocRef = doc(firestore, 'users', user.uid);

    const userProfileData: any = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      role: role,
      createdAt: serverTimestamp(),
    };
    
    if (role === 'provider') {
      // Providers start as active.
      userProfileData.status = 'active'; 
    }

    // Use setDoc with merge: true to create or update.
    await setDoc(userDocRef, userProfileData, { merge: true });

    return { success: true, error: null };
  } catch (error) {
    console.error("Error creating/updating user profile:", error);
    return { success: false, error: error as Error };
  }
}


// --- Sign Out ---

export async function signOut(auth: Auth) {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error("Sign out error:", error);
    // It's usually safe to ignore sign-out errors and proceed as if successful
  }
}
