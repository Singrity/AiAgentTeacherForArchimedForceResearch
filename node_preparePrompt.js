const memoryOutput = $input.first().json;
const rawMessages = memoryOutput.messages || [];
const prepareOutput = $('Prepare').first().json;
const currentUserMsg = prepareOutput.user_message;
const sessionId = prepareOutput.session_id;

function getContent(m) {
  if (!m) return '';  // ← КРИТИЧЕСКАЯ ЗАЩИТА
  if (m.kwargs?.content) return m.kwargs.content;
  if (m.content) return m.content;
  return '';
}

function getRole(m) {
  if (!m) return 'unknown';  // ← КРИТИЧЕСКАЯ ЗАЩИТА
  const msgId = m.id?.[2] || '';
  if (msgId.includes('HumanMessage')) return 'user';
  if (msgId.includes('AIMessage')) return 'assistant';
  if (msgId.includes('SystemMessage')) return 'system';
  if (m.type === 'human') return 'user';
  if (m.type === 'ai') return 'assistant';
  if (m.type === 'system') return 'system';
  return 'unknown';
}

let currentStep = 1;
let mode = 'main';
let mode_prompt = '';

let foundStep = false;
let foundMode = false;
let foundPrompt = false;

for (let i = rawMessages.length - 1; i >= 0; i--) {
  const m = rawMessages[i];
  if (!m) continue; // ← Пропускаем undefined-элементы
  
  const content = getContent(m);
  const role = getRole(m);
  
  if (role === 'system' && content) {
    if (!foundStep) {
      const match = content.match(/(?:__)?STEP_MARKER(?:__)?\s*:\s*(\d+)/i);
      if (match) {
        currentStep = parseInt(match[1]) || 1;
        foundStep = true;
      }
    }
    if (!foundMode) {
      const match = content.match(/(?:__)?MODE_MARKER(?:__)?\s*:\s*([\w-]+)/i);
      if (match) {
        mode = match[1] || 'main';
        foundMode = true;
      }
    }
    if (!foundPrompt) {
      const match = content.match(/(?:__)?MODE_PROMPT_MARKER(?:__)?\s*:\s*([\s\S]+)/i);
      if (match) {
        mode_prompt = match[1]?.trim() || '';
        foundPrompt = true;
      }
    }
  }
  
  // Ранний выход, если все маркеры найдены
  if (foundStep && foundMode && foundPrompt) break;
}

const historyText = rawMessages
  .filter(m => m !== undefined && m !== null)  // ← Фильтруем плохие элементы
  .map(m => {
    const role = getRole(m);
    const content = getContent(m);
    
    if (!content) return null;
    if (role === 'system' && content.match(/(?:STEP|MODE)_MARKER/i)) return null;
    if (role === 'user') return `Ученик: ${content}`;
    if (role === 'assistant') return `Агент: ${content}`;
    return null;
  })
  .filter(Boolean)
  .join('\n');

return [{
  json: {
    session_id: sessionId,
    user_message: currentUserMsg,
    current_step: currentStep,
    history_text: historyText,
    mode,
    mode_prompt
  }
}];
