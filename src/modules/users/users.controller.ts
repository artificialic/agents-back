import { Controller, Post, Body, Get, Put, Param } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  async addOne(
    @Body('email') userEmail: string,
    @Body('password') userPassword: string,
  ) {
    const saltOrRounds = 10;
    const hash = await bcrypt.hash(userPassword, saltOrRounds);

    const generatedId = await this.usersService.addOne({
      email: userEmail,
      password: hash,
    });
    return { id: generatedId };
  }

  @Get('clients')
  async getClients() {
    return await this.usersService.findClients();
  }

  @Put('clients/:id')
  async updateClient(
    @Param('id') id: string,
    @Body()
    updateData: {
      firstName?: string;
      email?: string;
      workspaceId?: string;
      apiKey?: string;
    },
  ) {
    const updatedClient = await this.usersService.updateClient(id, updateData);
    if (!updatedClient) {
      throw new Error('Client not found or not authorized');
    }
    return updatedClient;
  }

  @Post('clients')
  async createClient(
    @Body()
    clientData: {
      firstName: string;
      email: string;
      password: string;
      workspaceId: string;
      apiKey?: string;
    },
  ) {
    const saltOrRounds = 10;
    const hashedPassword = await bcrypt.hash(clientData.password, saltOrRounds);

    const newClient = await this.usersService.createClient({
      ...clientData,
      password: hashedPassword,
    });

    return newClient;
  }
}
