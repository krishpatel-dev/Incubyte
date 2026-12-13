export type Role = 'USER' | 'ADMIN';
export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface UserEntity {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
}

export interface EventEntity {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  posterUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface BookingEntity {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: Date;
  cancelledAt: Date | null;
  event?: Pick<EventEntity, 'id' | 'eventCode' | 'name' | 'venue' | 'category' | 'dateTime' | 'ticketPrice'>;
}

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
  role?: Role;
}

export interface CreateEventInput {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  posterUrl?: string | null;
}

export type UpdateEventInput = Partial<CreateEventInput>;

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: Date;
  endDate?: Date;
  minPrice?: number;
  maxPrice?: number;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<UserEntity | null>;
  findById(id: string): Promise<UserEntity | null>;
  create(data: CreateUserInput): Promise<UserEntity>;
}

export interface IEventRepository {
  findById(id: string): Promise<EventEntity | null>;
  findByEventCode(eventCode: string): Promise<EventEntity | null>;
  findUpcoming(now: Date): Promise<EventEntity[]>;
  search(filters: EventSearchFilters): Promise<EventEntity[]>;
  create(data: CreateEventInput): Promise<EventEntity>;
  update(id: string, data: UpdateEventInput): Promise<EventEntity>;
  delete(id: string): Promise<void>;
  addSeats(id: string, seats: number): Promise<EventEntity>;
}

export interface IBookingRepository {
  findByUserId(userId: string): Promise<BookingEntity[]>;
  findById(id: string): Promise<BookingEntity | null>;
  createBookingAtomic(params: {
    userId: string;
    eventId: string;
    tickets: number;
    now: Date;
  }): Promise<BookingEntity>;
  cancelBookingAtomic(params: {
    bookingId: string;
    userId: string;
    now: Date;
  }): Promise<BookingEntity>;
}
