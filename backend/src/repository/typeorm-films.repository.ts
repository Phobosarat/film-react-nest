import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { randomUUID } from 'node:crypto';

import { Film } from '../films/entities/film.entity';
import { Schedule } from '../films/entities/schedule.entity';

import { FilmDto, ScheduleDto } from '../films/dto/films.dto';

import {
  CreateOrderDto,
  OrderedTicketDto,
  OrderResponseDto,
} from '../order/dto/order.dto';

import { AppRepository } from './app.repository';
import { FilmWithSchedule } from './films.repository';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class TypeOrmFilmsRepository extends AppRepository {
  constructor(
    @InjectRepository(Film)
    private readonly filmRepository: Repository<Film>,

    @InjectRepository(Schedule)
    private readonly scheduleRepository: Repository<Schedule>,

    private readonly dataSource: DataSource,
  ) {
    super();
  }

  async findAll(): Promise<FilmDto[]> {
    return this.filmRepository.find();
  }

  async findById(filmId: string): Promise<FilmWithSchedule | null> {
    if (typeof filmId !== 'string' || !UUID_PATTERN.test(filmId)) {
      throw new BadRequestException('Некорректный идентификатор фильма');
    }

    return this.filmRepository.findOne({
      where: { id: filmId },
      relations: { schedule: true },
    });
  }

  async findSchedule(filmId: string): Promise<ScheduleDto[]> {
    if (typeof filmId !== 'string' || !UUID_PATTERN.test(filmId)) {
      throw new BadRequestException('Некорректный идентификатор фильма');
    }

    const schedules = await this.scheduleRepository.find({
      where: { filmId },
      order: { daytime: 'ASC' },
    });

    return schedules.map((session) => ({
      id: session.id,
      daytime: session.daytime,
      hall: session.hall,
      rows: session.rows,
      seats: session.seats,
      price: session.price,
      taken: session.taken,
    }));
  }

  async createOrder(order: CreateOrderDto): Promise<OrderResponseDto> {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Schedule);

      const bookedTickets: OrderedTicketDto[] = order.tickets.map((ticket) => ({
        ...ticket,
        id: randomUUID(),
      }));

      const sortedTickets = [...bookedTickets].sort((a, b) =>
        a.session.localeCompare(b.session),
      );

      for (const ticket of sortedTickets) {
        const session = await repository.findOne({
          where: {
            id: ticket.session,
            filmId: ticket.film,
          },
          lock: {
            mode: 'pessimistic_write',
          },
        });

        const seatKey = `${ticket.row}:${ticket.seat}`;

        if (!session || session.taken.includes(seatKey)) {
          throw new ConflictException('Место уже занято или не найдено');
        }

        session.taken = [...session.taken, seatKey];

        await repository.save(session);
      }

      return {
        total: bookedTickets.length,
        items: bookedTickets,
      };
    });
  }
}
