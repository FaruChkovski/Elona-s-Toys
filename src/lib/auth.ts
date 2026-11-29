import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  type User,
  type Auth,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from '@/lib/firebase'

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

export async function signUpWithEmail(email: string, password: string) {
  return createUserWithEmailAndPassword(requireFirebase(), email, password)
}

export async function logout() {
  return signOut(requireFirebase())
}

export function currentUser(): User | null {
  return requireFirebase().currentUser
}

export function onAuthStateChanged(cb: (user: User | null) => void) {
  return requireFirebase().onAuthStateChanged(cb)
}
