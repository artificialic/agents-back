import { RetellInvoice } from './billing.service';

export const retellSampleData: RetellInvoice[] = [
  {
    status: 'paid',
    hosted_invoice_url:
      'https://invoice.stripe.com/i/acct_1N1wQLBlytTFCdqg/live_YWNjdF8xTjF3UUxCbHl0VEZDZHFnLF9TUVBPN0FVMHIyekJqMThDQXZscHBTUjFqQzB6cTJPLDE0MTY3NjE5OA0200zJoXB71r?s=ap',
    invoice_pdf:
      'https://pay.stripe.com/invoice/acct_1N1wQLBlytTFCdqg/live_YWNjdF8xTjF3UUxCbHl0VEZDZHFnLF9TUVBPN0FVMHIyekJqMThDQXZscHBTUjFqQzB6cTJPLDE0MTY3NjE5OA0200zJoXB71r/pdf?s=ap',
    amount_due: 1056,
    amount_paid: 1056,
    amount_remaining: 0,
    billing_reason: 'subscription_cycle',
    created: 1746193092,
    ending_balance: 0,
    paid: true,
    charge: 'ch_3RVZWiBlytTFCdqg2iG5VWCh',
    collection_method: 'charge_automatically',
    items: [
      {
        product_name: 'elevenlabs_tts',
        description:
          '7660 second × Retell Voice Engine + Elevenlabs TTS (at $0.07 per 60 second / month)',
        price: 7,
        quantity: 7660,
        amount: 896,
      },
      {
        product_name: 'gpt_4o_mini',
        description:
          '7660 second × GPT 4o Mini LLM (at $0.006 per 60 second / month)',
        price: 0.6,
        quantity: 7660,
        amount: 77,
      },
      {
        product_name: 'gpt_4o_mini_text_testing',
        description: '20 message × GPT 4o mini Text (at $0.006 / month)',
        price: 0.6,
        quantity: 20,
        amount: 12,
      },
      {
        product_name: 'background_voice_cancellation',
        description:
          '2423 × Background speech and noise removal (at $0.005 per 60 units / month)',
        price: 0.5,
        quantity: 2423,
        amount: 21,
      },
      {
        product_name: 'gpt_4o_realtime',
        description:
          '56 second × OpenAI 4o Realtime (at $0.50 per 60 second / month)',
        price: 50,
        quantity: 56,
        amount: 50,
      },
    ],
  },
  {
    status: 'paid',
    hosted_invoice_url:
      'https://invoice.stripe.com/i/acct_1N1wQLBlytTFCdqg/live_YWNjdF8xTjF3UUxCbHl0VEZDZHFnLF9TRW5PQXNBa1FNNkpBNTUyNmp6ZXFHcGRtVnlJd1RGLDE0MTY3NjE5OA0200xb1BkKaI?s=ap',
    invoice_pdf:
      'https://pay.stripe.com/invoice/acct_1N1wQLBlytTFCdqg/live_YWNjdF8xTjF3UUxCbHl0VEZDZHFnLF9TRW5PQXNBa1FNNkpBNTUyNmp6ZXFHcGRtVnlJd1RGLDE0MTY3NjE5OA0200xb1BkKaI/pdf?s=ap',
    amount_due: 1392,
    amount_paid: 1392,
    amount_remaining: 0,
    billing_reason: 'subscription_cycle',
    created: 1743601092,
    ending_balance: 0,
    paid: true,
    charge: 'ch_3RKKl4BlytTFCdqg28XAW5gh',
    collection_method: 'charge_automatically',
    items: [
      {
        product_name: 'elevenlabs_tts',
        description:
          '18556 second × Retell Voice Engine + Elevenlabs TTS (at $0.07 per 60 second / month)',
        price: 7,
        quantity: 18556,
        amount: 2170,
      },
      {
        product_name: 'gpt_4o_mini',
        description:
          '15839 second × GPT 4o Mini LLM (at $0.006 per 60 second / month)',
        price: 0.6,
        quantity: 15839,
        amount: 158,
      },
      {
        product_name: 'gpt_4o_mini_text_testing',
        description: '7 message × GPT 4o mini Text (at $0.006 / month)',
        price: 0.6,
        quantity: 7,
        amount: 4,
      },
      {
        product_name: 'knowledge_base_usage',
        description:
          '972 × Knowledge base usage (at $0.005 per 60 units / month)',
        price: 0.5,
        quantity: 972,
        amount: 9,
      },
      {
        product_name: 'gpt_4o',
        description: '406 second × GPT 4o LLM (at $0.05 per 60 second / month)',
        price: 5,
        quantity: 406,
        amount: 35,
      },
      {
        product_name: 'gpt_4_1_nano',
        description: '2311 × GPT 4.1 nano (at $0.004 per 60 units / month)',
        price: 0.4,
        quantity: 2311,
        amount: 16,
      },
    ],
  },
  {
    status: 'draft',
    amount_due: 1053,
    amount_paid: 0,
    amount_remaining: 1053,
    billing_reason: 'upcoming',
    created: 1748871492,
    ending_balance: 0,
    paid: false,
    collection_method: 'charge_automatically',
    items: [
      {
        product_name: 'elevenlabs_tts',
        description:
          '8234 second × Retell Voice Engine + Elevenlabs TTS (at $0.07 per 60 second / month)',
        price: 7,
        quantity: 8234,
        amount: 966,
      },
      {
        product_name: 'gpt_4o_mini',
        description:
          '8389 second × GPT 4o Mini LLM (at $0.006 per 60 second / month)',
        price: 0.6,
        quantity: 8389,
        amount: 84,
      },
      {
        product_name: 'gpt_4o_mini_text_testing',
        description: '2 message × GPT 4o mini Text (at $0.006 / month)',
        price: 0.6,
        quantity: 2,
        amount: 1,
      },
      {
        product_name: 'batch_call',
        description: '3 call × Batch Call (at $0.005 / month)',
        price: 0.5,
        quantity: 3,
        amount: 2,
      },
    ],
  },
];
