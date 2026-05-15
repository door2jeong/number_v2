'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, User, signInWithRedirect, getRedirectResult, GoogleAuthProvider, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  maxNumberReached: number;
  highestScore: number;
  totalPlays: number;
  createdAt: any;
  updatedAt: any;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Handle redirect completion errors on return from Google login.
    getRedirectResult(auth).catch((error) => {
      console.error('Error completing Google redirect sign-in', error);
      const message = error?.code === 'auth/unauthorized-domain'
        ? '현재 도메인이 Firebase 인증 허용 도메인에 등록되지 않았습니다.'
        : '구글 로그인 완료 처리에 실패했습니다. 잠시 후 다시 시도해 주세요.';
      setAuthError(message);
    });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      try {
        setAuthError(null);
        if (user) {
          const userRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(userRef);
          
          if (docSnap.exists()) {
            setUserProfile(docSnap.data() as UserProfile);
          } else {
            const newProfile: UserProfile = {
              uid: user.uid,
              email: user.email ?? '',
              displayName: user.displayName || `User_${user.uid.slice(0, 5)}`,
              photoURL: user.photoURL ?? '',
              maxNumberReached: 0,
              highestScore: 0,
              totalPlays: 0,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            };
            await setDoc(userRef, newProfile);
            setUserProfile(newProfile);
          }
        } else {
          setUserProfile(null);
        }
      } catch (error) {
        console.error('Error loading user profile', error);
        setAuthError('로그인 후 사용자 프로필을 불러오지 못했습니다.');
        if (user) {
          setUserProfile({
            uid: user.uid,
            email: user.email ?? '',
            displayName: user.displayName || `User_${user.uid.slice(0, 5)}`,
            photoURL: user.photoURL ?? '',
            maxNumberReached: 0,
            highestScore: 0,
            totalPlays: 0,
            createdAt: null,
            updatedAt: null
          });
        } else {
          setUserProfile(null);
        }
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      setAuthError(null);
      await signInWithRedirect(auth, provider);
    } catch (error) {
      console.error('Error signing in with Google', error);
      const message = (error as { code?: string })?.code === 'auth/unauthorized-domain'
        ? '현재 도메인이 Firebase 인증 허용 도메인에 등록되지 않았습니다.'
        : '구글 로그인 시작에 실패했습니다. 다시 시도해 주세요.';
      setAuthError(message);
    }
  };

  const signOutUser = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, authError, signInWithGoogle, signOutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
