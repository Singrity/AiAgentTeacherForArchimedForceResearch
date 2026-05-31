const raw = $input.first().json;
let parsed;

try {
  // Сценарий 1: Вход уже распарсен (объект с reply и next_step)
  if (raw.reply !== undefined && raw.next_step !== undefined && raw.mode !== undefined) {
    parsed = raw;
  }
  // Сценарий 2: Есть raw.text с JSON-строкой (например, от LLM с markdown)
  else if (raw.text) {
    const jsonMatch = raw.text.match(/\{[\s\S]*\}/);
    const cleanStr = jsonMatch ? jsonMatch[0] : raw.text;
    parsed = JSON.parse(cleanStr);
  }
  // Сценарий 3: raw сам по себе JSON-строка
  else if (typeof raw === 'string') {
    parsed = JSON.parse(raw);
  }
  // Fallback: если ничего не подошло
  else {
    parsed = { reply: '', next_step: 1 };
  }
} catch (e) {
  // Fallback при любой ошибке парсинга
  parsed = {
    reply: raw.reply || raw.text || "Произошла ошибка. Попробуйте ещё раз.",
    next_step: 1
  };
}

// Валидация next_step
const validSteps = [1,2,3,4,5,6,7];
const nextStep = validSteps.includes(parsed.next_step) ? parsed.next_step : 1;

return [{
  json: {
    reply: parsed.reply?.trim() || "Пустой ответ",
    next_step: nextStep,
    step_marker: `__STEP_MARKER__:${nextStep}`,
    mode: `__MODE_MARKER__:${parsed.mode}`,
    mode_prompt: `__MODE_PROMPT_MARKER__:${parsed.mode_prompt}`,
  }
}];
