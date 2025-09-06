import { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { metaPixel } from "@/services/metaPixel";

interface AuthModalProps {
  type: "login" | "signup";
  onClose: () => void;
  onSwitch: (type: "login" | "signup") => void;
}

export function AuthModal({ type, onClose, onSwitch }: AuthModalProps) {
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const { login, register } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (type === "login") {
        await login(formData.email, formData.password);
        // Rastrear lead de login
        metaPixel.trackLead('login_interest');
        toast({
          title: "Welcome back!",
          description: "You have been successfully logged in.",
        });
      } else {
        await register(formData.name, formData.email, formData.phone, formData.password);
        // Rastrear registro completo
        metaPixel.trackCompleteRegistration('email');
        metaPixel.trackLead('registration', 10); // Lead com valor de $10
        toast({
          title: "Account created!",
          description: "Welcome to NEXTGREEN. Let's start analyzing charts!",
        });
      }
      onClose();
      setLocation("/dashboard");
    } catch (error) {
      console.log("AuthModal error caught:", error);
      console.log("Error message:", error instanceof Error ? error.message : "Not an Error object");
      console.log("Error toString:", String(error));
      
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Algo deu errado",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="max-w-md w-full mx-4 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white z-10"
            data-testid="button-close-modal"
          >
            <X className="w-6 h-6" />
          </button>
          
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-6 text-center">
              {type === "login" ? t("auth.welcomeBack") : t("auth.getStarted")}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {type === "signup" && (
                <>
                  <div>
                    <Label htmlFor="name">{t("auth.name")}</Label>
                    <Input
                      id="name"
                      type="text"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      data-testid="input-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Telefone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(xx) xxxxx-xxxx"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      data-testid="input-phone"
                    />
                  </div>
                </>
              )}
              
              <div>
                <Label htmlFor="email">{t("auth.email")}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  data-testid="input-email"
                />
              </div>
              
              <div>
                <Label htmlFor="password">{t("auth.password")}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  data-testid="input-password"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full"
                disabled={isLoading}
                data-testid="button-submit"
              >
                {isLoading ? t("common.loading") : type === "login" ? t("auth.login") : t("auth.signup")}
              </Button>
            </form>
            
            <p className="text-center text-gray-400 mt-4">
              {type === "login" ? "" : ""}
              <button 
                type="button"
                onClick={() => onSwitch(type === "login" ? "signup" : "login")}
                className="text-primary hover:underline"
                data-testid="button-switch-mode"
              >
                {type === "login" ? t("auth.signup") : t("auth.login")}
              </button>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
