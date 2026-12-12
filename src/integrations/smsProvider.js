const crypto = require('node:crypto');

/**
 * Returns true when an authorized SMS provider and credentials are configured.
 * Supported providers: 'msg91' and 'twilio'.
 */
function isSmsConfigured(env = process.env) {
  const provider = String(env.SMS_PROVIDER || '').toLowerCase();
  if (provider === 'msg91') {
    return Boolean(env.MSG91_AUTH_KEY && env.MSG91_TEMPLATE_ID);
  }
  if (provider === 'twilio') {
    return Boolean(env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_FROM_NUMBER);
  }
  return false;
}

function hashOtp(phone, otp, secret) {
  return crypto
    .createHmac('sha256', String(secret))
    .update(`${phone}:${otp}`)
    .digest('hex');
}

function generateSixDigitOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

async function sendOtpSms(phone, otp, env = process.env) {
  const provider = String(env.SMS_PROVIDER || '').toLowerCase();

  if (provider === 'msg91' && env.MSG91_AUTH_KEY && env.MSG91_TEMPLATE_ID) {
    const res = await fetch('https://control.msg91.com/api/v5/flow/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        authkey: env.MSG91_AUTH_KEY,
      },
      body: JSON.stringify({
        template_id: env.MSG91_TEMPLATE_ID,
        short_url: '0',
        recipients: [{ mobiles: `91${phone}`, var1: otp }],
      }),
    });
    if (!res.ok) throw new Error(`MSG91 delivery failed (${res.status})`);
    return { provider: 'msg91' };
  }

  if (provider === 'twilio' && env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_FROM_NUMBER) {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(env.TWILIO_ACCOUNT_SID)}/Messages.json`;
    const auth = Buffer.from(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`).toString('base64');
    const body = new URLSearchParams({
      To: `+91${phone}`,
      From: env.TWILIO_FROM_NUMBER,
      Body: `Your Mana Farming verification code is ${otp}. Valid for 5 minutes.`,
    });
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });
    if (!res.ok) throw new Error(`Twilio delivery failed (${res.status})`);
    return { provider: 'twilio' };
  }

  throw Object.assign(new Error('SMS provider is not configured'), { code: 'SMS_PROVIDER_NOT_CONFIGURED' });
}

module.exports = { isSmsConfigured, hashOtp, generateSixDigitOtp, sendOtpSms };
