import { FilmDto, ScheduleDto } from '../films/dto/films.dto';
import { CreateOrderDto, OrderResponseDto } from '../order/dto/order.dto';

export interface FilmWithSchedule extends FilmDto {
  schedule: ScheduleDto[];
}

export interface FilmsRepository {
  findAll(): Promise<FilmDto[]>;

  findSchedule(filmId: string): Promise<ScheduleDto[]>;

  createOrder(order: CreateOrderDto): Promise<OrderResponseDto>;

  findById(filmId: string): Promise<FilmWithSchedule | null>;
}
