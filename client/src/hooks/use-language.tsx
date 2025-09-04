import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "en" | "pt" | "es";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Simple translation function (in a real app, you'd use i18next or similar)
const translations: Record<Language, Record<string, string>> = {
  en: {
    welcome: "Welcome",
    dashboard: "Dashboard",
    // Add more translations as needed
  },
  pt: {
    welcome: "Bem-vindo",
    dashboard: "Painel",
    // Add more translations as needed
  },
  es: {
    welcome: "Bienvenido",
    dashboard: "Panel",
    // Add more translations as needed
  }
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const savedLanguage = localStorage.getItem("screenTrade:language") as Language;
    if (savedLanguage && ["en", "pt", "es"].includes(savedLanguage)) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("screenTrade:language", lang);
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
