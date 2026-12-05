import crypto from 'crypto';

const BASE_URL = 'https://api.paystack.co';

const paystackRequest = async (path, options = {}) => {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  const body = await response.json();
  if (!response.ok || !body.status) {
    throw new Error(body.message || 'Paystack request failed');
  }
  return body.data;
};

export const initializeTransaction = ({ email, amountKobo, reference, callbackUrl }) =>
  paystackRequest('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email,
      amount: amountKobo,
      currency: 'NGN',
      reference,
      callback_url: callbackUrl,
    }),
  });

export const verifyTransaction = (reference) =>
  paystackRequest(`/transaction/verify/${encodeURIComponent(reference)}`);

export const isValidSignature = (rawBody, signature) => {
  if (!rawBody || typeof signature !== 'string') {
    return false;
  }

  const expected = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest('hex');

  const expectedBuffer = Buffer.from(expected);
  const signatureBuffer = Buffer.from(signature);

  return (
    expectedBuffer.length === signatureBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, signatureBuffer)
  );
};