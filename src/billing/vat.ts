import type { MenuItem } from "../menu/menu.data.js";

/** House VAT rules for the lab (simplified): food 12 %, drinks 21 %. */
export const VAT_RATES = {
  food: 0.12,
  drinks: 0.21,
};

export function vatRateFor(item: MenuItem): number {
  return item.category === "drinks" ? VAT_RATES.drinks : VAT_RATES.food;
}
