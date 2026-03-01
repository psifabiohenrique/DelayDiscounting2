"use client";

import React, { useState } from "react";
import { useExperiment } from "@/context/ExperimentContext";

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
          className="text-gray-400 hover:text-white transition-colors"
          title="Configurações do Pesquisador"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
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
