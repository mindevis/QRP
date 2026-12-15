import { blankFace, readFace, type FaceTune } from "./face";

declare function SetPedHeadBlendData(ped: number, shapeFirst: number, shapeSecond: number, shapeThird: number, skinFirst: number, skinSecond: number, skinThird: number, shapeMix: number, skinMix: number, thirdMix: number, isParent: boolean): void;
declare function SetPedFaceFeature(ped: number, index: number, scale: number): void;
declare function SetPedEyeColor(ped: number, index: number): void;

const faces: Record<0 | 1, FaceTune> = { 0: blankFace(), 1: blankFace() };

function store(sex: 0 | 1, value: unknown) {
  const face = readFace(value);
  if (face) faces[sex] = face;
}

export function rememberBoothLook(payload: unknown) {
  if (!payload || typeof payload !== "object") return;
  const row = payload as { sex?: unknown; face?: unknown; male?: unknown; female?: unknown };
  if (row.male || row.female) {
    store(0, row.male);
    store(1, row.female);
    return;
  }
  store(row.sex === 1 ? 1 : 0, row.face);
}

export function clearBoothFaces() {
  faces[0] = blankFace();
  faces[1] = blankFace();
}

export function applyBoothFace(ped: number, sex: number) {
  const face = faces[sex === 1 ? 1 : 0];
  const mix = face.shape / 100;
  SetPedHeadBlendData(ped, face.father, face.mother, 0, face.father, face.mother, 0, mix, mix, 0, false);
  face.features.forEach((feature, index) => SetPedFaceFeature(ped, index, feature / 100));
  SetPedEyeColor(ped, face.eye);
}
