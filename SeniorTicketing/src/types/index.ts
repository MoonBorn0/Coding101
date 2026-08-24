export interface Event {
  id: number;
  name: string;
  total_tickets: number;
  available_tickets: number;
  created_at: Date;
}

export interface Ticket {
  id: number;
  event_id: number;
  user_id: number;
  purchase_date: Date;
}

export interface BuyTicketDTO {
  event_id: number;
  user_id: number;
}
