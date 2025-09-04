import { AlertTriangle } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function FinancialDisclaimer() {
  const { t } = useLanguage();
  
  return (
    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-6">
      <div className="flex items-start">
        <AlertTriangle className="w-5 h-5 text-yellow-500 mr-3 mt-0.5" />
        <div>
          <h4 className="font-semibold text-yellow-500 mb-1">{t("disclaimer.title")}</h4>
          <p className="text-sm text-yellow-300">
            {t("disclaimer.description")}
          </p>
        </div>
      </div>
    </div>
  );
}
