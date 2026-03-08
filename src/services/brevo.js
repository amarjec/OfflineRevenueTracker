import {GOOGLE_SCRIPT_URL, REPORT_TO_EMAIL} from './config';

export const sendBrevoEmail = async ({subject, htmlContent}) => {
  if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('YOUR_LONG_ID')) {
    throw new Error('Google Script URL not configured in src/services/config.js');
  }

  const response = await fetch(GOOGLE_SCRIPT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8', // <-- THIS IS THE MAGIC FIX
    },
    body: JSON.stringify({
      to: REPORT_TO_EMAIL,
      subject,
      htmlContent,
    }),
  });

  const result = await response.json();
  if (result.status === 'error') {
    throw new Error(`Google Script email failed: ${result.message}`);
  }
  
  return result;
};