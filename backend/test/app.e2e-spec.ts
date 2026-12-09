import { NestFactory } from '@nestjs/core';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Film API (e2e)', () => {
  let app: INestApplication;
  let filmId: string;

  beforeAll(async () => {
    app = await NestFactory.create(AppModule, {
      logger: false,
    });

    app.setGlobalPrefix('api/afisha');
    app.enableCors();

    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /films returns 6 films', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/afisha/films')
      .expect(200);

    expect(response.body.total).toBe(6);
    expect(response.body.items).toHaveLength(6);
    expect(response.body.items[0].tags).toBeInstanceOf(Array);

    filmId = response.body.items[0].id;
  });

  it('GET /films/:id/schedule returns 9 sessions', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/afisha/films/${filmId}/schedule`)
      .expect(200);

    expect(response.body.total).toBe(9);
    expect(response.body.items).toHaveLength(9);
    expect(response.body.items[0].taken).toBeInstanceOf(Array);
  });

  it('GET schedule with invalid UUID returns 400', async () => {
    await request(app.getHttpServer())
      .get('/api/afisha/films/invalid-id/schedule')
      .expect(400);
  });

  it('POST /order rejects empty orders', async () => {
    await request(app.getHttpServer())
      .post('/api/afisha/order')
      .send({})
      .expect(400);
  });

  it('GET static image returns 200', async () => {
    await request(app.getHttpServer())
      .get('/content/afisha/bg5s.jpg')
      .expect(200);
  });
});
