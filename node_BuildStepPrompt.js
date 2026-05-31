const input = $input.first().json;

// Функция: какие под-вопросы шага 5 уже отвечены в истории
function checkAnsweredQuestions(history) {
  const h = (history || '').toLowerCase();
  return {
    // Объём: ищем упоминание + зависимость, исключаем "не зависит"
    volume: /объём.*зависит|зависит.*объём|от объёма/.test(h) && !/не зависит.*объём/.test(h),
    // Масса: аналогично
    mass: /масс.*зависит|зависит.*масс|от массы/.test(h) && !/не зависит.*масс/.test(h),
    // Плотность
    density: /плотн.*зависит|зависит.*плотн|от плотности/.test(h) && !/не зависит.*плотн/.test(h),
    // Глубина: здесь ищем именно "не зависит"
    depth: /глубин.*не зависит|не зависит.*глубин|глубина.*не влияет|от глубины.*не/.test(h)
  };
}

const answered = checkAnsweredQuestions(input.history_text);

const stepConfig = {
  1: { 
    goal: "Назвать силу Архимеда", 
    keys: ["сила архимеда", "выталкивающая сила", "архимедова сила"],
    hint: "Эту силу открыл древнегреческий учёный Архимед",
    question: "Как называется сила, с которой жидкость действует на погружённое тело?"
  },
  2: { 
    goal: "Дать формулу измерения", 
    keys: [
      "f_выт", "fвыт", "f архимеда",
      "p_воздух", "pвоздух", "вес в воздухе",
      "p_вода", "pвода", "вес в воде", "p_жидкость",
      "разность показаний", "разница весов",
      "p_воздух − p_вода", "p_воздух - p_вода"
    ],
    hint: "F_выт = вес в воздухе минус вес в воде",
    question: "Как записать формулу связи силы Архимеда с показаниями динамометра?"
  },
  3: { 
    goal: "Посчитать F_выт по данным или видео", 
    keys: ["0,22", "0.22", "0,3", "0.3", "0,2", "0.2"],
    data: "Тело1: 0,66Н−0,44Н | Тело2: 0,9Н−0,6Н | Тело3: 1,9Н−1,7Н",
    video: "Опыт: https://disk.yandex.ru/i/j-YjPeSqZjb1cg",
    hint: "Посчитай: 0,66Н − 0,44Н = ? ИЛИ посмотри видео",
    question: "Найди силу Архимеда для Тела1: 0,66Н − 0,44Н = ?"
  },
  4: { 
    goal: "Заметить закономерность значений", 
    keys: ["одинаковым", "разным", "может быть", "зависит", "не всегда"],
    hint: "Сравни: 0,22 Н, 0,3 Н, 0,2 Н — они одинаковые или могут отличаться?",
    question: "Что замечаешь про значения силы для разных тел?"
  },
  5: { 
    goal: "Ответить на вопросы о зависимостях", 
    keys: ["объём", "масса", "плотность", "глубина", "зависит", "не зависит"],
    // Динамически формируем вопросы, исключая уже отвеченные
    getQuestions: (a) => {
      const qs = [];
      if (!a.volume) qs.push("1. Зависит ли сила от объёма?");
      if (!a.mass) qs.push("2. Зависит ли сила от массы?");
      if (!a.density) qs.push("3. Зависит ли сила от плотности?");
      if (!a.depth) qs.push("4. Зависит ли сила от глубины?");
      return qs.length > 0 ? qs.join('\n') : null;
    },
    videos: {
      volume: "Объём: https://disk.yandex.ru/i/BCOSdCBKYDc4Wg",
      mass: "Масса: https://rutube.ru/video/32cf92e8ca5c874d65adda0f2de3f2e4/?playlist=643524",
      density: "Плотность: https://rutube.ru/video/be7e6fb7fb205a7e7d62b3f20d1daa75/?playlist=643524",
      depth: "Глубина: https://disk.yandex.ru/i/5-1bvZ8nQKSJ-A"
    },
    hint: "Ответь на вопросы, используя данные или видео",
    question: "Ответь на вопросы о зависимостях (используй видео при необходимости)"
  },
  6: { 
    goal: "Сформулировать итоговый вывод", 
    keys: ["не зависит от глубины", "глубина не влияет", "одинаковая на любой глубине", "итоговый вывод"],
    hint: "Эталон: «Сила Архимеда не зависит от глубины погружения тела»",
    question: "Сформулируй итоговый вывод: от чего зависит сила Архимеда, а от чего — нет?"
  }
};

//  Логика перехода: если на шаге 5 все вопросы отвечены → переходим на шаг 6
let effectiveStep = input.current_step;
if (input.current_step === 5 && answered.volume && answered.mass && answered.density && answered.depth) {
  effectiveStep = 6;
}

const step = stepConfig[effectiveStep] || stepConfig[1];

// Динамически формируем вопросы (только для шага 5)
let questionsBlock = '';
if (step.getQuestions) {
  const qs = step.getQuestions(answered);
  if (qs) questionsBlock = `\n❓ ${qs}`;
  // Если вопросов не осталось — показываем подсказку перейти к выводу
  else if (effectiveStep === 5) {
    questionsBlock = `\nТы ответил на все вопросы! Теперь сформулируй итоговый вывод.`;
  }
}

// Формируем блоки: данные, видео, подсказки
const dataBlock = step.data ? `\n${step.data}` : '';
const videoBlock = step.video ? `\n${step.video}` : '';
const hintBlock = step.hint ? `\n${step.hint}` : '';

// Для шага 5: если есть конкретные видео по неотвеченным вопросам — добавляем их
let specificVideos = '';
if (effectiveStep === 5 && step.videos) {
  const vids = [];
  if (!answered.volume && step.videos.volume) vids.push(step.videos.volume);
  if (!answered.mass && step.videos.mass) vids.push(step.videos.mass);
  if (!answered.density && step.videos.density) vids.push(step.videos.density);
  if (!answered.depth && step.videos.depth) vids.push(step.videos.depth);
  if (vids.length > 0) specificVideos = `\n🎥 Видео для проверки: ${vids.join(' | ')}`;
}

return [{
  json: {
    ...input,
    current_step: effectiveStep,  // Передаём актуальный шаг дальше
    step_prompt: `
ШАГ ${effectiveStep}: ${step.goal}
Ключевые понятия (принимай синонимы): ${step.keys.join(', ')}${dataBlock}${videoBlock}${specificVideos}${questionsBlock}${hintBlock}
Вопрос ученику: "${step.question}"
Статус ответов: объём=${answered.volume}, масса=${answered.mass}, плотность=${answered.density}, глубина=${answered.depth}
    `.trim(),
    mode: input.mode,
    mode_prompt: input.mode_prompt
  }
}];
