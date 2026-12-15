import { interiorRows, type InteriorRow } from "./catalog";

export type RoomCard = {
  id: string;
  name: string;
  tab: string;
  place: string;
  open: boolean;
  image: string;
};

export function roomById(id: unknown) {
  return typeof id === "string" ? interiorRows.find((room) => room.id === id) ?? null : null;
}

export function roomCards(): RoomCard[] {
  return interiorRows.map((room) => ({
    id: room.id,
    name: room.name,
    tab: room.tab,
    place: room.place,
    open: true,
    image: "",
  }));
}

export function roomTarget(id: unknown) {
  const room = roomById(id);
  if (!room) return null;
  return { id: room.id, open: true, x: room.x, y: room.y, z: room.z, h: room.h, ipl: room.ipl };
}

export function editorTarget(id: unknown) {
  const room = roomById(id) ?? roomById("michael");
  return room ? roomTarget(room.id) : null;
}

export function interiorCards() {
  return roomCards();
}

export function interiorById(id: unknown) {
  return roomCards().find((room) => room.id === id) ?? roomCards()[0];
}

export type { InteriorRow };
