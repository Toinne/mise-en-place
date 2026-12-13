import type { OrderLine } from "../orders/orders.js";

export interface Ticket {
  id: number;
  table: number;
  items: OrderLine[];
  createdAt: string;
}

let tickets: Ticket[] = [];
let nextId = 1;

export function resetKitchen(): void {
  tickets = [];
  nextId = 1;
}

export function addTicket(table: number, items: OrderLine[], now: Date = new Date()): Ticket {
  const ticket: Ticket = { id: nextId++, table, items, createdAt: now.toISOString() };
  tickets.push(ticket);
  return ticket;
}

/** Tickets waiting to be cooked, oldest first. */
export function listTickets(): Ticket[] {
  return [...tickets];
}

/** Take the oldest ticket off the queue (first in, first out). */
export function takeNextTicket(): Ticket | undefined {
  return tickets.shift();
}
