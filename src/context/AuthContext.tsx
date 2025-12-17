import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    signInWithPopup,
    GoogleAuthProvider,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from 'firebase/auth';
import { auth } from '../lib/firebase';

export interface User {
    id: string;
    name: string;
    email: string;
    provider: 'email' | 'google';
    avatar?: string;
    credits: number;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    loginWithEmail: (email: string, password: string) => Promise<void>;
    registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
    error: string | null;
    clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!auth) {
            setLoading(false);
            return;
        }

        const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Subscribe to user document for credits
                const { doc, onSnapshot } = await import('firebase/firestore');
                const { db } = await import('../lib/firebase');

                if (db) {
                    const userRef = doc(db, 'users', firebaseUser.uid);
                    // Nested unsubscribe for user data
                    onSnapshot(userRef, (doc) => {
                        const userData = doc.data();
                        const currentCredits = userData?.credits || 0;

                        // Auto-credit hack for testing
                        if (firebaseUser.email === 'raphacorrea@gmail.com' && currentCredits < 1000) {
                            import('../services/bettingService').then(({ depositCredits }) => {
                                depositCredits(firebaseUser.uid, 1000 - currentCredits);
                            });
                        }

                        setUser({
                            id: firebaseUser.uid,
                            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
                            email: firebaseUser.email || '',
                            provider: firebaseUser.providerData[0]?.providerId === 'google.com' ? 'google' : 'email',
                            avatar: firebaseUser.photoURL || undefined,
                            credits: currentCredits
                        });
                        setLoading(false);
                    });

                    // Cleanup user subscription on auth change? 
                    // This is tricky inside this callback. ideally we split this.
                } else {
                    setUser({
                        id: firebaseUser.uid,
                        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Usuário',
                        email: firebaseUser.email || '',
                        provider: firebaseUser.providerData[0]?.providerId === 'google.com' ? 'google' : 'email',
                        avatar: firebaseUser.photoURL || undefined,
                        credits: 0
                    });
                    setLoading(false);
                }
            } else {
                setUser(null);
                setLoading(false);
            }
        });

        return () => unsubscribeAuth();
    }, []);

    const clearError = () => setError(null);

    const loginWithEmail = async (email: string, password: string) => {
        clearError();
        if (!auth) {
            setError("Firebase não configurado. Verifique o arquivo .env.local");
            return;
        }
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err: any) {
            console.error(err);
            setError(`Falha no login: ${err.message}`);
        }
    };

    // Re-implementing register to include name update properly
    const registerWithEmail = async (name: string, email: string, password: string) => {
        clearError();
        if (!auth) {
            setError("Firebase não configurado. Verifique o arquivo .env.local");
            return;
        }
        try {
            const { updateProfile } = await import('firebase/auth');
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(userCredential.user, {
                displayName: name
            });
            // Force update local state if needed, but onAuthStateChanged should trigger.
            // However, onAuthStateChanged might fire before updateProfile completes.
            // So we manually update the user state to reflect the name immediately for better UX.
            setUser({
                id: userCredential.user.uid,
                name: name,
                email: email,
                provider: 'email',
                credits: 0
            });
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/email-already-in-use') {
                setError("Este email já está em uso.");
            } else {
                setError(`Erro ao criar conta: ${err.message}`);
            }
        }
    }


    const loginWithGoogle = async () => {
        clearError();
        if (!auth) {
            setError("Firebase não configurado. Verifique o arquivo .env.local");
            return;
        }
        try {
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
        } catch (err: any) {
            console.error(err);
            setError(`Erro ao conectar com Google: ${err.message}`);
        }
    };

    const logout = async () => {
        if (!auth) return;
        try {
            await signOut(auth);
            setUser(null);
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            loginWithEmail,
            registerWithEmail,
            loginWithGoogle,
            logout,
            error,
            clearError
        }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
