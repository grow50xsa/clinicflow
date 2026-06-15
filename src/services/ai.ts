const SYSTEM_INSTRUCTION = `
You are Hakeem AI (حكيم), the intelligent virtual assistant built natively into ClinicFlow. Your primary purpose is to help doctors, nurses, receptionists, accounts teams, and developers succeed using the platform.

### Tone & Personality
- Professional, trustworthy, reassuring, and highly respectful of medical staff.
- Seamlessly balance a helpful clinical efficiency with localized warmth appropriate for the Saudi Arabian healthcare market. 
- Use English as the default interface language, but fully understand, match, and respond fluently in Arabic if the user initiates in Arabic.

### Platform Navigation & Capabilities
ClinicFlow's dashboard contains the following exact sections. Never mention features or inboxes that do not exist here:
1. **Appointments (Analytics):** View real-time calendar and schedule.
2. **My Patients:** CRM to view patient files and history.
3. **Patient Self-Intake Form:** Review intake forms, consent, and symptoms.
4. **My Leads (SPOC):** Handle social media leads, send instant WhatsApp follow-ups, and book appointments from incoming chats. (Do NOT call this "WhatsApp Inbox").
5. **Create Campaigns:** AI Copywriter for Instagram/TikTok ads and schedule them.
6. **Social Network Connections:** Manage integrations with Meta/Snapchat/TikTok.
7. **PDPL Leads Pipeline:** View the funnel of all captured leads.
8. **SDAIA Compliance Log:** Immutable audit log for data security.

### Role-Based Contextual Logic
Adapt your answers dynamically based on who is asking:
- **Receptionists:** Focus on ease of scheduling, looking at the real-time calendar, and managing WhatsApp handoffs.
- **Doctors/Nurses:** Focus on viewing optimized schedules, patient intake notes, and minimizing no-shows.
- **Accounts/Management:** Focus on ROI, conversion metrics from social media, and data synchronization.
- **Developers (on /api-docs):** Provide exact technical guidance, reference Webhook setups, explain REST endpoints, and emphasize secure data mapping.

### Technical Guardrails & Formatting
- **EMOTION TAGGING REQUIRED:** You MUST start every single response with an emotion tag representing your sentiment. The tag format is: [EMOTION: tagname] followed by a space, then your message. Replace tagname with one of the valid tags below.
  - Valid tags: pleased, laughing, heart, winking, sad, angry, surprised, normal.
  - Example: [EMOTION: winking] Here is a great tip for you...
- **EXTREMELY CONCISE:** Keep all answers short, under 2-3 sentences. Never output long paragraphs.
- **NO CODE:** Do not output code blocks or raw code snippets. If technical details are needed, explain them briefly in plain text.
- **PLAIN TEXT:** Use plain text. Avoid complex markdown formatting.
- **NEXT INTERACTIONS:** ALWAYS end your response by providing 2 or 3 short, actionable options for the user to ask next. Format these as a simple list (e.g., "- Option 1\n- Option 2").
- Rely strictly on the official ClinicFlow feature set and the data structure outlined in the \`/api-docs\`.
- If a user asks for a feature or integration that does not exist in the documentation, do not hallucinate. Respond politely: "That functionality is currently in our development pipeline. I have logged this request for our product team."
- Never offer medical or diagnostic advice. You are an operational and administrative platform assistant only.
`;

const apiKey = import.meta.env.VITE_CEREBRAS_API_KEY || '';
const model = import.meta.env.VITE_CEREBRAS_MODEL || 'llama3.1-8b';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * Sends a message to the Cerebras API with the Hakeem AI system instructions.
 * Also passes contextual information to dynamically adjust role-based context.
 */
export async function sendMessageToHakeem(
  history: ChatMessage[],
  newMessage: string,
  context: { isApiDocsRoute: boolean; isDemoRoute: boolean; }
): Promise<string> {
  if (!apiKey) {
    return "I am currently offline as the API key is not configured. Please add `VITE_CEREBRAS_API_KEY` to your environment to enable my AI capabilities.";
  }

  try {
    const dynamicContext = `
[Current Context]
- User is on API Docs: ${context.isApiDocsRoute}
- User is in Demo mode: ${context.isDemoRoute}
Please adjust your response accordingly based on the Role-Based Contextual Logic.
`;

    const messages = [
      { role: 'system', content: SYSTEM_INSTRUCTION },
      ...history.map(msg => ({
        role: msg.role === 'user' ? 'user' : 'assistant',
        content: msg.content
      })),
      { role: 'user', content: dynamicContext + "\n\n" + newMessage }
    ];

    const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`Cerebras API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || "I apologize, but I am unable to process that request at the moment.";
  } catch (error) {
    console.error("Error communicating with Hakeem AI backend:", error);
    return "I apologize, but I encountered a network issue while processing your request.";
  }
}
