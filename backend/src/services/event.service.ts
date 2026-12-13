import { ConflictError, NotFoundError, ValidationError } from '../domain/errors';
import {
  CreateEventInput,
  EventEntity,
  EventSearchFilters,
  IEventRepository,
  UpdateEventInput,
} from '../domain/interfaces';

/** Business logic for event management, search, and seat capacity updates. */
export class EventService {
  constructor(private readonly eventRepo: IEventRepository) {}

  async createEvent(input: CreateEventInput): Promise<EventEntity> {
    const normalizedCode = input.eventCode.trim();
    const existing = await this.eventRepo.findByEventCode(normalizedCode);
    if (existing) {
      throw new ConflictError(`Event code "${normalizedCode}" already exists`);
    }

    return this.eventRepo.create({
      ...input,
      eventCode: normalizedCode,
      name: input.name.trim(),
      venue: input.venue.trim(),
      category: input.category.trim().toLowerCase(),
    });
  }

  async getUpcomingEvents(): Promise<EventEntity[]> {
    return this.eventRepo.findUpcoming(new Date());
  }

  async searchEvents(filters: EventSearchFilters): Promise<EventEntity[]> {
    return this.eventRepo.search(filters);
  }

  async updateEvent(id: string, input: UpdateEventInput): Promise<EventEntity> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    if (input.eventCode !== undefined) {
      const normalizedCode = input.eventCode.trim();
      const conflict = await this.eventRepo.findByEventCode(normalizedCode);
      if (conflict && conflict.id !== id) {
        throw new ConflictError(`Event code "${normalizedCode}" already exists`);
      }
      input.eventCode = normalizedCode;
    }

    return this.eventRepo.update(id, input);
  }

  async deleteEvent(id: string): Promise<void> {
    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }
    await this.eventRepo.delete(id);
  }

  async addSeats(id: string, seats: number): Promise<EventEntity> {
    if (!Number.isInteger(seats) || seats < 1) {
      throw new ValidationError('Seats to add must be a whole number of at least 1');
    }

    const existing = await this.eventRepo.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    return this.eventRepo.addSeats(id, seats);
  }
}
