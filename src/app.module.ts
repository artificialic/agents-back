import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { ScheduleModule } from '@nestjs/schedule';
import { JobsModule } from './modules/jobs/jobs.module';
import { BillingModule } from './modules/billing/billing.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { CampaignCallsModule } from './modules/campaign-calls/campaign-calls.module';
import { WebhookModule } from './modules/webhook/webhook.module';
import { TransactionHistoryModule } from './modules/transaction-history/transaction-history.module';
import { RetellModule } from './modules/retell/retell.module';
import { TemplatesModule } from './modules/admin/templates/templates.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ConfigModule as AppConfigModule } from './modules/config/config.module';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '.env', isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('DATABASE_URL'),
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }),
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000,
        limit: 100,
      },
    ]),
    UsersModule,
    AuthModule,
    ScheduleModule.forRoot(),
    JobsModule,
    BillingModule,
    PaymentsModule,
    CampaignsModule,
    CampaignCallsModule,
    WebhookModule,
    TransactionHistoryModule,
    RetellModule,
    TemplatesModule,
    DashboardModule,
    AppConfigModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
