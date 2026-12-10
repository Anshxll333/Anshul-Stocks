import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    // The root route returns the welcome JSON (not the Nest scaffold's
    // 'Hello World!').
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect((res) => {
        if (res.body.success !== true) throw new Error('expected success:true');
        if (!String(res.body.message || '').includes('Anshul Stocks')) {
          throw new Error('expected Anshul Stocks welcome message');
        }
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
