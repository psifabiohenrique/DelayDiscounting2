export interface ImageAsset {
  id: string;
  src: string; // Base64 or local path
  name: string;
}

export interface ExperimentCondition {
  id: string;
  label: string;              // ex: "Custo R$5", "Condição B"
  preConditionInstruction: string; // instrução exibida na tela ANTES de iniciar a condição
  instruction: string;        // instrução exibida DENTRO do questionário
  questionHighlight: string;  // template com {valor} para o delay
  minChoice: string;          // rótulo esquerdo do slider
  maxChoice: string;          // rótulo direito do slider
  intervalValues: number[];   // atrasos específicos dessa condição
}

export interface ExperimentSettings {
  firstInstruction: string;
  buttonCanPressTime: number;

  // Photo Selection
  usePhotos: boolean;
  checkPhotoSelection: boolean;
  selectPhotosInstruction: string;
  totalPhotosNumber: number;
  selectPhotosNumber: number;

  // Photo Rating
  ratePhotosInstruction: string;

  // Questionnaire
  photosToQuestionary: number[]; // Indices of photos in the final ranking

  // Dynamic conditions (factorial design)
  conditions: ExperimentCondition[];
  conditionOrder: number[]; // ex: [0, 1, 2] or [0, 1, 0] for ABA

  thanksMessage: string;

  // Images persisted in localStorage
  availableImages: ImageAsset[];
}

export interface ChoiceResponse {
  conditionId: string;
  conditionLabel: string;
  photoName?: string;
  photoId?: string;
  rankingPosition?: number;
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
  | "CONDITION_INSTRUCTION"
  | "SELECT_PHOTOS"
  | "RATE_PHOTOS"
  | "QUESTIONNAIRE"
  | "THANKS";

export interface ExperimentState {
  currentScreen: ScreenName;
  participant: ParticipantData;
  currentConditionIndex: number; // index into conditionOrder array
}
