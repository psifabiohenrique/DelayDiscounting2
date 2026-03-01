"use client";

import React, { useState } from "react";
import { useExperiment } from "@/context/ExperimentContext";
import { Settings } from "lucide-react";

const HomeView: React.FC = () => {
  const { setParticipantInfo, nextStep, navigateTo } = useExperiment();
  const [id, setId] = useState("");
  const [age, setAge] = useState("");

  const handleStart = () => {
    if (!id || !age) {
      alert("Por favor, preencha o ID e a idade.");
      return;
    }
    setParticipantInfo(id, age);
    nextStep();
  };

  return (
    <div className="premium-card w-full max-w-md animate-fade-in shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-primary">Bem-vindo</h1>
        <button
          onClick={() => navigateTo("CONFIG")}
          className="p-2 bg-gray-800/50 hover:bg-gray-700/50 rounded-lg text-gray-400 hover:text-primary transition-all border border-gray-700/50"
          title="Configurações do Pesquisador"
        >
          <Settings size={20} />
        </button>
      </div>

      <p className="text-gray-400 mb-8">
        Participe da pesquisa preenchendo os dados abaixo para começar.
      </p>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            ID do Participante
          </label>
          <input
            type="text"
            value={id}
            onChange={(e) => setId(e.target.value)}
            placeholder="Ex: P001"
            className="focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Idade
          </label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="Ex: 25"
            className="focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <button
          onClick={handleStart}
          className="btn btn-primary w-full py-4 text-lg mt-8"
        >
          Começar Experimento
        </button>
      </div>

      <div className="mt-8 text-center text-xs text-gray-500">
        &copy; 2026 Delay Discounting Research
      </div>
    </div>
  );
};

export default HomeView;
