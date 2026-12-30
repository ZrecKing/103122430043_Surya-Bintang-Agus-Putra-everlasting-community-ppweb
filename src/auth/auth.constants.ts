const rawSecret = process.env.JWT_SECRET?.trim();

if (process.env.NODE_ENV === 'production' && !rawSecret) {
  throw new Error('JWT_SECRET wajib dikonfigurasi di environment production.');
}

export const JWT_SECRET = rawSecret || 'dev-secret-hanya-untuk-lokal';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '1d';
