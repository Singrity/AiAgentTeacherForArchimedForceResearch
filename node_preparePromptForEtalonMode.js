const input = $input.first().json;



const newScenarioPrefix = 
  `РЕЖИМ: ЭТАЛОННЫЙ ОТВЕТ
  Выведи эталонный ответ, который ты ждешь от ученика на текущем шаге
  Укажи текущий шаг
  Не меняй текущий режим
  Не меняй текущий шаг
` ;



return [{
  json: {
    ...input,
    mode: input.mode,                 
    mode_prompt: newScenarioPrefix,
    step_prompt: input.step_prompt, 
    
  }
}];
