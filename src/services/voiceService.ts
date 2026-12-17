const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://monthlyex-api.onrender.com/api').replace(/\/+$/, '');
const TOKEN_KEY = 'kharcha_access_token';
const GEMINI_KEY_STORAGE = 'vessel_gemini_api_key';

export interface VoiceCommandResult {
  reply: string;
  actionsExecuted: string[];
  dataChanged: boolean;
  categoriesChanged: boolean;
}

export class GeminiKeyRequiredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeminiKeyRequiredError';
  }
}

export const voiceStorage = {
  getGeminiKey(): string {
    const val = (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
    if (val && !val.startsWith('AIza')) {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
      return '';
    }
    return val;
  },
  setGeminiKey(key: string) {
    const trimmed = key.trim();
    if (trimmed && trimmed.startsWith('AIza')) {
      localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    } else {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    }
  },
};

export async function sendVoiceCommand(
  command: string,
  currentMonthYear: string
): Promise<VoiceCommandResult> {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const storedGeminiKey = voiceStorage.getGeminiKey();
  if (storedGeminiKey) {
    headers['X-Gemini-Api-Key'] = storedGeminiKey;
  }

  const response = await fetch(`${API_BASE}/ai/voice`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      command,
      currentMonthYear,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (data?.requiresApiKey) {
      throw new GeminiKeyRequiredError(
        data?.message || 'Please enter your Gemini API key to use Voice Control.'
      );
    }
    throw new Error(data?.message || 'Voice command failed.');
  }

  return {
    reply: data.reply || 'Done.',
    actionsExecuted: Array.isArray(data.actionsExecuted) ? data.actionsExecuted : [],
    dataChanged: Boolean(data.dataChanged),
    categoriesChanged: Boolean(data.categoriesChanged),
  };
}
