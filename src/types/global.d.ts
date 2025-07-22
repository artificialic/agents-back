import { Request as ExpressRequest } from 'express';

export interface RequestWithApiKey extends ExpressRequest {
  apiKey?: string;
}
