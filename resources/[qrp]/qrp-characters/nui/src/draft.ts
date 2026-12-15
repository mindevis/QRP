import { agingFromAge, agingCount, blemishCount, blushCount, chestCount, complexionCount, freckleCount, lipstickCount, makeupCount, sunCount, type Look } from "../../src/look";
import { fatherIds, motherIds } from "./data";

export type Draft = {
  sex: number;
  father: number;
  mother: number;
  shape: number;
  skin: number;
  age: number;
  weight: number;
  name: string;
  surname: string;
  page: number;
  sub: number;
  item: number;
  hair: number;
  hairColor: number;
  hairColor2: number;
  brow: number;
  browColor: number;
  browOpacity: number;
  beard: number;
  beardColor: number;
  beardOpacity: number;
  makeup: number;
  makeupColor: number;
  makeupOpacity: number;
  blush: number;
  blushColor: number;
  blushOpacity: number;
  lipstick: number;
  lipstickColor: number;
  lipstickOpacity: number;
  eyeColor: number;
  freckles: number;
  frecklesOpacity: number;
  blemishes: number;
  blemishesOpacity: number;
  complexion: number;
  complexionOpacity: number;
  sun: number;
  sunOpacity: number;
  chest: number;
  chestColor: number;
  chestOpacity: number;
  aging: number;
  agingOpacity: number;
  top: number;
  pants: number;
  shoes: number;
  features: number[];
};

export function fresh(): Draft {
  return {
    sex: 0, father: 0, mother: 0, shape: 50, skin: 50, age: 18, weight: 75, name: "", surname: "", page: 0, sub: 0, item: 0,
    hair: 0, hairColor: 0, hairColor2: 0, brow: 0, browColor: 0, browOpacity: 100,
    beard: 0, beardColor: 0, beardOpacity: 100, makeup: 0, makeupColor: 0, makeupOpacity: 100,
    blush: 0, blushColor: 0, blushOpacity: 0, lipstick: 0, lipstickColor: 0, lipstickOpacity: 0,
    eyeColor: 0, freckles: 0, frecklesOpacity: 0, blemishes: 0, blemishesOpacity: 0, complexion: 0, complexionOpacity: 0, sun: 0, sunOpacity: 0, chest: 0, chestColor: 0, chestOpacity: 0, aging: 0, agingOpacity: 0,
    top: 0, pants: 0, shoes: 0, features: Array.from({ length: 20 }, () => 0),
  };
}

export function seedDraft(state: Draft, look: Partial<Look>) {
  const span = (value: unknown, min: number, max: number, fallback: number) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, Math.round(number)));
  };
  if (look.sex === 0 || look.sex === 1) state.sex = look.sex;
  const father = fatherIds.indexOf(Number(look.father));
  const mother = motherIds.indexOf(Number(look.mother));
  if (father >= 0) state.father = father;
  if (mother >= 0) state.mother = mother;
  state.shape = span(look.shape, 0, 100, state.shape);
  state.skin = span(look.skin, 0, 100, state.shape);
  state.age = span(look.age, 18, 80, state.age);
  state.weight = span(look.weight, 45, 150, state.weight);
  state.hair = span(look.hair, 0, 200, 0);
  state.hairColor = span(look.hairColor, 0, 63, state.hairColor);
  state.hairColor2 = span(look.hairColor2, 0, 63, state.hairColor2);
  state.brow = span(look.brow, 0, 33, state.brow);
  state.browColor = span(look.browColor, 0, 63, state.browColor);
  state.browOpacity = span(look.browOpacity, 0, 100, state.browOpacity);
  state.beard = span(look.beard, 0, 73, state.beard);
  state.beardColor = span(look.beardColor, 0, 63, state.beardColor);
  state.beardOpacity = span(look.beardOpacity, 0, 100, state.beardOpacity);
  const kept = state.sex === 1;
  state.makeup = span(look.makeup, 0, makeupCount - 1, kept ? state.beard : 0);
  state.makeupColor = span(look.makeupColor, 0, 63, kept ? state.beardColor : 0);
  state.makeupOpacity = span(look.makeupOpacity, 0, 100, kept ? state.beardOpacity : 0);
  state.blush = span(look.blush, 0, blushCount - 1, 0);
  state.blushColor = span(look.blushColor, 0, 63, 0);
  state.blushOpacity = span(look.blushOpacity, 0, 100, 0);
  state.lipstick = span(look.lipstick, 0, lipstickCount - 1, 0);
  state.lipstickColor = span(look.lipstickColor, 0, 63, 0);
  state.lipstickOpacity = span(look.lipstickOpacity, 0, 100, 0);
  state.eyeColor = span(look.eyeColor, 0, 31, state.eyeColor);
  state.freckles = span(look.freckles, 0, freckleCount - 1, state.freckles);
  state.frecklesOpacity = span(look.frecklesOpacity, 0, 100, state.frecklesOpacity);
  state.blemishes = span(look.blemishes, 0, blemishCount - 1, 0);
  state.blemishesOpacity = span(look.blemishesOpacity, 0, 100, 0);
  state.complexion = span(look.complexion, 0, complexionCount - 1, 0);
  state.complexionOpacity = span(look.complexionOpacity, 0, 100, 0);
  state.sun = span(look.sun, 0, sunCount - 1, 0);
  state.sunOpacity = span(look.sunOpacity, 0, 100, 0);
  state.chest = span(look.chest, 0, chestCount - 1, 0);
  state.chestColor = span(look.chestColor, 0, 63, 0);
  state.chestOpacity = span(look.chestOpacity, 0, 100, 0);
  const preset = agingFromAge(state.age);
  state.aging = span(look.aging, 0, agingCount - 1, preset.aging);
  state.agingOpacity = span(look.agingOpacity, 0, 100, preset.opacity);
  if (Array.isArray(look.features)) state.features = state.features.map((value, index) => span(look.features?.[index], -100, 100, value));
}

export function draftLook(state: Draft): Look {
  return {
    sex: state.sex,
    father: fatherIds[state.father] ?? 0,
    mother: motherIds[state.mother] ?? 21,
    shape: state.shape,
    skin: state.skin,
    age: state.age,
    weight: state.weight,
    hair: state.hair,
    hairColor: state.hairColor,
    hairColor2: state.hairColor2,
    brow: state.brow,
    browColor: state.browColor,
    browOpacity: state.browOpacity,
    beard: state.beard,
    beardColor: state.beardColor,
    beardOpacity: state.beardOpacity,
    makeup: state.makeup,
    makeupColor: state.makeupColor,
    makeupOpacity: state.makeupOpacity,
    blush: state.blush,
    blushColor: state.blushColor,
    blushOpacity: state.blushOpacity,
    lipstick: state.lipstick,
    lipstickColor: state.lipstickColor,
    lipstickOpacity: state.lipstickOpacity,
    eyeColor: state.eyeColor,
    freckles: state.freckles,
    frecklesOpacity: state.frecklesOpacity,
    blemishes: state.blemishes,
    blemishesOpacity: state.blemishesOpacity,
    complexion: state.complexion,
    complexionOpacity: state.complexionOpacity,
    sun: state.sun,
    sunOpacity: state.sunOpacity,
    chest: state.chest,
    chestColor: state.chestColor,
    chestOpacity: state.chestOpacity,
    aging: state.aging,
    agingOpacity: state.agingOpacity,
    top: state.top,
    pants: state.pants,
    shoes: state.shoes,
    features: state.features.slice(),
  };
}
