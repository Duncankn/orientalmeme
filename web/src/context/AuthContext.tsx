'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from 'axios';
import { useAccount, useSignMessage } from 'wagmi';

// API BASE URL
const API_URL = '/api'; // Using relative path for rewrites

interface User {
    id: string;
    email?: string;
    walletAddress?: string;
    googleId?: string;
    credits: number;
    isFreeTrialUsed: boolean;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    loginEmail: (email: string, pass: string) => Promise<void>;
    signupEmail: (email: string, pass: string) => Promise<void>;
    loginWallet: (address: string) => Promise<void>;
    loginGoogle: (token: string) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        // Load token from localStorage
        const savedToken = localStorage.getItem('token');
        if (savedToken) {
            setToken(savedToken);
            fetchUser(savedToken);
        } else {
            setLoading(false);
        }
    }, []);

    const fetchUser = async (authToken: string) => {
        try {
            const res = await axios.get(`${API_URL}/auth/me`, {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            setUser(res.data);
        } catch (err) {
            console.error('Failed to fetch user', err);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const loginEmail = async (email: string, pass: string) => {
        const res = await axios.post(`${API_URL}/auth/login`, { email, password: pass });
        handleAuthSuccess(res.data.token, res.data.user);
    };

    const signupEmail = async (email: string, pass: string) => {
        const res = await axios.post(`${API_URL}/auth/signup`, { email, password: pass });
        handleAuthSuccess(res.data.token, res.data.user);
    };

    const loginWallet = async (address: string) => {
        // Note: In a real app, sign a message first!
        // const sig = await signMessageAsync({ message: 'Login to Oriental Meme' });
        const res = await axios.post(`${API_URL}/auth/wallet-login`, { address });
        handleAuthSuccess(res.data.token, res.data.user);
    };

    const loginGoogle = async (googleToken: string) => {
        const res = await axios.post(`${API_URL}/auth/google`, { token: googleToken });
        handleAuthSuccess(res.data.token, res.data.user);
    };

    const handleAuthSuccess = (newToken: string, newUser: User) => {
        setToken(newToken);
        setUser(newUser);
        localStorage.setItem('token', newToken);
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
    };

    const refreshUser = async () => {
        if (token) await fetchUser(token);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, loginEmail, signupEmail, loginWallet, loginGoogle, logout, refreshUser }}>
            {children}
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
