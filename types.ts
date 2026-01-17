
export enum ScenarioMode {
  EMERGENCY = 'emergency',
  STUDY = 'study'
}

export enum StepType {
  CHOICE = 'choice',
  SCRIPT = 'script',
  INSTRUCTION = 'instruction',
  CHECKLIST = 'checklist',
  ACTION = 'action',
  SUMMARY = 'summary'
}

export interface Choice {
  text: string;
  next: string;
  mode?: ScenarioMode;
}

export interface ScenarioStep {
  id: string;
  type: StepType;
  title: string;
  question?: string;
  body?: string;
  script?: string;
  choices?: Choice[];
  next?: string;
  audioFile?: string;
  emphasis?: 'critical' | 'warning' | 'info';
  items?: { id: string, text: string, helpText?: string }[];
  nextLogic?: (answers: Record<string, any>) => string;
}

export interface StateLaw {
  consentType: string;
  publicRecording: string[];
  conversationRules: string[];
  specialNotes: string;
  laws: string[];
}

export interface ICEReport {
  id: string;
  lat: number;
  lng: number;
  timestamp: string;
  description: string;
  agents?: number;
  vehicles?: number;
  verified: boolean;
  location: string;
}

export interface Recording {
  id: string;
  url: string;
  timestamp: string;
  mimeType: string;
  location?: string;
  duration?: string;
  uploaded?: boolean;
  syncing?: boolean;
}
