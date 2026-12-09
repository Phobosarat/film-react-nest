import { Injectable } from '@nestjs/common';
import { AppRepository } from '../repository/app.repository';
import { FilmsResponseDto, ScheduleResponseDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly filmsRepository: AppRepository) {}

  async findAll(): Promise<FilmsResponseDto> {
    const films = await this.filmsRepository.findAll();

    return {
      total: films.length,
      items: films,
    };
  }

  async findSchedule(id: string): Promise<ScheduleResponseDto> {
    const schedule = await this.filmsRepository.findSchedule(id);

    return {
      total: schedule.length,
      items: schedule,
    };
  }
}
