export type AgeGroup = "child" | "teen" | "adult" | "senior";

export interface PclResult {
  answers: number[];
  score: number;
  max: number;
  percent: number;
  level: string;
}

export interface SubstanceAssessment {
  answers: number[];
  score: number;
  max: number;
  percent: number;
  level: string;
  craving: number; // 0-10
  amount: number; // alkohol: həftədə standart içki, siqaret: gündə say
}

export interface AssessmentInput {
  memory?: string;
  sud?: number;
  voc?: number;
  body?: number;
  pcl?: number[];
  alcohol?: { answers: number[]; craving: number; amount: number };
  smoking?: { answers: number[]; craving: number; amount: number };
}

export interface AssessmentData {
  memory?: string;
  sud?: number;
  voc?: number;
  body?: number;
  pcl?: PclResult;
  traumaIndex?: number;
  alcohol?: SubstanceAssessment;
  smoking?: SubstanceAssessment;
  addictionIndex?: number;
}

export interface SubstanceSession {
  craving0: number;
  craving1: number;
  use: number;
}

export interface SessionAddiction {
  alcohol?: SubstanceSession;
  smoking?: SubstanceSession;
}

export interface SessionTarget {
  kind: "trauma" | "addiction";
  memory: string;
  image: string;
  nc: string;
  pc: string;
  emotions: string[];
  bodyLoc: string;
}

export interface BlsEntry {
  set: number;
  value: number;
}

export interface SessionTask {
  text: string;
  done: string[];
}

export interface ClientFlags {
  trauma: boolean;
  alcohol: boolean;
  smoking: boolean;
}

export interface SessionLike {
  number: number;
  sud0: number | null;
  sud1: number | null;
  voc0: number | null;
  voc1: number | null;
  body0: number | null;
  body1: number | null;
  traumaPre: number | null;
  traumaPost: number | null;
  addictionPre: number | null;
  addictionPost: number | null;
  symptomsPct: number | null;
  addiction: SessionAddiction | null;
}

export interface ProgressState {
  completed: number;
  clearedStreak: number;
  lastCleared2: boolean;
  canFinishEarly: boolean;
  canFinish: boolean;
  unlockedMax: number;
  nextSession: number | null;
  total: number;
  extended: boolean;
}
