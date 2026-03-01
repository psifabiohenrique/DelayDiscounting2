"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useExperiment } from "@/context/ExperimentContext";
import { ChoiceResponse, ImageAsset } from "@/types";
import { TimerButton } from "../common/TimerButton";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

const QuestionnaireView: React.FC = () => {
  const { settings, state, addResponse, nextStep } = useExperiment();

  // Current state within the questionnaire
  const [photoIndexInList, setPhotoIndexInList] = useState(0);
  const [delayIndex, setDelayIndex] = useState(0);
  const [currentProbability, setCurrentProbability] = useState(50);
  const [currentPhotoResponses, setCurrentPhotoResponses] = useState<number[]>(
    [],
  );

  // Get current session data
  const currentCondition = state.isSecondQuestionary ? "B" : "A";
  const targetPhotoIndices = settings.photosToQuestionary;
  const currentPhotoIndex = targetPhotoIndices[photoIndexInList];
  const currentPhoto = state.participant.photoRanking[currentPhotoIndex];
  const currentDelay = settings.intervalValues[delayIndex];

  // Instructions and highlights
  const highlightTemplate = state.isSecondQuestionary
    ? settings.secondQuestionaryHighlight
    : settings.questionHighlight;

  const formattedHighlight = highlightTemplate.replace(
    "{valor}",
    currentDelay.toString(),
  );

  const minLabel = state.isSecondQuestionary
    ? settings.secondMinChoice
    : settings.minChoice;
  const maxLabel = state.isSecondQuestionary
    ? settings.secondMaxChoice
    : settings.maxChoice;

  const handleNext = () => {
    const updatedResponses = [...currentPhotoResponses, currentProbability];

    // If it was the last delay for this photo
    if (delayIndex === settings.intervalValues.length - 1) {
      // Save full photo response
      const response: ChoiceResponse = {
        condition: currentCondition,
        photoId: currentPhoto.id,
        photoName: currentPhoto.name,
        rankingPosition: currentPhotoIndex + 1,
        delays: [...settings.intervalValues],
        responses: updatedResponses,
      };

      addResponse(response);

      // If it was the last photo in the list
      if (photoIndexInList === targetPhotoIndices.length - 1) {
        nextStep(); // Triggers transition to next round or Thanks
      } else {
        // Move to next photo
        setPhotoIndexInList((prev) => prev + 1);
        setDelayIndex(0);
        setCurrentPhotoResponses([]);
        setCurrentProbability(50);
      }
    } else {
      // Move to next delay for current photo
      setDelayIndex((prev) => prev + 1);
      setCurrentPhotoResponses(updatedResponses);
      setCurrentProbability(50);
    }
  };

  const progressTotal =
    targetPhotoIndices.length * settings.intervalValues.length;
  const progressCurrent =
    photoIndexInList * settings.intervalValues.length + delayIndex + 1;
  const progressPercentage = (progressCurrent / progressTotal) * 100;

  return (
    <div className="premium-card w-full max-w-4xl animate-fade-in shadow-2xl overflow-hidden">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gray-800">
        <div
          className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 ease-out"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <div className="flex flex-col md:flex-row gap-8 mt-4">
        {/* Photo Display */}
        <div className="md:w-1/3 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border-2 border-primary/20 shadow-inner bg-gray-900 flex items-center justify-center">
            {currentPhoto ? (
              <img
                src={currentPhoto.src}
                alt={currentPhoto.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <p className="text-gray-600 italic">Sem imagem</p>
            )}
          </div>
          <div className="text-center p-3 bg-gray-800/50 rounded-xl border border-gray-700">
            <span className="text-xs text-secondary font-bold uppercase tracking-widest block mb-1">
              Reforçador Atual
            </span>
            <h3 className="text-lg font-bold">{currentPhoto?.name || "---"}</h3>
          </div>
          <div className="flex justify-between text-xs font-medium text-gray-500 px-1">
            <span>
              Progresso: {progressCurrent}/{progressTotal}
            </span>
            <span>
              Foto: {photoIndexInList + 1}/{targetPhotoIndices.length}
            </span>
          </div>
        </div>

        {/* Interaction Area */}
        <div className="md:w-2/3 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black tracking-widest ${state.isSecondQuestionary ? "bg-accent text-white" : "bg-primary text-slate-900"}`}
              >
                CONDIÇÃO {currentCondition}
              </span>
              <h2 className="text-2xl font-bold text-white leading-tight">
                {formattedHighlight}
              </h2>
            </div>

            <div className="bg-gray-900/40 p-6 rounded-2xl border border-gray-700/50 mb-8 min-h-[140px]">
              <p className="text-gray-300 text-lg leading-relaxed italic">
                "Qual a probabilidade de você escolher esperar pelo reforçador
                acima se ele demorar {currentDelay}{" "}
                {currentDelay === 1 ? "unidade" : "unidades"}?"
              </p>
            </div>

            <div className="space-y-10 px-2 mb-12">
              <div className="relative pt-6">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={currentProbability}
                  onChange={(e) =>
                    setCurrentProbability(parseInt(e.target.value))
                  }
                  className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none"
                />

                {/* Labels */}
                <div className="flex justify-between mt-6 text-sm font-bold uppercase tracking-tighter">
                  <div className="text-left w-1/3 text-gray-400 group flex flex-col">
                    <span className="text-[10px] text-gray-600 mb-1">
                      Probabilidade Mínima
                    </span>
                    <span className="text-xs">{minLabel}</span>
                    <span className="text-2xl font-black text-gray-500">
                      0%
                    </span>
                  </div>
                  <div className="text-center w-1/3 flex flex-col justify-center">
                    <div className="text-4xl font-black text-primary animate-pulse">
                      {currentProbability}%
                    </div>
                  </div>
                  <div className="text-right w-1/3 text-gray-400 group flex flex-col">
                    <span className="text-[10px] text-gray-600 mb-1">
                      Probabilidade Máxima
                    </span>
                    <span className="text-xs">{maxLabel}</span>
                    <span className="text-2xl font-black text-gray-500">
                      100%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t border-gray-800">
            <TimerButton
              onClick={handleNext}
              seconds={settings.buttonCanPressTime}
              label={
                photoIndexInList === targetPhotoIndices.length - 1 &&
                delayIndex === settings.intervalValues.length - 1
                  ? "Finalizar"
                  : "Próximo"
              }
              className="px-12 py-4 text-xl flex gap-3"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionnaireView;
