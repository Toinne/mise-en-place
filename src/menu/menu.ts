import { MENU, type MenuItem } from "./menu.data.js";

export function getMenu(): MenuItem[] {
  return MENU;
}

export function findItem(id: string): MenuItem | undefined {
  return MENU.find((item) => item.id === id);
}
