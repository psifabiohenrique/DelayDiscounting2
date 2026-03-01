import { ExperimentSettings } from "../types";

export const DEFAULT_SETTINGS: ExperimentSettings = {
  firstInstruction: "Bem-vindo ao experimento de desconto de atraso",
  buttonCanPressTime: 3,
  
  // Photo Selection
  checkPhotoSelection: true,
  selectPhotosInstruction: "Instrução para selecionar fotos",
  totalPhotosNumber: 20,
  selectPhotosNumber: 10,
  
  // Photo Rating
  ratePhotosInstruction: "Instrução para ranquear as fotos",
  
  // Questionnaire
  questionaryInstruction: "Instrução para o questionário",
  questionHighlight: "Escolha para receber em {valor}",
  minChoice: "Escolha mínima",
  maxChoice: "Escolha máxima",
  choiceQuestionaryInstruction: "Instrução para completar o questionário",
  photosToQuestionary: [0, 4, 9],
  intervalValues: [1, 2, 4, 8, 16],
  abaFormat: false,
  
  // Second Questionnaire (B condition)
  checkRepeatQuestionary: true,
  secondQuestionaryInstruction: "Instrução para o segundo questionário",
  choiceSecondQuestionaryInstruction: "Instrução para completar o segundo questionário",
  secondQuestionaryHighlight: "Escolha para receber em {valor}",
  secondMinChoice: "Escolha mínima",
  secondMaxChoice: "Escolha máxima",
  
  thanksMessage: "Obrigado por participar!",
  
  availableImages: [] // Initially empty
};
