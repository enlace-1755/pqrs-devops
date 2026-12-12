const rateLimitDisabled =
  process.env.NODE_ENV === 'test' && process.env.DISABLE_RATE_LIMIT === 'true';
const UNLIMITED = 1_000_000;

export const THROTTLE_TTL = 60000;
export const THROTTLE_LIMIT = rateLimitDisabled ? UNLIMITED : 10;

export const THROTTLE_CREATE_TTL = 60000;
export const THROTTLE_CREATE_LIMIT = rateLimitDisabled ? UNLIMITED : 5;

export const THROTTLE_ATTACH_TTL = 3600000;
export const THROTTLE_ATTACH_LIMIT = rateLimitDisabled ? UNLIMITED : 10;
