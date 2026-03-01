"use client";

import React from "react";
import { useExperiment } from "@/context/ExperimentContext";
import { exportToCSV } from "@/lib/csvExporter";
import { CheckCircle2, Download, RefreshCw } from "lucide-react";

const ThanksView: React.FC = () => {
  const { settings, state, restartExperiment } = useExperiment();

  const handleDownload = () => {
    exportToCSV(state.participant);
  };

  return (
    <div className="premium-card w-full max-w-xl animate-fade-in text-center shadow-2xl relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-secondary/10 rounded-full blur-3xl" />

      <div className="relative z-10">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-success/10 rounded-full text-success mb-6">
          <CheckCircle2 size={40} />
        </div>

        <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          {settings.thanksMessage}
        </h2>

        <p className="text-gray-400 mb-10 text-lg">
          Obrigado por sua valiosa participação. Os dados foram coletados com
          sucesso e estão prontos para exportação.
        </p>

        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={handleDownload}
            className="btn btn-primary py-4 text-xl flex gap-3 shadow-lg shadow-primary/20"
          >
            <Download size={24} />
            Baixar Resultado (CSV)
          </button>

          <button
            onClick={restartExperiment}
            className="btn btn-secondary py-3 flex gap-2"
          >
            <RefreshCw size={18} />
            Nova Sessão
          </button>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800">
          <div className="flex justify-center gap-10 text-xs text-gray-500 uppercase tracking-widest font-bold">
            <div className="flex flex-col gap-1">
              <span className="text-gray-600">ID</span>
              <span className="text-primary">
                {state.participant.id || "---"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-600">RESPOSTAS</span>
              <span className="text-primary">
                {state.participant.responses.length}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-gray-600">FOTOS</span>
              <span className="text-primary">
                {state.participant.selectedPhotos.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThanksView;
