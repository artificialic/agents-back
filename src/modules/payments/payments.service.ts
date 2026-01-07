import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface CardData {
  number: string;
  exp_month: string;
  exp_year: string;
  cvc: string;
  card_holder: string;
}

export interface WompiCardTokenData {
  id: string;
  created_at: string;
  brand: string;
  name: string;
  last_four: string;
  bin: string;
  exp_year: string;
  exp_month: string;
  card_holder: string;
  created_with_cvc: boolean;
  expires_at: string;
  validity_ends_at: string;
}

export interface WompiCardTokenResponse {
  success: boolean;
  status?: string;
  data?: WompiCardTokenData;
  error?: any;
  message?: string;
}

export interface PresignedAcceptance {
  acceptance_token: string;
  permalink: string;
  type: string;
}

export interface MerchantData {
  id: number;
  name: string;
  email: string;
  presigned_acceptance: PresignedAcceptance;
  presigned_personal_data_auth: PresignedAcceptance;
}

export interface MerchantResponse {
  success: boolean;
  data?: MerchantData;
  error?: string;
}

export interface PaymentMethod {
  type?: string;
  installments?: number;
  token?: string;
}

export interface PaymentMethodExtra {
  bin?: string;
  name: string;
  brand: string;
  exp_year?: string;
  card_type: string;
  exp_month?: string;
  last_four: string;
  card_holder?: string;
  is_three_ds: boolean;
  three_ds_auth_type: string | null;
}

export interface TransactionPaymentMethod {
  type: string;
  extra: PaymentMethodExtra;
  installments: number;
}

export interface ThreeDsAuth {
  three_ds_auth: {
    current_step: string;
    current_step_status: string;
  };
}

export interface PaymentMethodExtraDetail extends PaymentMethodExtra {
  three_ds_auth?: ThreeDsAuth;
  external_identifier?: string;
  processor_response_code?: string;
}

export interface TransactionPaymentMethodDetail {
  type: string;
  extra: PaymentMethodExtraDetail;
  installments: number;
}

export interface TransactionMerchant {
  id: number;
  name: string;
  legal_name: string;
  contact_name: string;
  phone_number: string;
  logo_url: string | null;
  legal_id_type: string;
  email: string;
  legal_id: string;
  public_key: string;
}

export interface TransactionDetailData {
  id: string;
  created_at: string;
  finalized_at: string | null;
  amount_in_cents: number;
  reference: string;
  currency: string;
  payment_method_type: string;
  payment_method: TransactionPaymentMethodDetail;
  payment_link_id: string | null;
  redirect_url: string | null;
  status: string;
  status_message: string | null;
  merchant: TransactionMerchant;
  taxes: any[];
  tip_in_cents: number | null;
}

export interface TransactionDetailResponse {
  success: boolean;
  data?: TransactionDetailData;
  meta?: Record<string, any>;
  error?: string;
}

export interface TransactionData {
  id: string;
  created_at: string;
  finalized_at: string | null;
  amount_in_cents: number;
  reference: string;
  customer_email: string;
  currency: string;
  payment_method_type: string;
  payment_method: TransactionPaymentMethod;
  status: string;
  status_message: string | null;
  billing_data: any | null;
  shipping_address: any | null;
  redirect_url: string | null;
  payment_source_id: number;
  payment_link_id: string | null;
  customer_data: any | null;
  bill_id: string | null;
  taxes: any[];
  tip_in_cents: number | null;
}

export interface TransactionResponse {
  success: boolean;
  data?: TransactionData;
  meta?: Record<string, any>;
  error?: any;
  message?: string;
}

export interface PaymentSourcePublicData {
  bin?: string;
  last_four: string;
  exp_month: string;
  exp_year: string;
  card_holder: string;
  validity_ends_at?: string;
  type: string;
}

export interface PaymentSourceData {
  id: number;
  public_data: PaymentSourcePublicData;
  token: string;
  type: string;
  status: string;
  customer_email: string;
}

export interface PaymentSourceResponse {
  success: boolean;
  data?: PaymentSourceData;
  meta?: Record<string, any>;
  error?: string;
}

@Injectable()
export class PaymentsService {
  private readonly baseUrl: string;
  private readonly publicKey: string;
  private readonly privateKey: string;

  constructor(private readonly httpService: HttpService) {
    const baseUrl = process.env.WOMPI_URL;
    const publicKey = process.env.WOMPI_PUBLIC_KEY;
    const privateKey = process.env.WOMPI_PRIVATE_KEY;

    if (!baseUrl) {
      throw new InternalServerErrorException(
        'WOMPI_URL no está configurado en las variables de entorno',
      );
    }
    if (!publicKey) {
      throw new InternalServerErrorException(
        'WOMPI_PUBLIC_KEY no está configurado en las variables de entorno',
      );
    }
    if (!privateKey) {
      throw new InternalServerErrorException(
        'WOMPI_PRIVATE_KEY no está configurado en las variables de entorno',
      );
    }

    this.baseUrl = baseUrl;
    this.publicKey = publicKey;
    this.privateKey = privateKey;
  }

  private getHeaders(
    options: {
      usePublicKey?: boolean;
      usePrivateKey?: boolean;
    } = {},
  ) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (options.usePublicKey) {
      headers['Authorization'] = `Bearer ${this.publicKey}`;
    } else if (options.usePrivateKey) {
      headers['Authorization'] = `Bearer ${this.privateKey}`;
    }

    return headers;
  }

  async getMerchantInfo(): Promise<MerchantResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/v1/merchants/${this.publicKey}`, {
          headers: this.getHeaders(),
        }),
      );
      return { success: true, ...response.data };
    } catch (error: any) {
      console.log('\x1b[36m', 'Error getting merchant info', '\x1b[0m');
      console.log(error.response);
      return {
        success: false,
        error: error.response
          ? `${error.response.status}: ${error.response.statusText}`
          : error.message,
      };
    }
  }

  async createCardToken(cardData: CardData): Promise<WompiCardTokenResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/v1/tokens/cards`, cardData, {
          headers: this.getHeaders({ usePublicKey: true }),
        }),
      );
      return { success: true, ...response.data };
    } catch (error: any) {
      console.log('\x1b[36m', 'Error creating card token', '\x1b[0m');
      console.log(error.response?.data);
      return {
        success: false,
        message: error.response
          ? `${error.response.status}: ${error.response.statusText}`
          : error.message,
        error: error.response?.data,
      };
    }
  }

  async createTransaction(transactionData: {
    payment_method: PaymentMethod;
    [key: string]: any;
  }): Promise<TransactionResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v1/transactions`,
          transactionData,
          {
            headers: this.getHeaders({ usePrivateKey: true }),
          },
        ),
      );
      return { success: true, ...response.data };
    } catch (error: any) {
      console.log('\x1b[36m', 'Error creating transaction', '\x1b[0m');
      console.log(error.response?.data);
      return {
        success: false,
        message: error.response
          ? `${error.response.status}: ${error.response.statusText}`
          : error.message,
        error: error.response?.data,
      };
    }
  }

  async createPaymentSource(paymentSourceData: {
    type: string;
    token: string;
    customer_email: string;
    acceptance_token: string;
  }): Promise<PaymentSourceResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/v1/payment_sources`,
          paymentSourceData,
          {
            headers: this.getHeaders({ usePrivateKey: true }),
          },
        ),
      );
      return { success: true, ...response.data };
    } catch (error: any) {
      console.log('\x1b[36m', 'Error creating payment source', '\x1b[0m');
      console.log(JSON.stringify(error.response?.data, null, 2));
      return {
        success: false,
        error: error.response
          ? `${error.response.status}: ${error.response.statusText}`
          : error.message,
      };
    }
  }

  async getTransactionDetail(
    transactionId: string,
  ): Promise<TransactionDetailResponse> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.baseUrl}/v1/transactions/${transactionId}`,
          {
            headers: this.getHeaders({ usePublicKey: true }),
          },
        ),
      );
      return { success: true, ...response.data };
    } catch (error: any) {
      console.log('\x1b[36m', 'Error getting transaction detail', '\x1b[0m');
      console.log(error.response?.data || error);
      return {
        success: false,
        error: error.response
          ? `${error.response.status}: ${error.response.statusText}`
          : error.message,
      };
    }
  }
}
