import { useState, useRef } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { ChartAnalysisOverlay } from "@/components/chart-analysis-overlay";

interface ChartUploadProps {
  onFileSelect: (file: File) => void;
  onAnalyze?: () => void;
  isAnalyzing?: boolean;
  canAnalyze?: boolean;
  onLimitExceeded?: () => void;
}

export function ChartUpload({ onFileSelect, onAnalyze, isAnalyzing = false, canAnalyze = true, onLimitExceeded }: ChartUploadProps) {
  const { t } = useLanguage();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert(t("chartUpload.selectImageFile"));
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert(t("chartUpload.fileSizeLimit"));
      return;
    }

    setSelectedFile(file);
    onFileSelect(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (preview) {
    return (
      <Card className="border border-border">
        <CardContent className="p-6">
          <div className="relative">
            <button
              onClick={clearFile}
              className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 rounded-full p-1 z-10"
              data-testid="button-clear-image"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={preview}
              alt={t("chartUpload.chartPreview")}
              className="w-full max-h-96 object-contain rounded-lg"
              data-testid="img-chart-preview"
            />
            <ChartAnalysisOverlay 
              isVisible={isAnalyzing} 
              onComplete={() => {
                // The overlay will hide itself when analysis completes
                console.log("Analysis animation completed");
              }}
            />
          </div>
          <div className="mt-4 text-sm text-gray-400">
            <p data-testid="text-file-name">{t("chartUpload.file")}: {selectedFile?.name}</p>
            <p data-testid="text-file-size">{t("chartUpload.size")}: {((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)}MB</p>
          </div>
          {onAnalyze && (
            <Button
              onClick={() => {
                console.log("🔥 BUTTON CLICKED! canAnalyze:", canAnalyze);
                console.log("🔥 onLimitExceeded exists:", !!onLimitExceeded);
                console.log("🔥 onAnalyze exists:", !!onAnalyze);
                
                if (!canAnalyze && onLimitExceeded) {
                  console.log("🔥 CALLING onLimitExceeded!");
                  onLimitExceeded();
                } else {
                  console.log("🔥 CALLING onAnalyze!");
                  onAnalyze();
                }
              }}
              className="w-full mt-4"
              disabled={isAnalyzing || !canAnalyze}
              data-testid="button-analyze-chart"
            >
              {!canAnalyze ? "Limite Atingido - Upgrade Necessário" : 
               isAnalyzing ? t("chartUpload.analyzing") : t("chartUpload.analyzeChart")}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div
      className={`upload-zone ${dragActive ? "drag-over" : ""}`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      data-testid="upload-zone"
    >
      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
      <h3 className="text-lg font-semibold mb-2">{t("chartUpload.title")}</h3>
      <p className="text-gray-400 mb-4">
        {t("chartUpload.dragDrop")}
      </p>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
        data-testid="input-file"
      />
      <Button
        onClick={() => fileInputRef.current?.click()}
        data-testid="button-select-image"
      >
        {t("chartUpload.selectImage")}
      </Button>
      <p className="text-xs text-gray-500 mt-2">
        {t("chartUpload.supportedFormats")}
      </p>
    </div>
  );
}
