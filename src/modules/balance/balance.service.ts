import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { UsersService } from '../users/users.service';

export interface RechargeRequest {
  amount: number;
}

export interface BalanceResponse {
  balance: number;
  userId: string;
}

export interface RechargeResponse {
  success: boolean;
  previousBalance: number;
  newBalance: number;
  amountAdded: number;
}

export interface DeductResponse {
  success: boolean;
  previousBalance: number;
  newBalance: number;
  amountDeducted: number;
}

@Injectable()
export class BalanceService {
  constructor(private readonly usersService: UsersService) {}

  async getBalance(userId: string): Promise<BalanceResponse> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return {
      balance: user.balance || 0,
      userId: user._id,
    };
  }

  async rechargeBalance(
    userId: string,
    amount: number,
  ): Promise<RechargeResponse> {
    if (amount <= 0) {
      throw new HttpException(
        'Amount must be greater than 0',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (isNaN(amount) || !isFinite(amount)) {
      throw new HttpException(
        'Amount must be a valid number',
        HttpStatus.BAD_REQUEST,
      );
    }

    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    const previousBalance = user.balance || 0;
    const newBalance = previousBalance + amount;

    if (isNaN(newBalance) || !isFinite(newBalance)) {
      throw new HttpException(
        'Invalid balance calculation',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    const updatedUser = await this.usersService.updateClient(user._id, {
      balance: newBalance,
    });

    if (!updatedUser) {
      throw new HttpException(
        'Failed to update balance',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return {
      success: true,
      previousBalance,
      newBalance,
      amountAdded: amount,
    };
  }

  async deductBalance(userId: string, amount: number): Promise<DeductResponse> {
    if (amount <= 0) {
      throw new HttpException(
        'Amount must be greater than 0',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (isNaN(amount) || !isFinite(amount)) {
      throw new HttpException(
        'Amount must be a valid number',
        HttpStatus.BAD_REQUEST,
      );
    }

    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    const previousBalance = user.balance || 0;

    if (previousBalance < amount) {
      throw new HttpException('Insufficient balance', HttpStatus.BAD_REQUEST);
    }

    const newBalance = previousBalance - amount;

    if (isNaN(newBalance) || !isFinite(newBalance)) {
      throw new HttpException(
        'Invalid balance calculation',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    const updatedUser = await this.usersService.updateClient(user._id, {
      balance: newBalance,
    });

    if (!updatedUser) {
      throw new HttpException(
        'Failed to update balance',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }

    return {
      success: true,
      previousBalance,
      newBalance,
      amountDeducted: amount,
    };
  }

  async hasEnoughBalance(userId: string, amount: number): Promise<boolean> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      return false;
    }

    const currentBalance = user.balance || 0;
    return currentBalance >= amount;
  }
}
