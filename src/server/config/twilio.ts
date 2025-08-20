import twilio from 'twilio';

export const twilioClient = process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN 
  ? twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
  : null;

export const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

export const validateTwilioConfig = (): void => {
  if (!process.env.TWILIO_ACCOUNT_SID) {
    console.warn('TWILIO_ACCOUNT_SID not set - phone functionality disabled');
    return;
  }
  if (!process.env.TWILIO_AUTH_TOKEN) {
    console.warn('TWILIO_AUTH_TOKEN not set - phone functionality disabled');
    return;
  }
  if (!process.env.TWILIO_PHONE_NUMBER) {
    console.warn('TWILIO_PHONE_NUMBER not set - phone functionality disabled');
    return;
  }
};