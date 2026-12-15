export const fathers = ["Бенджамин", "Дэниел", "Джошуа", "Ной", "Андре", "Джоан", "Алекс", "Исаак", "Эван", "Итон", "Винсент", "Анжел", "Диего", "Адриан", "Габриель", "Майкл", "Сантьяго", "Кевин", "Луис", "Самюэль", "Энтони", "Клод", "Нико", "Джон"];
export const mothers = ["Ханна", "Обри", "Жасмин", "Жизель", "Амелия", "Изабелла", "Зои", "Ава", "Камилла", "Вайолет", "София", "Эвелин", "Николь", "Эшли", "Грейс", "Брианна", "Натали", "Оливия", "Элизабет", "Шарлотта", "Эмма", "Мисти"];
export const fatherIds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 42, 43, 44];
export const motherIds = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 45];
export const features = ["Ширина носа", "Высота носа", "Длина кончика носа", "Профиль носа", "Высота кончика носа", "Искревление переносицы", "Высота бровей", "Глубина бровей", "Высота скул", "Ширина скул", "Глубина щек", "Размер глаз", "Толщина губ", "Ширина челюсти", "Форма челюсти", "Высота подбородка", "Глубина подбородка", "Ширина подбородка", "Форма подбородка", "Обхват шеи"];

export type FaceTune = { father: number; mother: number; shape: number; eye: number; features: number[] };

function clamp(value: unknown, min: number, max: number, fallback: number) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

export function blankFace(): FaceTune {
  return { father: 0, mother: 21, shape: 50, eye: 0, features: Array.from({ length: 20 }, () => 0) };
}

function field(row: Record<string, unknown>, keys: string[]) {
  return keys.map((key) => row[key]).find((value) => value != null);
}

function parentId(value: unknown, ids: number[], names: string[], fallback: number) {
  if (typeof value === "string") {
    const text = value.trim().toLowerCase();
    const named = names.findIndex((name) => text.includes(name.toLowerCase()));
    if (named >= 0) return ids[named];
  }
  const number = Number(value);
  if (ids.includes(number)) return number;
  if (Number.isInteger(number) && number >= 0 && number < ids.length) return ids[number];
  return fallback;
}

function featureList(value: unknown) {
  const source = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[^\d.-]+/).filter((item) => item && item !== "-" && item !== ".") : [];
  return Array.from({ length: 20 }, (_, index) => clamp(source[index], -100, 100, 0));
}

export function readFace(value: unknown): FaceTune | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const row = value as Record<string, unknown>;
  const father = field(row, ["father", "dad", "отец"]);
  const mother = field(row, ["mother", "mom", "мать"]);
  const shape = field(row, ["shape", "mix", "similarity", "схожесть"]);
  const eye = field(row, ["eye", "eyeColor", "eyes", "глаза"]);
  const traits = field(row, ["features", "face", "traits", "черты"]);
  if (father == null && mother == null && shape == null && eye == null && traits == null) return null;
  return {
    father: parentId(father, fatherIds, fathers, 0),
    mother: parentId(mother, motherIds, mothers, 21),
    shape: clamp(shape, 0, 100, 50),
    eye: clamp(eye, 0, 31, 0),
    features: featureList(traits),
  };
}

function shiftFace(face: FaceTune): FaceTune {
  return {
    father: face.father,
    mother: face.mother,
    shape: clamp(face.shape + 12, 0, 100, face.shape),
    eye: (face.eye + 4) % 32,
    features: face.features.map((value, index) => clamp(value + (index % 2 === 0 ? 6 : -6), -100, 100, 0)),
  };
}

export function readFacePair(value: unknown) {
  const row = value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
  const list = Array.isArray(value) ? value : [];
  const male = readFace(row.male ?? row.мужчина ?? list[0]);
  const female = readFace(row.female ?? row.женщина ?? list[1]);
  if (!male && !female) return null;
  return { male: male ?? shiftFace(female as FaceTune), female: female ?? shiftFace(male as FaceTune) };
}
