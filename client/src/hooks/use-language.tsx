import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { translations, translate, type Language } from "@/lib/i18n";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("pt");

  useEffect(() => {
    const savedLanguage = localStorage.getItem("screenTrade:language") as Language;
    if (savedLanguage && ["en", "pt", "es"].includes(savedLanguage)) {
      setLanguage(savedLanguage);
    } else if (!savedLanguage) {
      // Se não há idioma salvo, definir português como padrão
      setLanguage("pt");
      localStorage.setItem("screenTrade:language", "pt");
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("screenTrade:language", lang);
  };

  const t = (key: string) => {
    return translate(key, language);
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
