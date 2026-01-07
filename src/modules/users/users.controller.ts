import {
  Controller,
  Post,
  Body,
  Get,
  Put,
  Param,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthGuard } from '../auth/auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('clients')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  async getClients() {
    return await this.usersService.findClients();
  }

  @Put('clients/:id')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  async updateClient(
    @Param('id') id: string,
    @Body() updateData: UpdateUserDto,
  ) {
    const updatedClient = await this.usersService.updateClient(id, updateData);
    if (!updatedClient) {
      throw new NotFoundException('Cliente no encontrado');
    }
    return updatedClient;
  }

  @Post('clients')
  @UseGuards(AuthGuard, RolesGuard)
  @Roles('admin')
  async createClient(@Body() clientData: CreateUserDto) {
    const saltOrRounds = 10;
    const hashedPassword = await bcrypt.hash(clientData.password, saltOrRounds);

    const newClient = await this.usersService.createClient({
      ...clientData,
      password: hashedPassword,
    });

    return newClient;
  }
}
