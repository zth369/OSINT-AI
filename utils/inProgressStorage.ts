import { AnalysisPoint, CrossVectorAnalysisResponse } from "./historyStorage";
import { TargetProfileData, NetworkGraphData } from "../safety/services/geminiService";

const IN_PROGRESS_KEY = 'osint_ai_in_progress';

export interface InProgressState {
    target: string;
    analysisPoints: AnalysisPoint[];
    crossVectorAnalysis: CrossVectorAnalysisResponse | null;
    targetProfile: TargetProfileData | null;
    networkGraphData: NetworkGraphData | null;
}

/**
 * Saves the current investigation state to sessionStorage.
 * @param state The current application state to save.
 */
export function saveInProgress(state: InProgressState): void {
  try {
    if (state.target) {
        sessionStorage.setItem(IN_PROGRESS_KEY, JSON.stringify(state));
    }
  } catch (e) {
    console.error("Could not save in-progress state to sessionStorage:", e);
  }
}

/**
 * Retrieves and parses the in-progress investigation state from sessionStorage.
 * @returns The parsed state object, or null if nothing is saved or parsing fails.
 */
export function getInProgress(): InProgressState | null {
  try {
    const rawState = sessionStorage.getItem(IN_PROGRESS_KEY);
    if (!rawState) {
      return null;
    }
    return JSON.parse(rawState) as InProgressState;
  } catch (error) {
    console.error("Failed to parse in-progress state from sessionStorage:", error);
    clearInProgress();
    return null;
  }
}

/**
 * Clears the in-progress investigation state from sessionStorage.
 */
export function clearInProgress(): void {
  try {
    sessionStorage.removeItem(IN_PROGRESS_KEY);
  } catch (error) {
    console.error("Failed to clear in-progress state from sessionStorage:", error);
  }
}