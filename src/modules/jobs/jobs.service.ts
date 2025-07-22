import { Injectable, Logger } from '@nestjs/common';
import { Cron, Interval, Timeout } from '@nestjs/schedule';
import { BillingService } from '../billing/billing.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);
  private readonly BILLING_THRESHOLD_USD = 190;

  constructor(
    private readonly billingService: BillingService,
    private readonly usersService: UsersService,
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

  @Cron('0 0 * * *')
  async checkUserBillingDaily() {
    this.logger.log('Starting daily billing check...');

    try {
      const users = await this.usersService.findClients();
      this.logger.log(`Checking billing for ${users.length} users`);

      for (const user of users) {
        try {
          const billingData = await this.billingService.getBillings(
            user.billingConfig,
          );

          if (
            billingData.summary.totalAdjustedUSD > this.BILLING_THRESHOLD_USD
          ) {
            this.logger.warn(
              `User ${user.email} billing exceeds ${this.BILLING_THRESHOLD_USD} USD: ${billingData.summary.totalAdjustedUSD.toFixed(2)}`,
            );

            // TODO: Implement action when billing exceeds ${this.BILLING_THRESHOLD_USD}
            // This is where the action will be executed later
          } else {
            this.logger.debug(
              `User ${user.email} billing is within limits: $${billingData.summary.totalAdjustedUSD.toFixed(2)}`,
            );
          }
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
