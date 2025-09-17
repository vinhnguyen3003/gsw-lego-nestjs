export interface OrderCreatedEvent {
  email: string;
  orderId: string;
}

export interface OrderUpdatedEvent extends OrderCreatedEvent {}
