import { AlertTriangle } from "lucide-react";

export function FinancialDisclaimer() {
  return (
    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4 mb-6">
      <div className="flex items-start">
        <AlertTriangle className="w-5 h-5 text-yellow-500 mr-3 mt-0.5" />
        <div>
          <h4 className="font-semibold text-yellow-500 mb-1">Important: Not Financial Advice</h4>
          <p className="text-sm text-yellow-300">
            All analysis provided is for educational and informational purposes only. Trading involves risk. 
            Always conduct your own research and consider consulting a financial advisor before making investment decisions.
          </p>
        </div>
      </div>
    </div>
  );
}
