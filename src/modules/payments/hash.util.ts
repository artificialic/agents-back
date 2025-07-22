import * as crypto from 'crypto';

export const generateHash = async ({
  reference,
  amount,
  currency,
  integrityKey,
}: {
  reference: string;
  amount: number;
  currency: string;
  integrityKey: string;
}) => {
  try {
    const text = `${reference}${amount}${currency}${integrityKey}`;
    const hashHex = crypto.createHash('sha256').update(text).digest('hex');
    return hashHex;
  } catch (e) {
    console.log('\x1b[36m', 'Error generating hash', '\x1b[0m');
    console.log(e);
    return null;
  }
};
