declare function onNet(event: string, callback: (payload: unknown) => void): void;
declare function PlayerPedId(): number;
declare function RequestIpl(name: string): void;
declare function RemoveIpl(name: string): void;
declare function SetEntityCoordsNoOffset(entity: number, x: number, y: number, z: number, xAxis: boolean, yAxis: boolean, zAxis: boolean): void;
declare function SetEntityHeading(entity: number, heading: number): void;
declare function RequestCollisionAtCoord(x: number, y: number, z: number): void;

const apartmentIpls = ["apa_v_mp_h_01_a", "apa_v_mp_h_03_a", "apa_v_mp_h_07_a", "apa_v_mp_h_08_a"];

function place(payload: unknown) {
  if (!payload || typeof payload !== "object") return;
  const spot = payload as { x?: unknown; y?: unknown; z?: unknown; h?: unknown; ipl?: unknown };
  const x = Number(spot.x);
  const y = Number(spot.y);
  const z = Number(spot.z);
  if (![x, y, z].every(Number.isFinite)) return;
  const ipl = typeof spot.ipl === "string" ? spot.ipl : "";
  if (ipl) {
    for (const name of apartmentIpls) {
      if (name !== ipl) RemoveIpl(name);
    }
    RequestIpl(ipl);
  }
  RequestCollisionAtCoord(x, y, z);
  const ped = PlayerPedId();
  SetEntityCoordsNoOffset(ped, x, y, z, false, false, false);
  SetEntityHeading(ped, Number(spot.h) || 0);
}

onNet("qrp-interiors:go", place);
