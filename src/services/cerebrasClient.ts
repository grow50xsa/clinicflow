const CEREBRAS_BASE_URL = 'https://api.cerebras.ai/v1';
const DEFAULT_CEREBRAS_MODEL = 'llama3.3-70b';

export const isCerebrasConfigured = () => Boolean(import.meta.env.VITE_CEREBRAS_API_KEY);

interface GenerateCampaignCopyInput {
  targetTreatment: string;
  audienceNuance: string;
  regulatoryRegion: string;
  mode: 'refine-tone' | 'sms' | 'social-post';
  socialNetwork?: 'Twitter' | 'Instagram' | 'TikTok' | 'Snapchat' | 'Facebook';
  existingCopy: string;
}

export async function generateCampaignCopy({
  targetTreatment,
  audienceNuance,
  regulatoryRegion,
  mode,
  socialNetwork,
  existingCopy
}: GenerateCampaignCopyInput) {
  const apiKey = import.meta.env.VITE_CEREBRAS_API_KEY;
  const model = import.meta.env.VITE_CEREBRAS_MODEL || DEFAULT_CEREBRAS_MODEL;

  if (!apiKey) {
    throw new Error('Cerebras API key is not configured.');
  }

  const systemPrompt = [
    'You are ClinicFlow, an assistant for Saudi private clinics.',
    'Create compliant, patient-friendly marketing copy for clinic staff to review before publishing.',
    'Avoid diagnosis claims, guaranteed outcomes, unsafe medical promises, and pressure tactics.',
    'Keep the copy practical for reception, nurses, doctors, and accounts teams.'
  ].join(' ');

  let taskPrompt = '';
  if (mode === 'sms') {
    taskPrompt = 'Generate a short SMS or WhatsApp variant under 280 characters.';
  } else if (mode === 'social-post') {
    taskPrompt = `Create a highly engaging post optimized for ${socialNetwork}. Use the appropriate tone, length, and include relevant hashtags or emojis typically found on ${socialNetwork}. Ensure clinical safety.`;
  } else {
    taskPrompt = 'Refine the campaign copy with a safer, warmer clinical tone and clearer next action.';
  }

  const response = await fetch(`${CEREBRAS_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: [
            taskPrompt,
            `Target treatment: ${targetTreatment}`,
            `Audience nuance: ${audienceNuance}`,
            `Regulatory region: ${regulatoryRegion}`,
            'Current draft:',
            existingCopy
          ].join('\n')
        }
      ],
      temperature: 0.4,
      max_completion_tokens: mode === 'sms' ? 180 : 420
    })
  });

  if (!response.ok) {
    const details = await response.text();
    if (response.status === 404 && details.includes('Model')) {
      throw new Error(`Cerebras model "${model}" is not available. Try using "llama3.3-70b".`);
    }
    if (response.status === 429) {
      throw new Error('Cerebras rate limit reached. Please wait a moment or try again later.');
    }
    throw new Error(`Cerebras request failed (${response.status}): ${details}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('Cerebras returned an empty response.');
  }

  return content.trim();
}
