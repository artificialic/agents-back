import { Injectable, Logger } from '@nestjs/common';
import { Cron, Interval, Timeout } from '@nestjs/schedule';
import { UsersService } from '../users/users.service';
import { CampaignCallsService } from '../campaign-calls/campaign-calls.service';
import { CampaignsService } from '../campaigns/campaigns.service';
import { RetellApiService } from '../retell/retell-api.service';
import * as mongoose from 'mongoose';

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);
  // TODO: move to config
  private readonly BILLING_THRESHOLD_USD = 190;

  constructor(
    private readonly usersService: UsersService,
    private readonly campaignCallsService: CampaignCallsService,
    private readonly campaignsService: CampaignsService,
    private readonly retellApiService: RetellApiService,
  ) {}

  @Cron('45 * * * * *')
  handleCron() {
    this.logger.debug('Called when the second is 45');
  }

  @Interval(10000)
  handleInterval() {
    this.logger.debug('Called every 10 seconds');
  }

  @Timeout(5000)
  handleTimeout() {
    this.logger.debug('Called once after 5 seconds');
  }

  @Cron('0 * * * * *')
  async processCampaignCalls() {
    this.logger.log('Starting campaign calls processing...');

    try {
      const users = await this.usersService.findClients();
      this.logger.log(`Processing calls for ${users.length} users`);

      for (const user of users) {
        try {
          if (!user.apiKey) {
            this.logger.warn(`User ${user.email} has no API key, skipping`);
            continue;
          }

          if (user.balance <= 0) {
            this.logger.warn(
              `User ${user.email} has insufficient balance (${user.balance}), skipping`,
            );
            continue;
          }

          const userObjectId = new mongoose.Types.ObjectId(user._id);
          const campaigns =
            await this.campaignsService.findByUser(userObjectId);

          const activeCampaigns = campaigns.filter(
            (campaign) => campaign.status === 'active',
          );

          this.logger.log(
            `Processing ${activeCampaigns.length} active campaigns for user ${user.email}`,
          );

          for (const campaign of activeCampaigns) {
            try {
              const concurrencyData =
                await this.retellApiService.getConcurrency(user.apiKey);

              if (concurrencyData.current_concurrency > 20) {
                this.logger.warn(
                  `Skipping campaign ${campaign.name} (${campaign._id}) for user ${user.email}: current concurrency is ${concurrencyData.current_concurrency} (limit: 20)`,
                );
                continue;
              }

              this.logger.log(
                `Processing campaign ${campaign.name} (${campaign._id}) - current concurrency: ${concurrencyData.current_concurrency}`,
              );

              const campaignObjectId = new mongoose.Types.ObjectId(
                campaign._id,
              );
              const userId = new mongoose.Types.ObjectId(user._id);
              const result =
                await this.campaignCallsService.processCallsForCampaign(
                  campaignObjectId,
                  user.apiKey,
                  userId,
                );

              if (result.processed > 0 || result.errors > 0) {
                this.logger.log(
                  `Campaign ${campaign.name} (${campaign._id}): ${result.processed} processed, ${result.errors} errors`,
                );
              }
            } catch (error) {
              this.logger.error(
                `Error processing campaign ${campaign._id} for user ${user.email}: ${error.message}`,
              );
            }
          }
        } catch (error) {
          this.logger.error(
            `Error processing calls for user ${user.email}: ${error.message}`,
          );
        }
      }

      this.logger.log('Campaign calls processing completed');
    } catch (error) {
      this.logger.error(`Error in campaign calls processing: ${error.message}`);
    }
  }

  @Cron('0 0 * * *')
  async checkUserBillingDaily() {
    this.logger.log('Starting daily billing check...');

    try {
      const users = await this.usersService.findClients();
      this.logger.log(`Checking billing for ${users.length} users`);

      for (const user of users) {
        try {
          // TODO: perform billing check
        } catch (error) {
          this.logger.error(
            `Error checking billing for user ${user.email}: ${error.message}`,
          );
        }
      }

      this.logger.log('Daily billing check completed');
    } catch (error) {
      this.logger.error(`Error in daily billing check: ${error.message}`);
    }
  }
}
