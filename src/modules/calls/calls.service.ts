import { Injectable } from '@nestjs/common';
import { RetellService } from './retell.service';
import { ListCallsRequest, ListCallsResponse } from './retell.service';

@Injectable()
export class CallsService {
  constructor(private readonly retellService: RetellService) {}

  async find(
    token: string,
    filters?: ListCallsRequest,
  ): Promise<ListCallsResponse> {
    const defaultFilters: ListCallsRequest = {
      sort_order: 'descending',
      limit: 50,
      ...filters,
    };

    return await this.retellService.listCalls(token, defaultFilters);
  }
}
