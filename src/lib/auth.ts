import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  GoogleAuthProvider,
  type User,
  type Auth,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '@/lib/firebase'

/** Maps Firebase error codes to messages humans can act on. */
const FIREBASE_ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-api-key': 'Sign-in is not set up correctly yet. Please contact the store owner.',
  'auth/api-key-not-valid': 'Sign-in is not set up correctly yet. Please contact the store owner.',
  'auth/configuration-not-found':
    'Email sign-in is not enabled for this site yet. Please contact the store owner.',
  'auth/unauthorized-domain': 'This website is not authorized for sign-in yet.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/user-not-found': 'No account found for that email.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/email-already-in-use': 'An account already exists for that email.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/too-many-requests': 'Too many attempts. Try again in a few minutes.',
  'auth/popup-blocked': 'Your browser blocked the Google pop-up. Allow pop-ups and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/cancelled-popup-request': 'Google sign-in was cancelled.',
}

const provider = new GoogleAuthProvider()

function requireFirebase(): Auth {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(
      'Firebase is not configured. Set NEXT_PUBLIC_FIREBASE_* env vars in .env.local.',
    )
  }
  return auth!
}

export async function signInWithGoogle() {
  return signInWithPopup(requireFirebase(), provider)
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(requireFirebase(), email, password)
}

export async function signUpWithEmail(
  email: string,
  password: string,
  name?: string,
) {
  const credential = await createUserWithEmailAndPassword(
    requireFirebase(),
    email,
    password,
  )
  if (name && credential.user) {
    await updateProfile(credential.user, { displayName: name })
  }
  return credential
}

export async function logout() {
  return signOut(requireFirebase())
}

export function currentUser(): User | null {
  return isFirebaseConfigured && auth ? auth.currentUser : null
}

/**
 * Returns a fresh Firebase ID token for the signed-in user, or null when there
 * is no user. Use this to build an `Authorization: Bearer <token>` header for
 * protected API routes.
 */
export async function getIdToken(forceRefresh = false): Promise<string | null> {
  const user = currentUser()
  if (!user) return null
  return user.getIdToken(forceRefresh)
}

/**
 * Subscribes to auth state changes. Calls the callback with `null` and returns
 * a no-op unsubscribe when Firebase is not configured, so callers never have
 * to guard against the missing-env case themselves.
 */
export function onAuthStateChanged(
  cb: (user: User | null) => void,
  errorCb?: (error: Error) => void,
) {
  if (!isFirebaseConfigured || !auth) {
    cb(null)
    return () => {}
  }
  return auth.onAuthStateChanged(cb, (error) => {
    errorCb?.(error as Error)
  })
}

/** Converts a caught error into a user-safe message. */
export function authErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const code = (error as { code?: string }).code
    if (code && FIREBASE_ERROR_MESSAGES[code]) return FIREBASE_ERROR_MESSAGES[code]
    // Strip the "Firebase: " prefix and the raw code suffix when unmatched.
    const match = error.message.match(/^Firebase:\s*(.*?)\s*\(.*\)\.?$/)
    if (match && match[1]) return match[1]
  }
  return 'Something went wrong. Please try again.'
}