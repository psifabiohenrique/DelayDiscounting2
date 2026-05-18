"use client";

import { useExperiment } from "@/context/ExperimentContext";
import HomeView from "@/components/experiment/HomeView";
import InstructionView from "@/components/experiment/InstructionView";
import PhotoSelectionView from "@/components/experiment/PhotoSelectionView";
import PhotoRankingView from "@/components/experiment/PhotoRankingView";
import QuestionnaireView from "@/components/experiment/QuestionnaireView";
import ThanksView from "@/components/experiment/ThanksView";
import ConfigView from "@/components/experiment/ConfigView";

export default function ExperimentPage() {
  const { state } = useExperiment();

  const renderScreen = () => {
    switch (state.currentScreen) {
      case "HOME":
        return <HomeView />;
      case "CONFIG":
        return <ConfigView />;
      case "INSTRUCTION":
      case "CONDITION_INSTRUCTION":
        return <InstructionView />;
      case "SELECT_PHOTOS":
        return <PhotoSelectionView />;
      case "RATE_PHOTOS":
        return <PhotoRankingView />;
      case "QUESTIONNAIRE":
        return <QuestionnaireView />;
      case "THANKS":
        return <ThanksView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="premium-container min-h-screen flex items-center justify-center">
      {renderScreen()}
    </div>
  );
}
