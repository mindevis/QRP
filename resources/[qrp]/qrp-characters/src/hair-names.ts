const male = [
  "Лысый", "Ёжик", "Ирокез", "Хипстер", "Пробор", "Короткая", "Байкер", "Хвост", "Косички", "Зализанные",
  "Короткие назад", "Торчком", "Цезарь", "Рваные", "Дреды", "Длинные", "Кудри", "Сёрфер", "Короткий пробор", "Высокие виски",
  "Длинные зализанные", "Молодёжные", "Маллет", "Классические косички", "Пальмовые косички", "Молния", "Взбитые косички", "Зигзаг", "Улитка", "Хайтоп",
  "Назад", "Андеркат назад", "Андеркат вбок", "Ирокез шипами", "Мод", "Слоёный мод",
];

const female = [
  "Лысый", "Короткие", "Каре слоями", "Хвостики", "Хвост", "Коса-ирокез", "Косы", "Каре", "Ирокез", "Французский пучок",
  "Длинное каре", "Свободный хвост", "Пикси", "Чёлка", "Пучок", "Волнистое каре", "Пин-ап", "Косы сверху", "Прямые", "Длинные прямые",
  "Длинные кудри", "Объёмные", "Гладкие", "Асимметрия", "Кудрявый боб", "Два пучка", "Коса набок", "Мокрые", "Ретро", "Пышные",
  "Короткий боб", "Длинный хвост", "Распущенные", "Волны", "Зализ", "Каре с чёлкой", "Пучок высокий", "Локоны",
];

export function hiddenHair(sex: number, drawable: number) {
  if (sex === 1) return false;
  if (drawable === 23) return true;
  return drawable >= 37 && drawable <= 71;
}

export function hairName(sex: number, drawable: number) {
  const list = sex === 1 ? female : male;
  return list[drawable] ?? `Причёска ${drawable}`;
}

const titles: Record<string, string> = { brow: "Брови", beard: "Борода", freckles: "Веснушки" };

export function featureName(kind: string, sex: number, drawable: number) {
  if (kind === "hair") return hairName(sex, drawable);
  const title = titles[kind] ?? "Внешность";
  return `${title} ${drawable + 1}`;
}

export function gtaSlot(kind: string, sex: number, drawable: number) {
  const model = sex === 1 ? "mp_f_freemode_01" : "mp_m_freemode_01";
  const title = featureName(kind, sex, drawable);
  if (kind === "hair") {
    const list = (sex === 1 ? female : male).map((name, index) => `${index} ${name}`).join(", ");
    const detail = `GTA V, модель ${model}. Причёска — компонент 2 (Hair), drawable ${drawable}. Номера этого пола: ${list}. Сейчас открыт номер ${drawable}, в каталоге его имя «${title}». Это отдельная стрижка. Ёжик — только мужской номер 1. Назови открытый номер, не соседний.`;
    return { sex, drawable, title, detail };
  }
  const overlay = kind === "brow" ? "2 (Eyebrows, брови)" : kind === "beard" ? "1 (Facial hair, борода)" : "9 (Moles/Freckles, родинки и веснушки)";
  const detail = `GTA V, модель ${model}. Head overlay ${overlay}, index ${drawable}. В каталоге у этого индекса имя «${title}». На фото именно этот индекс, не соседний.`;
  return { sex, drawable, title, detail };
}

export const namedHairCount = { male: male.length, female: female.length };
