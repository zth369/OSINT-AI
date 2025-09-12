// FIX: Added missing history management functions to resolve export errors.
const HISTORY_KEY = 'osint_ai_history';

/**
 * Retrieves and parses the history from localStorage.
 * @returns An array of HistoryItem objects, or an empty array if nothing is saved or parsing fails.
 */
export function getHistory(): HistoryItem[] {
  try {
    const rawHistory = localStorage.getItem(HISTORY_KEY);
    if (!rawHistory) {
      return [];
    }
    return JSON.parse(rawHistory) as HistoryItem[];
  } catch (error) {
    console.error("Failed to parse history from localStorage:", error);
    clearHistory(); // Clear corrupted data
    return [];
  }
}

/**
 * Adds a new item to the history in localStorage.
 * @param newItem The new history item to add.
 */
export function saveHistory(newItem: HistoryItem): void {
  try {
    const currentHistory = getHistory();
    // Prevent duplicates by ID
    const newHistory = [newItem, ...currentHistory.filter(item => item.id !== newItem.id)];
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
  } catch (e) {
    console.error("Could not save history to localStorage:", e);
  }
}

/**
 * Clears the history from localStorage.
 */
export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error("Failed to clear history from localStorage:", error);
  }
}

export interface Source {
  web?: {
    uri: string;
    title: string;
  };
}

export interface AnalysisPoint {
  category: string;
  question: string;
  content: string;
  status: 'pending' | 'executing' | 'complete' | 'failed';
  sources?: Source[];
}

// FIX: Added missing type definitions to resolve import errors.
export interface VectorReport {
  vectorName: string;
  report: string;
}

export interface CrossVectorAnalysisResponse {
  analysisLog: string;
  vectorReports: VectorReport[];
}

export interface HistoryItem {
  id: string;
  target: string;
  summary: string;
  timestamp: number;
}
