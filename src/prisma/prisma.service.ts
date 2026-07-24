import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  // Establishes database file connection pipeline when the server boots
  async onModuleInit() {
    await this.$connect();
  }

  // Safely breaks connection when server stops to prevent database file locking
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
