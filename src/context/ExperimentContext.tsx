"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  ExperimentSettings,
  ExperimentState,
  ScreenName,
  ParticipantData,
  ChoiceResponse,
  ImageAsset,
} from "../types";
import { DEFAULT_SETTINGS } from "../constants/defaults";

interface ExperimentContextProps {
  settings: ExperimentSettings;
  state: ExperimentState;
  updateSettings: (newSettings: Partial<ExperimentSettings>) => void;
  resetSettings: () => void;
  setParticipantInfo: (id: string, age: string) => void;
  setSelectedPhotos: (photos: ImageAsset[]) => void;
  setPhotoRanking: (ranking: ImageAsset[]) => void;
  addResponse: (response: ChoiceResponse) => void;
  navigateTo: (screen: ScreenName) => void;
  nextStep: () => void;
  restartExperiment: () => void;
}

const ExperimentContext = createContext<ExperimentContextProps | undefined>(
  undefined,
);

export const ExperimentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] =
    useState<ExperimentSettings>(DEFAULT_SETTINGS);
  const [state, setState] = useState<ExperimentState>({
    currentScreen: "HOME",
    participant: {
      id: "",
      age: "",
      selectedPhotos: [],
      photoRanking: [],
      responses: [],
    },
    currentRound: 1,
    isSecondQuestionary: false,
  });

  // Load from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem("dd2_settings");
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings));
      } catch (e) {
        console.error("Failed to parse saved settings", e);
      }
    }
  }, []);

  const updateSettings = (newSettings: Partial<ExperimentSettings>) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    localStorage.setItem("dd2_settings", JSON.stringify(updated));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    localStorage.removeItem("dd2_settings");
  };

  const setParticipantInfo = (id: string, age: string) => {
    setState((prev) => ({
      ...prev,
      participant: { ...prev.participant, id, age },
    }));
  };

  const setSelectedPhotos = (photos: ImageAsset[]) => {
    setState((prev) => ({
      ...prev,
      participant: { ...prev.participant, selectedPhotos: photos },
    }));
  };

  const setPhotoRanking = (ranking: ImageAsset[]) => {
    setState((prev) => ({
      ...prev,
      participant: { ...prev.participant, photoRanking: ranking },
    }));
  };

  const addResponse = (response: ChoiceResponse) => {
    setState((prev) => ({
      ...prev,
      participant: {
        ...prev.participant,
        responses: [...prev.participant.responses, response],
      },
    }));
  };

  const navigateTo = (screen: ScreenName) => {
    setState((prev) => ({ ...prev, currentScreen: screen }));
  };

  const nextStep = useCallback(() => {
    const { currentScreen, currentRound } = state;

    switch (currentScreen) {
      case "HOME":
        navigateTo("INSTRUCTION");
        break;
      case "INSTRUCTION":
        if (
          state.participant.selectedPhotos.length === 0 &&
          settings.checkPhotoSelection
        ) {
          navigateTo("SELECT_PHOTOS");
        } else if (state.participant.photoRanking.length === 0) {
          navigateTo("RATE_PHOTOS");
        } else {
          navigateTo("QUESTIONNAIRE");
        }
        break;
      case "SELECT_PHOTOS":
        navigateTo("RATE_PHOTOS");
        break;
      case "RATE_PHOTOS":
        navigateTo("INSTRUCTION"); // Now it should show Questionary instructions
        break;
      case "QUESTIONNAIRE":
        // Check if there are more photos to ask in the current round
        const photosInQuestionnaire = settings.photosToQuestionary.length;
        const currentResponsesInRound = state.participant.responses.filter(
          (r) => r.condition === (state.isSecondQuestionary ? "B" : "A"),
        ).length;

        if (currentResponsesInRound < photosInQuestionnaire) {
          // Stay in Questionnaire, but logic inside component handles next photo
        } else {
          // Check if we need a second round (B condition)
          if (!state.isSecondQuestionary && settings.checkRepeatQuestionary) {
            setState((prev) => ({
              ...prev,
              currentRound: 2,
              isSecondQuestionary: true,
              currentScreen: "INSTRUCTION",
            }));
          } else if (
            state.isSecondQuestionary &&
            settings.abaFormat &&
            state.currentRound === 2
          ) {
            setState((prev) => ({
              ...prev,
              currentRound: 3,
              isSecondQuestionary: false,
              currentScreen: "INSTRUCTION",
            }));
          } else {
            navigateTo("THANKS");
          }
        }
        break;
      default:
        break;
    }
  }, [state, settings]);

  const restartExperiment = () => {
    setState({
      currentScreen: "HOME",
      participant: {
        id: "",
        age: "",
        selectedPhotos: [],
        photoRanking: [],
        responses: [],
      },
      currentRound: 1,
      isSecondQuestionary: false,
    });
  };

  return (
    <ExperimentContext.Provider
      value={{
        settings,
        state,
        updateSettings,
        resetSettings,
        setParticipantInfo,
        setSelectedPhotos,
        setPhotoRanking,
        addResponse,
        navigateTo,
        nextStep,
        restartExperiment,
      }}
    >
      {children}
    </ExperimentContext.Provider>
  );
};

export const useExperiment = () => {
  const context = useContext(ExperimentContext);
  if (context === undefined) {
    throw new Error("useExperiment must be used within an ExperimentProvider");
  }
  return context;
};
