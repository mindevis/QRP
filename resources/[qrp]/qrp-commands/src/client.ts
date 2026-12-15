declare function onNet(event: string, callback: (payload: unknown) => void): void;
declare function emitNet(event: string, payload: unknown): void;
declare function RegisterCommand(name: string, handler: (source: number, args: unknown, raw: string) => void, restricted: boolean): void;
declare function PlayerPedId(): number;
declare function RequestCollisionAtCoord(x: number, y: number, z: number): void;
declare function SetPedCoordsKeepVehicle(ped: number, x: number, y: number, z: number): void;

function move(x: number, y: number, z: number) {
  const ped = PlayerPedId();
  RequestCollisionAtCoord(x, y, z);
  SetPedCoordsKeepVehicle(ped, x, y, z);
}

onNet("qrp-commands:tp", (payload: unknown) => {
  if (!payload || typeof payload !== "object") return;
  const spot = payload as { x?: unknown; y?: unknown; z?: unknown };
  const x = Number(spot.x);
  const y = Number(spot.y);
  const z = Number(spot.z);
  if (![x, y, z].every(Number.isFinite)) return;
  move(x, y, z);
  setTimeout(() => move(x, y, z), 500);
});

RegisterCommand("tp", (_source, args, raw) => {
  const text = typeof raw === "string" && raw.trim() ? raw : args;
  emitNet("qrp-commands:ask", text);
}, false);
