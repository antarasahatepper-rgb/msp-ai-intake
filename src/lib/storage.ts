import type { SubmittedTicket, DispatcherFilterState } from '../types';
import { DEFAULT_FILTERS } from './filterTickets';

const TICKETS_KEY = 'msp_ai_intake_tickets';
const DISPATCHER_KEY = 'msp_ai_dispatcher_filters';

export function loadTickets(): SubmittedTicket[] {
  try {
    const raw = localStorage.getItem(TICKETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTickets(tickets: SubmittedTicket[]): void {
  try {
    localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  } catch {
    // storage full or unavailable
  }
}

export function clearTickets(): void {
  localStorage.removeItem(TICKETS_KEY);
}

export function loadDispatcherFilters(): DispatcherFilterState {
  try {
    const raw = localStorage.getItem(DISPATCHER_KEY);
    return raw ? { ...DEFAULT_FILTERS, ...JSON.parse(raw) } : DEFAULT_FILTERS;
  } catch {
    return DEFAULT_FILTERS;
  }
}

export function saveDispatcherFilters(state: DispatcherFilterState): void {
  try {
    localStorage.setItem(DISPATCHER_KEY, JSON.stringify(state));
  } catch {
    // storage full or unavailable
  }
}

export function clearDispatcherFilters(): void {
  localStorage.removeItem(DISPATCHER_KEY);
}
