import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isDemoMode: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (params: {
    email: string;
    password: string;
    displayName: string;
    phone: string;
    accountType: 'Client' | 'Student';
  }) => Promise<void>;
  signInWithGoogle: (accountType?: 'Client' | 'Student') => Promise<void>;
  demoSignIn: (params: {
    role: 'user' | 'admin';
    accountType: 'Client' | 'Student';
    displayName: string;
    email: string;
    phone?: string;
  }) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_USER_KEY = '4ropex_demo_user';

function getConfiguredAdminEmails(): string[] {
  const raw = import.meta.env.VITE_ADMIN_EMAILS || '4ropexenterprise@gmail.com';
  return raw
    .split(',')
    .map((s: string) => s.trim().toLowerCase())
    .filter(Boolean);
}

async function resolveFirebaseProfile(
  fbUser: User,
  defaultAccountType: 'Client' | 'Student' = 'Client'
): Promise<UserProfile> {
  if (!db) {
    return {
      uid: fbUser.uid,
      email: fbUser.email || '',
      displayName: fbUser.displayName || 'User',
      accountType: defaultAccountType,
      role: 'user',
      createdAt: new Date().toISOString(),
    };
  }

  const userRef = doc(db, 'users', fbUser.uid);
  const userSnap = await getDoc(userRef);

  let isAdminDoc = false;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
    isAdminDoc = adminSnap.exists();
  } catch {
    isAdminDoc = false;
  }

  const emailLower = (fbUser.email || '').toLowerCase();
  const isAdminEmail = getConfiguredAdminEmails().includes(emailLower);
  const resolvedRole: 'user' | 'admin' = isAdminDoc || isAdminEmail ? 'admin' : 'user';

  if (userSnap.exists()) {
    const data = userSnap.data();
    return {
      uid: fbUser.uid,
      email: data.email || fbUser.email || '',
      displayName: data.displayName || fbUser.displayName || 'User',
      phone: data.phone || '',
      accountType: data.accountType === 'Student' ? 'Student' : 'Client',
      role: resolvedRole,
      createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
    };
  }

  const newProfile: UserProfile = {
    uid: fbUser.uid,
    email: fbUser.email || '',
    displayName: fbUser.displayName || 'Client',
    phone: '',
    accountType: defaultAccountType,
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  await setDoc(userRef, {
    uid: fbUser.uid,
    email: newProfile.email,
    displayName: newProfile.displayName,
    phone: '',
    accountType: newProfile.accountType,
    role: 'user',
    createdAt: serverTimestamp(),
  });

  return { ...newProfile, role: resolvedRole };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      const saved = localStorage.getItem(DEMO_USER_KEY);
      if (saved) {
        try {
          setUser(JSON.parse(saved) as UserProfile);
        } catch {
          localStorage.removeItem(DEMO_USER_KEY);
        }
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const profile = await resolveFirebaseProfile(fbUser);
        setUser(profile);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      const isAdminEmail = getConfiguredAdminEmails().includes(email.trim().toLowerCase());
      const demoUser: UserProfile = {
        uid: isAdminEmail ? 'demo-admin-01' : `demo-user-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        email: email.trim(),
        displayName: isAdminEmail ? '4ropex Admin' : email.split('@')[0],
        accountType: 'Client',
        role: isAdminEmail ? 'admin' : 'user',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      return;
    }
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const signUpWithEmail = async ({
    email,
    password,
    displayName,
    phone,
    accountType,
  }: {
    email: string;
    password: string;
    displayName: string;
    phone: string;
    accountType: 'Client' | 'Student';
  }) => {
    if (!isFirebaseConfigured || !auth || !db) {
      const demoUser: UserProfile = {
        uid: `demo-user-${Date.now()}`,
        email: email.trim(),
        displayName: displayName.trim(),
        phone: phone.trim(),
        accountType,
        role: 'user',
        createdAt: new Date().toISOString(),
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
      setUser(demoUser);
      return;
    }

    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: displayName.trim() });
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      email: email.trim(),
      displayName: displayName.trim(),
      phone: phone.trim(),
      accountType,
      role: 'user',
      createdAt: serverTimestamp(),
    });
    const profile = await resolveFirebaseProfile(cred.user, accountType);
    setUser(profile);
  };

  const signInWithGoogle = async (accountType: 'Client' | 'Student' = 'Client') => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error('Google Sign-In requires Firebase configuration in .env.local.');
    }
    const cred = await signInWithPopup(auth, googleProvider);
    const profile = await resolveFirebaseProfile(cred.user, accountType);
    setUser(profile);
  };

  const demoSignIn = ({
    role,
    accountType,
    displayName,
    email,
    phone,
  }: {
    role: 'user' | 'admin';
    accountType: 'Client' | 'Student';
    displayName: string;
    email: string;
    phone?: string;
  }) => {
    const demoUser: UserProfile = {
      uid: role === 'admin' ? 'demo-admin-01' : `demo-${accountType.toLowerCase()}-01`,
      email,
      displayName,
      phone: phone || '',
      accountType,
      role,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const logout = async () => {
    if (!isFirebaseConfigured || !auth) {
      localStorage.removeItem(DEMO_USER_KEY);
      setUser(null);
      return;
    }
    await firebaseSignOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        isDemoMode: !isFirebaseConfigured,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        demoSignIn,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
