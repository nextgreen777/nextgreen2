import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, Image as ImageIcon, Clipboard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ImageUploaderProps {
  onImageUpload: (imageUrl: string) => void;
  currentImageUrl?: string;
  className?: string;
}

export function ImageUploader({ onImageUpload, currentImageUrl, className }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentImageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Effect to update preview when currentImageUrl changes
  useEffect(() => {
    setPreviewUrl(currentImageUrl || null);
  }, [currentImageUrl]);

  const uploadFile = async (file: File): Promise<string> => {
    try {
      // Get upload URL from backend
      const uploadResponse = await fetch("/api/objects/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include', // Include cookies for authentication
      });

      if (!uploadResponse.ok) {
        if (uploadResponse.status === 401) {
          throw new Error("AUTHENTICATION_REQUIRED");
        }
        throw new Error("Failed to get upload URL");
      }

      const { uploadURL } = await uploadResponse.json();

      // Upload file to object storage
      const uploadFileResponse = await fetch(uploadURL, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadFileResponse.ok) {
        throw new Error("Failed to upload file");
      }

      // Finalize upload and get the object path
      const finalizeResponse = await fetch("/api/objects/finalize", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include', // Include cookies for authentication
        body: JSON.stringify({
          imageURL: uploadURL,
        }),
      });

      if (!finalizeResponse.ok) {
        throw new Error("Failed to finalize upload");
      }

      const { objectPath } = await finalizeResponse.json();
      return objectPath;
    } catch (error) {
      console.error("Upload error:", error);
      throw error;
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Erro",
        description: "Por favor, selecione um arquivo de imagem válido.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        title: "Erro",
        description: "A imagem deve ter no máximo 10MB.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    
    try {
      // Create preview
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);

      // Upload file
      const imageUrl = await uploadFile(file);
      onImageUpload(imageUrl);

      toast({
        title: "Sucesso",
        description: "Imagem enviada com sucesso!",
      });
    } catch (error) {
      console.error("Upload failed:", error);
      setPreviewUrl(null);
      
      if (error instanceof Error && error.message === "AUTHENTICATION_REQUIRED") {
        toast({
          title: "Erro de Autenticação",
          description: "Você precisa estar logado para enviar imagens. Faça login e tente novamente.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Erro",
          description: "Falha ao enviar a imagem. Tente novamente.",
          variant: "destructive",
        });
      }
    } finally {
      setUploading(false);
    }
  };

  const handlePaste = useCallback(async (e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    let hasImage = false;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith("image/")) {
        hasImage = true;
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          toast({
            title: "Imagem detectada",
            description: "Processando imagem colada...",
          });
          await handleFileUpload(file);
        }
        break;
      }
    }

    if (!hasImage && items.length > 0) {
      toast({
        title: "Aviso",
        description: "Nenhuma imagem encontrada no clipboard. Copie uma imagem e tente novamente.",
        variant: "destructive",
      });
    }
  }, [handleFileUpload, toast]);

  // Add paste event listener
  useEffect(() => {
    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [handlePaste]);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await handleFileUpload(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const removeImage = () => {
    setPreviewUrl(null);
    onImageUpload("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={className}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            handleFileUpload(file);
          }
        }}
        className="hidden"
        data-testid="file-input"
      />

      {previewUrl ? (
        <div className="relative">
          <div className="relative border border-gray-700 rounded-lg overflow-hidden">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-32 sm:h-48 object-cover"
              data-testid="image-preview"
            />
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2"
              onClick={removeImage}
              data-testid="button-remove-image"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            border-2 border-dashed rounded-lg p-4 sm:p-6 lg:p-8 text-center transition-colors
            ${dragOver 
              ? 'border-primary bg-primary/5' 
              : 'border-gray-700 hover:border-gray-600'
            }
          `}
          data-testid="drop-zone"
        >
          <div className="space-y-3 sm:space-y-4">
            <div className="flex justify-center">
              <ImageIcon className="w-8 h-8 sm:w-12 sm:h-12 text-gray-500" />
            </div>
            
            <div>
              <h3 className="text-base sm:text-lg font-medium text-white mb-2">
                Adicione uma imagem do trade
              </h3>
              <p className="text-gray-400 text-xs sm:text-sm mb-3 sm:mb-4">
                Arraste e solte, cole com Ctrl+V ou clique para selecionar
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                size="sm"
                className="w-full sm:w-auto"
                data-testid="button-select-file"
              >
                <Upload className="w-4 h-4 mr-2" />
                {uploading ? "Enviando..." : "Selecionar Arquivo"}
              </Button>
              
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-gray-400 w-full sm:w-auto"
                onClick={async () => {
                  try {
                    // Try to read from clipboard API
                    if (navigator.clipboard && navigator.clipboard.read) {
                      const clipboardItems = await navigator.clipboard.read();
                      
                      for (const clipboardItem of clipboardItems) {
                        for (const type of clipboardItem.types) {
                          if (type.startsWith('image/')) {
                            const blob = await clipboardItem.getType(type);
                            const file = new File([blob], "clipboard-image", { type });
                            await handleFileUpload(file);
                            return;
                          }
                        }
                      }
                      
                      toast({
                        title: "Aviso",
                        description: "Nenhuma imagem encontrada no clipboard. Copie uma imagem primeiro!",
                        variant: "destructive",
                      });
                    } else {
                      // Fallback to manual instruction
                      toast({
                        title: "Dica",
                        description: "Copie uma imagem (Ctrl+C) de qualquer lugar e pressione Ctrl+V para colar!",
                      });
                    }
                  } catch (error) {
                    toast({
                      title: "Dica",
                      description: "Copie uma imagem (Ctrl+C) de qualquer lugar e pressione Ctrl+V para colar!",
                    });
                  }
                }}
                data-testid="button-paste-hint"
              >
                <Clipboard className="w-4 h-4 mr-2" />
                Colar do Clipboard
              </Button>
            </div>

            <p className="text-xs text-gray-500">
              PNG, JPG, GIF até 10MB
            </p>
          </div>
        </div>
      )}
    </div>
  );
}