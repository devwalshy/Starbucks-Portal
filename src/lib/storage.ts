export type StoredPartners = { name: string; hours: number }[];
export interface CalculationResult {
  totalTips: number;
  partners: Array<{ name: string; hours: number; tip: number }>;
  generatedAt: string;
}

export interface SettingsState {
  azureProxyUrl: string;
  baristaName: string;
}

const SETTINGS_KEY = 'sbx-settings';
const PARTNERS_KEY = 'sbx-partners';
const LAST_CALC_KEY = 'sbx-last-calculation';

const defaultSettings: SettingsState = {
  azureProxyUrl: '',
  baristaName: '',
};

export function loadSettings(): SettingsState {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as SettingsState;
    return { ...defaultSettings, ...parsed };
  } catch (error) {
    console.warn('Failed to parse settings', error);
    return defaultSettings;
  }
}

export function saveSettings(settings: SettingsState): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function resetSettings(): SettingsState {
  saveSettings(defaultSettings);
  return defaultSettings;
}

export function savePartners(partners: StoredPartners): void {
  localStorage.setItem(PARTNERS_KEY, JSON.stringify(partners));
}

export function loadPartners(): StoredPartners {
  try {
    const raw = localStorage.getItem(PARTNERS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StoredPartners;
  } catch (error) {
    console.warn('Failed to parse partners', error);
    return [];
  }
}

export function saveCalculation(result: CalculationResult): void {
  localStorage.setItem(LAST_CALC_KEY, JSON.stringify(result));
}

export function loadLastCalculation(): CalculationResult | null {
  try {
    const raw = localStorage.getItem(LAST_CALC_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CalculationResult;
  } catch (error) {
    console.warn('Failed to parse last calculation', error);
    return null;
  }
}
