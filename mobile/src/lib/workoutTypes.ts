export type BlockKind = "rounds" | "circuit" | "weights" | "core" | "cardio";

export interface GuideStep {
  kind: "punch" | "move" | "exercise";
  code: string | null;
  label: string;
}

export interface PhaseGuide {
  title: string;
  steps: GuideStep[];
  notation: string | null;
  defense: string | null;
  footwork: string | null;
  intensity: string | null;
  focus: string | null;
  description: string | null;
}

export interface CatalogPhase {
  kind: "work" | "rest";
  label: string;
  duration_seconds: number;
  round_number: number | null;
  guide: PhaseGuide | null;
}

export interface Exercise {
  exercise_id: string;
  name: string;
  description: string;
  set_count: number;
  prescription: string;
  target_reps: string;
  tempo: string | null;
  rest_duration_seconds: number;
  rest_note: string | null;
  note: string | null;
}

export interface BlockSummary {
  block_id: string;
  title: string;
  kind: BlockKind;
  summary: string;
  round_count: number | null;
  exercise_count: number | null;
}

export interface DaySummary {
  day_id: string;
  day_name: string;
  focus: string;
  is_rest_day: boolean;
  blocks: BlockSummary[];
}

interface BlockBase {
  block_id: string;
  title: string;
  summary: string;
  equipment: string | null;
}

export interface RoundsBlock extends BlockBase {
  kind: "rounds";
  round_count: number;
  work_duration_seconds: number;
  rest_duration_seconds: number;
  phases: CatalogPhase[];
}

export interface CircuitBlock extends BlockBase {
  kind: "circuit";
  round_count: number;
  rest_duration_seconds: number;
  phases: CatalogPhase[];
}

export interface CardioPhaseSpec {
  duration_seconds: number;
  label: string;
  description: string | null;
  focus: string | null;
}

export interface CardioSegment {
  title: string;
  repeats: number;
  phases: CardioPhaseSpec[];
}

export interface CardioBlock extends BlockBase {
  kind: "cardio";
  segments: CardioSegment[];
  phases: CatalogPhase[];
}

export interface StrengthBlock extends BlockBase {
  kind: "weights" | "core";
  exercises: Exercise[];
}

export type TimedCatalogBlock = RoundsBlock | CircuitBlock | CardioBlock;
export type CatalogBlock = TimedCatalogBlock | StrengthBlock;

export interface LinearSession {
  title: string;
  summary: string;
  preparation_duration_seconds: number;
  transition_duration_seconds: number;
  block_ids: string[];
  phases: CatalogPhase[];
}

export interface CatalogDay {
  day_id: string;
  day_name: string;
  focus: string;
  is_rest_day: boolean;
  description: string | null;
  equipment: string[];
  estimated_duration: string | null;
  blocks: CatalogBlock[];
  linear_session: LinearSession | null;
}

export function isTimedBlock(block: CatalogBlock): block is TimedCatalogBlock {
  return block.kind === "rounds" || block.kind === "circuit" || block.kind === "cardio";
}
