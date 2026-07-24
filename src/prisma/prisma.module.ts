import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // ◄ Marks the connection as global so other modules can use it instantly
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // ◄ Exports the service client engine
})
export class PrismaModule {}
