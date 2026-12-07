import { FilmDto, ScheduleDto } from '../films/dto/films.dto';
import { CreateOrderDto, OrderResponseDto } from '../order/dto/order.dto';
import { FilmsRepository, FilmWithSchedule } from './films.repository';

export abstract class AppRepository implements FilmsRepository {
  abstract findAll(): Promise<FilmDto[]>;

  abstract findSchedule(filmId: string): Promise<ScheduleDto[]>;

  abstract createOrder(order: CreateOrderDto): Promise<OrderResponseDto>;

  abstract findById(filmId: string): Promise<FilmWithSchedule | null>;
}
