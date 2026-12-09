import { Test, TestingModule } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';
import { FilmsResponseDto, ScheduleResponseDto } from './dto/films.dto';

describe('FilmsController', () => {
  let controller: FilmsController;

  const filmsService = {
    findAll: jest.fn(),
    findSchedule: jest.fn(),
  };

  const filmsResponse: FilmsResponseDto = {
    total: 1,
    items: [
      {
        id: 'film-1',
        rating: 8.5,
        director: 'Test Director',
        tags: ['Drama'],
        title: 'Test Film',
        about: 'Test about',
        description: 'Test description',
        image: '/image.jpg',
        cover: '/cover.jpg',
      },
    ],
  };

  const scheduleResponse: ScheduleResponseDto = {
    total: 1,
    items: [
      {
        id: 'session-1',
        daytime: '2026-12-10T18:00:00.000Z',
        hall: 1,
        rows: 10,
        seats: 12,
        price: 350,
        taken: ['1:2'],
      },
    ],
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [
        {
          provide: FilmsService,
          useValue: filmsService,
        },
      ],
    }).compile();

    controller = module.get<FilmsController>(FilmsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getFilms', () => {
    it('should return films from the service', async () => {
      filmsService.findAll.mockResolvedValue(filmsResponse);

      const result = await controller.getFilms();

      expect(result).toEqual(filmsResponse);
      expect(filmsService.findAll).toHaveBeenCalledTimes(1);
      expect(filmsService.findAll).toHaveBeenCalledWith();
    });

    it('should return an empty films list', async () => {
      const response: FilmsResponseDto = {
        total: 0,
        items: [],
      };

      filmsService.findAll.mockResolvedValue(response);

      expect(await controller.getFilms()).toEqual(response);
    });

    it('should propagate service errors', async () => {
      const error = new Error('Failed to load films');

      filmsService.findAll.mockRejectedValue(error);

      await expect(controller.getFilms()).rejects.toBe(error);
    });
  });

  describe('getFilmSchedule', () => {
    it('should return the schedule for the requested film', async () => {
      filmsService.findSchedule.mockResolvedValue(scheduleResponse);

      const result = await controller.getFilmSchedule('film-1');

      expect(result).toEqual(scheduleResponse);
      expect(filmsService.findSchedule).toHaveBeenCalledTimes(1);
      expect(filmsService.findSchedule).toHaveBeenCalledWith('film-1');
    });

    it('should return an empty schedule', async () => {
      const response: ScheduleResponseDto = {
        total: 0,
        items: [],
      };

      filmsService.findSchedule.mockResolvedValue(response);

      expect(await controller.getFilmSchedule('film-1')).toEqual(response);
      expect(filmsService.findSchedule).toHaveBeenCalledWith('film-1');
    });

    it('should propagate schedule service errors', async () => {
      const error = new Error('Failed to load schedule');

      filmsService.findSchedule.mockRejectedValue(error);

      await expect(controller.getFilmSchedule('film-1')).rejects.toBe(error);
    });
  });
});
