const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'https://monthlyex-api.onrender.com/api').replace(/\/+$/, '');
const TOKEN_KEY = 'kharcha_access_token';
const LEGACY_GEMINI_KEY_STORAGE = 'vessel_gemini_api_key';

export interface VoiceCommandResult {
  reply: string;
  actionsExecuted: string[];
  dataChanged: boolean;
  categoriesChanged: boolean;
}

export async function sendVoiceCommand(
  command: string,
  currentMonthYear: string
): Promise<VoiceCommandResult> {
  // Clean up any legacy browser-stored key so voice always uses server default / keyless MCP
  try {
    localStorage.removeItem(LEGACY_GEMINI_KEY_STORAGE);
  } catch {
    // Ignore storage errors
  }

  const token = localStorage.getItem(TOKEN_KEY);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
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
    throw new Error(data?.message || 'Voice command failed.');
  }

  return {
    reply: data.reply || 'Done.',
    actionsExecuted: Array.isArray(data.actionsExecuted) ? data.actionsExecuted : [],
    dataChanged: Boolean(data.dataChanged),
    categoriesChanged: Boolean(data.categoriesChanged),
  };
}
