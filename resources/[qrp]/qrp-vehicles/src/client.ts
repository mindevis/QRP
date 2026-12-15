declare function onNet(event: string, callback: (payload: unknown) => void): void;
declare function PlayerPedId(): number;
declare function NetworkGetEntityFromNetworkId(netId: number): number;
declare function DoesEntityExist(entity: number): boolean;
declare function SetVehicleColours(vehicle: number, primary: number, secondary: number): void;
declare function SetVehicleDirtLevel(vehicle: number, level: number): void;
declare function SetVehicleOnGroundProperly(vehicle: number): void;
declare function SetPedIntoVehicle(ped: number, vehicle: number, seat: number): void;
declare function SetVehicleEngineOn(vehicle: number, on: boolean, instantly: boolean, disable: boolean): void;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function settle(netId: number, primary: number, secondary: number) {
  let vehicle = 0;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    vehicle = NetworkGetEntityFromNetworkId(netId);
    if (vehicle && DoesEntityExist(vehicle)) break;
    await wait(50);
    vehicle = 0;
  }
  if (!vehicle) return;
  SetVehicleOnGroundProperly(vehicle);
  SetVehicleColours(vehicle, primary, secondary);
  SetVehicleDirtLevel(vehicle, 0);
  SetPedIntoVehicle(PlayerPedId(), vehicle, -1);
  SetVehicleEngineOn(vehicle, true, true, false);
}

onNet("qrp-vehicles:ready", (payload: unknown) => {
  if (!payload || typeof payload !== "object") return;
  const row = payload as { netId?: unknown; primary?: unknown; secondary?: unknown };
  const netId = Number(row.netId);
  const primary = Number(row.primary);
  const secondary = Number(row.secondary);
  if (!Number.isInteger(netId) || netId <= 0 || !Number.isInteger(primary) || !Number.isInteger(secondary)) return;
  void settle(netId, primary, secondary);
});
