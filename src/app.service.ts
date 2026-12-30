import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getStatus() {
    return {
      status: 'ok',
      service: 'Everlasting Community API',
      description: 'Backend NestJS + PostgreSQL (Prisma) + JWT Auth + Gemini AI',
      endpoints: {
        auth: ['POST /auth/register', 'POST /auth/login', 'GET /auth/me'],
        anggota: [
          'GET /anggota',
          'GET /anggota/:id',
          'POST /anggota',
          'PATCH /anggota/:id',
          'DELETE /anggota/:id',
        ],
        ai: ['POST /ai/parse-anggota'],
      },
      timestamp: new Date().toISOString(),
    };
  }
}
