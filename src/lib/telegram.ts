import crypto from 'crypto';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  language_code?: string;
}

interface ValidatedInitData {
  user: TelegramUser;
  auth_date: number;
  hash: string;
  query_id?: string;
}

export function validateInitData(initData: string, botToken: string): ValidatedInitData | null {
  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    
    if (!hash) {
      return null;
    }

    // Remove hash from params for validation
    urlParams.delete('hash');
    
    // Sort params and create data check string
    const dataCheckArr: string[] = [];
    urlParams.sort();
    urlParams.forEach((value, key) => {
      dataCheckArr.push(`${key}=${value}`);
    });
    const dataCheckString = dataCheckArr.join('\n');

    // Create secret key
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    // Calculate hash
    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    if (calculatedHash !== hash) {
      return null;
    }

    // Parse user data
    const userStr = urlParams.get('user');
    if (!userStr) {
      return null;
    }

    const user = JSON.parse(userStr) as TelegramUser;
    const authDate = parseInt(urlParams.get('auth_date') || '0', 10);

    // Check if data is not too old (1 hour)
    const now = Math.floor(Date.now() / 1000);
    if (now - authDate > 3600) {
      return null;
    }

    return {
      user,
      auth_date: authDate,
      hash,
      query_id: urlParams.get('query_id') || undefined,
    };
  } catch {
    return null;
  }
}
