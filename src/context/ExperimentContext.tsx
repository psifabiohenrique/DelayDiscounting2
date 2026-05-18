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
    currentConditionIndex: 0,
  });

  // Load from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem("dd2_settings");
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        // Check if it's the new format (has 'conditions' array)
        if (parsed.conditions && Array.isArray(parsed.conditions)) {
          if (parsed.usePhotos === undefined) {
            parsed.usePhotos = true;
          }
          setSettings(parsed);
        } else {
          // Old format detected — clear and use defaults
          localStorage.removeItem("dd2_settings");
          console.warn("Old settings format detected. Reset to defaults.");
        }
      } catch (e) {
        console.error("Failed to parse saved settings", e);
        localStorage.removeItem("dd2_settings");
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
    const { currentScreen, currentConditionIndex } = state;

    switch (currentScreen) {
      case "HOME":
        navigateTo("INSTRUCTION");
        break;
      case "INSTRUCTION":
        if (!settings.usePhotos) {
          navigateTo("CONDITION_INSTRUCTION");
        } else if (
          state.participant.selectedPhotos.length === 0 &&
          settings.checkPhotoSelection
        ) {
          navigateTo("SELECT_PHOTOS");
        } else if (state.participant.photoRanking.length === 0) {
          navigateTo("RATE_PHOTOS");
        } else {
          navigateTo("CONDITION_INSTRUCTION");
        }
        break;
      case "SELECT_PHOTOS":
        navigateTo("RATE_PHOTOS");
        break;
      case "RATE_PHOTOS":
        navigateTo("CONDITION_INSTRUCTION");
        break;
      case "CONDITION_INSTRUCTION":
        navigateTo("QUESTIONNAIRE");
        break;
      case "QUESTIONNAIRE":
        // Check if there are more conditions to run
        if (currentConditionIndex < settings.conditionOrder.length - 1) {
          // Advance to next condition
          setState((prev) => ({
            ...prev,
            currentConditionIndex: prev.currentConditionIndex + 1,
            currentScreen: "CONDITION_INSTRUCTION",
          }));
        } else {
          navigateTo("THANKS");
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
      currentConditionIndex: 0,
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
