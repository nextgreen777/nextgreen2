import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, X, CheckCircle, XCircle, Clock, TrendingUp, TrendingDown } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface BinarySignal {
  success: boolean;
  pair?: string;
  signal?: string;
  entryTime?: string;
  explanation?: string;
  message?: string;
}

export default function BinaryOptions() {
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [signalResult, setSignalResult] = useState<BinarySignal | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const { user, loading } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Move analysisMutation before early returns
  const analysisMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      
      const savedAuth = localStorage.getItem("screenTrade:auth");
      const token = savedAuth ? JSON.parse(savedAuth).token : null;
      
      const response = await fetch("/api/binary-options/analyze", {
        method: "POST",
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` }),
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.error || "Failed to analyze chart");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setSignalResult(data);
      if (data.success) {
        // toast({
        //   title: "Análise Concluída!",
        //   description: `Sinal gerado para ${data.pair}`,
        //   variant: "default",
        // });
        
        // Invalidate queries to refresh data
        queryClient.invalidateQueries({ queryKey: [`/api/analyses/${user?.id}`] });
        queryClient.invalidateQueries({ queryKey: [`/api/statistics/${user?.id}`] });
        queryClient.invalidateQueries({ queryKey: ['/api/usage/status'] });
      } else {
        toast({
          title: "Análise Falhada",
          description: data.message,
          variant: "destructive",
        });
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Erro na Análise",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (loading) {
    return null; // Show loading state while auth is being determined
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Arquivo Inválido",
        description: "Por favor, selecione apenas arquivos de imagem.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Arquivo Muito Grande",
        description: "O arquivo deve ter menos de 5MB.",
        variant: "destructive",
      });
      return;
    }

    setSelectedFile(file);
    setSignalResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      analysisMutation.mutate(selectedFile);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    setSignalResult(null);
  };

  return (
    <div className="min-h-screen bg-black text-white flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <header className="flex justify-between items-center p-4 sm:p-6 border-b border-gray-800">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">Análise de Opções Binárias</h1>
            <p className="text-gray-400 text-sm">Envie o gráfico e receba sinais de trading</p>
          </div>
          <LanguageSwitcher />
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            {/* Upload Area */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Enviar Gráfico
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragActive 
                      ? "border-green-500 bg-green-500/10" 
                      : "border-gray-600 hover:border-gray-500"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  {preview ? (
                    <div className="relative">
                      <img 
                        src={preview} 
                        alt="Preview" 
                        className="max-h-64 mx-auto rounded-lg shadow-lg"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={clearSelection}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <Upload className="h-12 w-12 mx-auto text-gray-400" />
                      <div>
                        <p className="text-lg font-medium">
                          Arraste uma imagem aqui ou clique para selecionar
                        </p>
                        <p className="text-sm text-gray-400 mt-2">
                          Formatos aceitos: PNG, JPG, JPEG (máx. 5MB)
                        </p>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        id="file-upload"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            handleFileSelect(e.target.files[0]);
                          }
                        }}
                      />
                      <Button
                        onClick={() => document.getElementById('file-upload')?.click()}
                        variant="outline"
                        className="mx-auto"
                        data-testid="button-select-chart"
                      >
                        Selecionar Arquivo
                      </Button>
                    </div>
                  )}
                </div>

                {selectedFile && (
                  <div className="mt-4 flex justify-center">
                    <Button
                      onClick={handleAnalyze}
                      disabled={analysisMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                      data-testid="button-analyze-binary"
                    >
                      {analysisMutation.isPending ? "Analisando..." : "Gerar Sinal"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Signal Result */}
            {signalResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                {signalResult.success ? (
                  <Card className="border-green-500 bg-green-500/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-green-400">
                        <CheckCircle className="h-5 w-5" />
                        Sinal Gerado
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-gray-800 rounded-lg">
                          <p className="text-gray-400 text-sm">Par:</p>
                          <p className="text-xl font-bold">{signalResult.pair}</p>
                        </div>
                        
                        <div className="text-center p-4 bg-gray-800 rounded-lg">
                          <p className="text-gray-400 text-sm">Sinal:</p>
                          <div className="flex items-center justify-center gap-2">
                            {signalResult.signal === 'Compra' ? (
                              <TrendingUp className="h-5 w-5 text-green-400" />
                            ) : (
                              <TrendingDown className="h-5 w-5 text-red-400" />
                            )}
                            <span className={`text-xl font-bold ${
                              signalResult.signal === 'Compra' ? 'text-green-400' : 'text-red-400'
                            }`}>
                              {signalResult.signal}
                            </span>
                          </div>
                        </div>
                        
                        <div className="text-center p-4 bg-gray-800 rounded-lg">
                          <p className="text-gray-400 text-sm">Horário de Entrada:</p>
                          <div className="flex items-center justify-center gap-2">
                            <Clock className="h-5 w-5 text-blue-400" />
                            <span className="text-xl font-bold text-blue-400">
                              {signalResult.entryTime} (Horário de Brasília)
                            </span>
                          </div>
                        </div>
                      </div>

                      {signalResult.explanation && (
                        <div className="mt-4 p-4 bg-gray-800 rounded-lg">
                          <h3 className="font-semibold mb-2">Análise Técnica:</h3>
                          <p className="text-gray-300">{signalResult.explanation}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-red-500 bg-red-500/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-red-400">
                        <XCircle className="h-5 w-5" />
                        Análise Falhada
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-300">{signalResult.message}</p>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}

            {/* Instructions */}
            <Card className="border-border bg-card">
              <CardHeader>
                <CardTitle>Como Usar</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-semibold">📸 1. Envie o Gráfico</h4>
                  <p className="text-gray-400 text-sm">
                    Faça upload de uma imagem clara do gráfico de pares de moedas (EUR/USD, GBP/JPY, etc.)
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-semibold">🔍 2. Análise Automática</h4>
                  <p className="text-gray-400 text-sm">
                    Nossa IA validará o gráfico e identificará o par de moedas automaticamente
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-semibold">📊 3. Receba o Sinal</h4>
                  <p className="text-gray-400 text-sm">
                    Obtenha o sinal (Call/Put), horário de entrada e análise técnica
                  </p>
                </div>

                <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <p className="text-yellow-400 text-sm">
                    <strong>⚠️ Aviso:</strong> Este é um sistema automatizado para fins educacionais. 
                    Sempre faça sua própria análise antes de realizar operações financeiras.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </div>
  );
}