import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EventService } from '../../src/services/event.service';
import { EventEntity, IEventRepository } from '../../src/domain/interfaces';
import { ConflictError, NotFoundError, ValidationError } from '../../src/domain/errors';

describe('EventService', () => {
  let eventRepo: IEventRepository;
  let eventService: EventService;

  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const sampleEvent: EventEntity = {
    id: 'evt-1',
    eventCode: 'CONF-2026',
    name: 'Craft Conf',
    venue: 'Ahmedabad Convention Center',
    category: 'conference',
    dateTime: futureDate,
    ticketPrice: 49.99,
    seatsAvailable: 100,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    eventRepo = {
      findById: vi.fn(),
      findByEventCode: vi.fn(),
      findUpcoming: vi.fn(),
      search: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      addSeats: vi.fn(),
    };
    eventService = new EventService(eventRepo);
  });

  describe('createEvent', () => {
    it('creates an event when eventCode is unique', async () => {
      vi.mocked(eventRepo.findByEventCode).mockResolvedValue(null);
      vi.mocked(eventRepo.create).mockResolvedValue(sampleEvent);

      const created = await eventService.createEvent({
        eventCode: 'CONF-2026',
        name: 'Craft Conf',
        venue: 'Ahmedabad Convention Center',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 49.99,
        seatsAvailable: 100,
      });

      expect(created).toEqual(sampleEvent);
      expect(eventRepo.create).toHaveBeenCalledTimes(1);
    });

    it('throws ConflictError when eventCode already exists', async () => {
      vi.mocked(eventRepo.findByEventCode).mockResolvedValue(sampleEvent);

      await expect(
        eventService.createEvent({
          eventCode: 'CONF-2026',
          name: 'Duplicate',
          venue: 'Elsewhere',
          category: 'conference',
          dateTime: futureDate,
          ticketPrice: 20,
          seatsAvailable: 10,
        }),
      ).rejects.toThrow(ConflictError);

      expect(eventRepo.create).not.toHaveBeenCalled();
    });
  });

  describe('updateEvent', () => {
    it('throws NotFoundError when event does not exist', async () => {
      vi.mocked(eventRepo.findById).mockResolvedValue(null);

      await expect(eventService.updateEvent('missing', { name: 'New' })).rejects.toThrow(
        NotFoundError,
      );
    });

    it('throws ConflictError when updating eventCode to one used by another event', async () => {
      vi.mocked(eventRepo.findById).mockResolvedValue(sampleEvent);
      vi.mocked(eventRepo.findByEventCode).mockResolvedValue({
        ...sampleEvent,
        id: 'evt-2',
        eventCode: 'OTHER-2026',
      });

      await expect(
        eventService.updateEvent('evt-1', { eventCode: 'OTHER-2026' }),
      ).rejects.toThrow(ConflictError);
    });

    it('allows updating an event while keeping its own eventCode', async () => {
      vi.mocked(eventRepo.findById).mockResolvedValue(sampleEvent);
      vi.mocked(eventRepo.findByEventCode).mockResolvedValue(sampleEvent);
      vi.mocked(eventRepo.update).mockResolvedValue({ ...sampleEvent, name: 'Craft Conf v2' });

      const updated = await eventService.updateEvent('evt-1', {
        eventCode: 'CONF-2026',
        name: 'Craft Conf v2',
      });

      expect(updated.name).toBe('Craft Conf v2');
    });
  });

  describe('deleteEvent', () => {
    it('deletes an existing event and throws NotFoundError if missing', async () => {
      vi.mocked(eventRepo.findById).mockResolvedValueOnce(sampleEvent).mockResolvedValueOnce(null);
      vi.mocked(eventRepo.delete).mockResolvedValue();

      await eventService.deleteEvent('evt-1');
      expect(eventRepo.delete).toHaveBeenCalledWith('evt-1');

      await expect(eventService.deleteEvent('missing')).rejects.toThrow(NotFoundError);
    });
  });

  describe('addSeats', () => {
    it('adds seats when count is a whole number >= 1', async () => {
      vi.mocked(eventRepo.findById).mockResolvedValue(sampleEvent);
      vi.mocked(eventRepo.addSeats).mockResolvedValue({ ...sampleEvent, seatsAvailable: 150 });

      const updated = await eventService.addSeats('evt-1', 50);
      expect(updated.seatsAvailable).toBe(150);
      expect(eventRepo.addSeats).toHaveBeenCalledWith('evt-1', 50);
    });

    it('rejects zero, negative, or fractional seat counts with ValidationError', async () => {
      await expect(eventService.addSeats('evt-1', 0)).rejects.toThrow(ValidationError);
      await expect(eventService.addSeats('evt-1', -5)).rejects.toThrow(ValidationError);
      await expect(eventService.addSeats('evt-1', 2.5)).rejects.toThrow(ValidationError);
    });
  });

  describe('list & search', () => {
    it('delegates upcoming events query with current timestamp', async () => {
      vi.mocked(eventRepo.findUpcoming).mockResolvedValue([sampleEvent]);
      const res = await eventService.getUpcomingEvents();
      expect(res).toEqual([sampleEvent]);
      expect(eventRepo.findUpcoming).toHaveBeenCalledWith(expect.any(Date));
    });

    it('delegates search filters to repository', async () => {
      vi.mocked(eventRepo.search).mockResolvedValue([sampleEvent]);
      const res = await eventService.searchEvents({ category: 'conference', maxPrice: 100 });
      expect(res).toEqual([sampleEvent]);
      expect(eventRepo.search).toHaveBeenCalledWith({ category: 'conference', maxPrice: 100 });
    });
  });
});
