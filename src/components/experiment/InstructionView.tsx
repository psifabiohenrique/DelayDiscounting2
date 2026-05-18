"use client";

import React from "react";
import { useExperiment } from "@/context/ExperimentContext";
import { TimerButton } from "../common/TimerButton";

const InstructionView: React.FC = () => {
  const { settings, state, nextStep } = useExperiment();

  const getInstruction = () => {
    if (state.currentScreen === "CONDITION_INSTRUCTION") {
      const conditionIdx = settings.conditionOrder[state.currentConditionIndex];
      const condition = settings.conditions[conditionIdx];
      if (condition) {
        return (condition.preConditionInstruction || "").replace(/{valor}/g, "[valor do atraso]");
      }
    }
    return settings.firstInstruction;
  };

  const instructionText = getInstruction();

  return (
    <div className="premium-card w-full max-w-2xl animate-fade-in text-center">
      <h2 className="text-3xl font-bold mb-8 text-primary">Instruções</h2>

      <div
        className="text-lg text-gray-300 mb-10 text-left space-y-4 prose prose-invert max-w-none"
        dangerouslySetInnerHTML={{
          __html: instructionText.replace(/\n/g, "<br/>"),
        }}
      />

      <TimerButton
        onClick={nextStep}
        seconds={settings.buttonCanPressTime}
        label="Estou pronto(a)"
        className="px-12 py-4 text-lg"
      />
    </div>
  );
};

export default InstructionView;
