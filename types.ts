export enum GamePhase {
  START_SCREEN = 'START_SCREEN',
  API_KEY_INPUT = 'API_KEY_INPUT',
  CASE_BRIEFING = 'CASE_BRIEFING',
  COURT_HEARING = 'COURT_HEARING',
  EVIDENCE_ROOM = 'EVIDENCE_ROOM',
  DELIBERATION = 'DELIBERATION',
  JUDGMENT = 'JUDGMENT',
  NATION_REACTION = 'NATION_REACTION',
  GAME_OVER = 'GAME_OVER'
}

export interface PlayerStats {
  publicOpinion: number; // 0-100
  democracyIndex: number; // 0-100
  statePressure: number; // 0-100
  mediaNarrative: number; // 0-100 (Liberal <-> Conservative)
}

export interface EvidenceItem {
  id: string;
  name: string;
  description: string;
  type: 'DOCUMENT' | 'DIGITAL' | 'TESTIMONY' | 'VIDEO';
  icon: string;
}

export interface Character {
  name: string;
  role: string;
  portraitId: number; // Used to seed random avatar
  dialogue: string;
}

export interface CaseDetails {
  title: string;
  summary: string;
  petitioner: Character;
  respondent: Character;
  witnesses: Character[];
  evidence: EvidenceItem[];
  legalQuestion: string;
}

export interface JudgmentOption {
  label: string;
  philosophy: 'LIBERAL' | 'CONSERVATIVE' | 'BALANCED' | 'PRO_STATE' | 'PRO_CITIZEN';
  reasoning: string;
}

export interface CaseOutcome {
  headline: string;
  article: string;
  statChanges: {
    publicOpinion: number;
    democracyIndex: number;
    statePressure: number;
    mediaNarrative: number;
  };
}

export interface CaseStaticInfo {
  id: number;
  title: string;
  shortDesc: string;
}