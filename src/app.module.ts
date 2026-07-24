import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ApplicantsModule } from './applicants/applicants.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    PrismaModule, // Supplies database access globally across the entire system
    AuthModule, // Handles administrative login and bearer-token credentials
    ApplicantsModule, // Handles candidate records, status updates, and soft deletes
    DashboardModule, // Handles reporting analytics and aggregate metrics calculations
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
