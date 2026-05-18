import { ExperimentSettings } from "../types";

export const DEFAULT_SETTINGS: ExperimentSettings = {
  firstInstruction: "Bem-vindo ao experimento de desconto de atraso",
  buttonCanPressTime: 3,
  // Photo Selection
  usePhotos: true,
  checkPhotoSelection: true,
  selectPhotosInstruction: "Instrução para selecionar fotos",
  totalPhotosNumber: 20,
  selectPhotosNumber: 10,
  
  // Photo Rating
  ratePhotosInstruction: "Instrução para ranquear as fotos",
  
  // Questionnaire
  photosToQuestionary: [0, 4, 9],

  // Dynamic conditions (factorial design)
  conditions: [
    {
      id: "cond-a",
      label: "Condição A",
      preConditionInstruction: "Instrução exibida antes da Condição A iniciar.",
      instruction: "Instrução para o questionário da Condição A",
      questionHighlight: "Escolha para receber em {valor}",
      minChoice: "Escolha mínima",
      maxChoice: "Escolha máxima",
      intervalValues: [1, 2, 4, 8, 16],
    },
    {
      id: "cond-b",
      label: "Condição B",
      preConditionInstruction: "Instrução exibida antes da Condição B iniciar.",
      instruction: "Instrução para o questionário da Condição B",
      questionHighlight: "Escolha para receber em {valor}",
      minChoice: "Escolha mínima",
      maxChoice: "Escolha máxima",
      intervalValues: [1, 2, 4, 8, 16],
    },
  ],
  conditionOrder: [0, 1],
  
  thanksMessage: "Obrigado por participar!",
  
  availableImages: [] // Initially empty
};
