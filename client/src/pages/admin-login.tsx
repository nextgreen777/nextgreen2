import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
      // Após login bem-sucedido, será redirecionado automaticamente pelo useAuth
      setLocation("/admin");
    } catch (error) {
      toast({
        title: "Erro de Autenticação",
        description: "Credenciais inválidas ou usuário não é administrador.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="dashboard-bg text-white min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Voltar */}
        <Button 
          variant="ghost" 
          onClick={() => setLocation("/")}
          className="mb-6 text-gray-400 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar ao início
        </Button>

        <Card className="bg-card border-border">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Shield className="w-12 h-12 text-primary" />
            </div>
            <CardTitle className="text-2xl text-white">
              Acesso Administrativo
            </CardTitle>
            <p className="text-gray-400 mt-2">
              Faça login com suas credenciais de administrador para acessar o painel de controle.
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-gray-300">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@screentrade.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="border-border text-white bg-[#7c3bed]"
                  data-testid="input-admin-email"
                />
              </div>
              
              <div>
                <Label htmlFor="password" className="text-gray-300">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="border-border text-white bg-[#7c3bed]"
                  data-testid="input-admin-password"
                />
              </div>
              
              <Button 
                type="submit" 
                className="w-full hover:bg-primary/90 bg-[#006e1f]"
                disabled={isLoading}
                data-testid="button-admin-login"
              >
                {isLoading ? "Fazendo login..." : "Acessar Painel Admin"}
              </Button>
            </form>
            
            <div className="mt-6 p-4 bg-surface-1 rounded-lg">
              <h4 className="text-sm font-medium text-white mb-2">Credenciais de Teste:</h4>
              <p className="text-xs text-gray-400">Email: admin@screentrade.com</p>
              <p className="text-xs text-gray-400">Senha: admin123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}