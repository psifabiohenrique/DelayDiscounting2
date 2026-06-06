"use client";

import React, { useState } from "react";
import { useExperiment } from "@/context/ExperimentContext";
import { ChoiceResponse } from "@/types";
import { TimerButton } from "../common/TimerButton";

const QuestionnaireView: React.FC = () => {
  const { settings, state, addResponse, nextStep } = useExperiment();

  // Current state within the questionnaire
  const [photoIndexInList, setPhotoIndexInList] = useState(0);
  const [delayIndex, setDelayIndex] = useState(0);
  const [currentProbability, setCurrentProbability] = useState(50);
  const [currentPhotoResponses, setCurrentPhotoResponses] = useState<number[]>(
    [],
  );

  // Get current condition from the dynamic conditionOrder
  const conditionIdx = settings.conditionOrder[state.currentConditionIndex];
  const currentCondition = settings.conditions[conditionIdx];

  const targetPhotoIndices = settings.photosToQuestionary;
  const currentPhotoIndex = targetPhotoIndices[photoIndexInList];
  const currentPhoto = settings.usePhotos ? state.participant.photoRanking?.[currentPhotoIndex] : null;

  if (!currentCondition || (settings.usePhotos && !currentPhoto)) {
    return (
      <div className="premium-card w-full max-w-4xl flex items-center justify-center p-20 text-gray-400">
        Carregando dados do experimento...
      </div>
    );
  }

  const currentDelay = currentCondition.intervalValues[delayIndex];

  // Labels from the current condition
  const formattedHighlight = currentCondition.questionHighlight.replace(
    "{valor}",
    currentDelay.toString(),
  );
  const formattedInstruction = currentCondition.instruction.replace(
    /{valor}/g,
    currentDelay.toString(),
  );
  const minLabel = currentCondition.minChoice;
  const maxLabel = currentCondition.maxChoice;

  const handleNext = () => {
    const updatedResponses = [...currentPhotoResponses, currentProbability];
    const isZeroChoice = currentProbability === 0;

    // If it was the last delay for this photo OR the participant chose 0
    if (delayIndex === currentCondition.intervalValues.length - 1 || isZeroChoice) {
      // Pad remaining delays with 0 if exited early
      const finalResponses = [...updatedResponses];
      if (isZeroChoice) {
        const remaining = currentCondition.intervalValues.length - finalResponses.length;
        for (let i = 0; i < remaining; i++) {
          finalResponses.push(0);
        }
      }

      // Save full photo response
      const response: ChoiceResponse = {
        conditionId: currentCondition.id,
        conditionLabel: currentCondition.label,
        delays: [...currentCondition.intervalValues],
        responses: finalResponses,
      };

      if (settings.usePhotos && currentPhoto) {
        response.photoId = currentPhoto.id;
        response.photoName = currentPhoto.name;
        response.rankingPosition = currentPhotoIndex + 1;
      }

      addResponse(response);

      // If it was the last photo in the list, or we are not using photos
      if (!settings.usePhotos || photoIndexInList === targetPhotoIndices.length - 1) {
        nextStep(); // Triggers transition to next condition or Thanks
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

  const progressTotal = settings.usePhotos
    ? targetPhotoIndices.length * currentCondition.intervalValues.length
    : currentCondition.intervalValues.length;
  const progressCurrent = settings.usePhotos
    ? photoIndexInList * currentCondition.intervalValues.length + delayIndex + 1
    : delayIndex + 1;
  const progressPercentage = (progressCurrent / progressTotal) * 100;

  // Overall progress across all conditions
  const totalConditions = settings.conditionOrder.length;
  const overallProgress = state.currentConditionIndex + 1;

  return (
    <div className="premium-card w-full max-w-4xl animate-fade-in shadow-2xl overflow-hidden">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gray-800">
        <div
          className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 ease-out"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* Condition badge */}
      <div className="flex items-center justify-between mt-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-primary/10 border border-primary/30 rounded-full text-xs font-bold text-primary uppercase tracking-widest">
            {currentCondition.label}
          </span>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
            ({overallProgress}/{totalConditions})
          </span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Photo Display (conditionally rendered) */}
        {settings.usePhotos && (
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
            <div className="flex justify-between text-xs font-medium text-gray-500 px-1">
              <span>
                Progresso: {progressCurrent}/{progressTotal}
              </span>
              <span>
                Foto: {photoIndexInList + 1}/{targetPhotoIndices.length}
              </span>
            </div>
          </div>
        )}

        {/* Interaction Area */}
        <div className={`${settings.usePhotos ? 'md:w-2/3' : 'w-full max-w-2xl mx-auto'} flex flex-col justify-between`}>
          <div>
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold text-white leading-tight">
                {formattedHighlight}
              </h2>
            </div>

            <div className="bg-gray-900/40 p-6 rounded-2xl border border-gray-700/50 mb-8 min-h-[140px] flex items-center justify-center">
              <p className="text-gray-300 text-xl leading-relaxed italic text-center font-medium">
                &quot;{formattedInstruction}&quot;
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
                (!settings.usePhotos || photoIndexInList === targetPhotoIndices.length - 1) &&
                delayIndex === currentCondition.intervalValues.length - 1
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
