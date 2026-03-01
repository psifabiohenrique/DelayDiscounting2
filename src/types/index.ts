export interface ImageAsset {
  id: string;
  src: string; // Base64 or local path
  name: string;
}

export interface ExperimentSettings {
  firstInstruction: string;
  buttonCanPressTime: number;

  // Photo Selection
  checkPhotoSelection: boolean;
  selectPhotosInstruction: string;
  totalPhotosNumber: number;
  selectPhotosNumber: number;

  // Photo Rating
  ratePhotosInstruction: string;

  // Questionnaire
  questionaryInstruction: string;
  questionHighlight: string;
  minChoice: string;
  maxChoice: string;
  choiceQuestionaryInstruction: string;
  photosToQuestionary: number[]; // Indices of photos in the final ranking
  intervalValues: number[];
  abaFormat: boolean;

  // Second Questionnaire (B condition)
  checkRepeatQuestionary: boolean;
  secondQuestionaryInstruction: string;
  choiceSecondQuestionaryInstruction: string;
  secondQuestionaryHighlight: string;
  secondMinChoice: string;
  secondMaxChoice: string;

  thanksMessage: string;

  // Images persisted in localStorage
  availableImages: ImageAsset[];
}

export interface ChoiceResponse {
  condition: "A" | "B";
  photoName: string;
  photoId: string;
  rankingPosition: number;
  delays: number[];
  responses: number[]; // Probabilities (0-100)
}

export interface ParticipantData {
  id: string;
  age: string;
  selectedPhotos: ImageAsset[];
  photoRanking: ImageAsset[];
  responses: ChoiceResponse[];
}

export type ScreenName =
  | "HOME"
  | "CONFIG"
  | "INSTRUCTION"
  | "SELECT_PHOTOS"
  | "RATE_PHOTOS"
  | "QUESTIONNAIRE"
  | "THANKS";

export interface ExperimentState {
  currentScreen: ScreenName;
  participant: ParticipantData;
  currentRound: number; // 1, 2, or 3 (for ABA)
  isSecondQuestionary: boolean; // condition B
}
