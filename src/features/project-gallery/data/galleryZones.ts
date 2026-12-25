import type { ShopCategory } from "./categories";

export type GalleryZone = {
  id: ShopCategory;
  position: [number, number, number];
};

export const galleryZones: GalleryZone[] = [
  { id: "applications", position: [0, 0, 0] },
  { id: "mmd", position: [2, 0, -3] },
  { id: "games", position: [4, 0, -6] },
  { id: "libraries", position: [6, 0, -9] },
];

export function getGalleryZonePosition(id: ShopCategory): [number, number, number] {
  const zone = galleryZones.find((zone) => zone.id === id);

  if (!zone) {
    throw new Error(`Gallery zone not found: ${id}`);
  }

  return zone.position;
}

export function getGalleryZoneProgress(id: ShopCategory): number {
  const index = galleryZones.findIndex((zone) => zone.id === id);

  if (index === -1) {
    throw new Error(`Gallery zone not found: ${id}`);
  }

  return index / (galleryZones.length - 1);
}

export function getGalleryZoneId(progress: number): ShopCategory {
  const index = Math.round(
    Math.max(0, Math.min(1, progress)) * (galleryZones.length - 1),
  );

  return galleryZones[index].id;
}
