import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { CallsModule } from './modules/calls/calls.module';
import { ScheduleModule } from '@nestjs/schedule';
import { JobsModule } from './modules/jobs/jobs.module';
import { BillingModule } from './modules/billing/billing.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { BatchCallsModule } from './modules/batch-calls/batch-call.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { CampaignCallsModule } from './modules/campaign-calls/campaign-calls.module';
import { WebhookModule } from './modules/webhook/webhook.module';
import { BalanceModule } from './modules/balance/balance.module';
import { TransactionHistoryModule } from './modules/transaction-history/transaction-history.module';
import { RetellModule } from './modules/retell/retell.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';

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
    UsersModule,
    AuthModule,
    CallsModule,
    BatchCallsModule,
    ScheduleModule.forRoot(),
    JobsModule,
    BillingModule,
    PaymentsModule,
    CampaignsModule,
    CampaignCallsModule,
    WebhookModule,
    BalanceModule,
    TransactionHistoryModule,
    RetellModule,
    TemplatesModule,
    DashboardModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
