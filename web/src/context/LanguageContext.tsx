"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { dictionary, Locale } from '@/locales';

interface LanguageContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (path: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
    // Default to 'zh' (Traditional Chinese)
    const [locale, setLocaleState] = useState<Locale>('zh');

    useEffect(() => {
        // Optional: Persist to localStorage
        const saved = localStorage.getItem('ommu-lang') as Locale;
        if (saved && (saved === 'en' || saved === 'zh')) {
            setLocaleState(saved);
        }
    }, []);

    const setLocale = (newLocale: Locale) => {
        setLocaleState(newLocale);
        localStorage.setItem('ommu-lang', newLocale);
    };

    // Helper to get nested value string from dictionary
    // e.g. t('nav.presale') -> dictionary[locale].nav.presale
    const t = (path: string): string => {
        const keys = path.split('.');
        let current: any = dictionary[locale];

        for (const key of keys) {
            if (current[key] === undefined) {
                console.warn(`Translation missing for key: ${path} in ${locale}`);
                return path;
            }
            current = current[key];
        }
        return current;
    };

    return (
        <LanguageContext.Provider value={{ locale, setLocale, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
};
