import { ConfigService } from '@nestjs/config';

/** Reads bcrypt's cost as a number because environment variables are strings. */
export function getBcryptRounds(config: ConfigService): number {
  const configuredRounds = config.get<string>('BCRYPT_ROUNDS');
  const rounds = configuredRounds === undefined ? 12 : Number(configuredRounds);

  if (!Number.isInteger(rounds) || rounds < 4 || rounds > 31) {
    throw new Error('BCRYPT_ROUNDS must be an integer between 4 and 31.');
  }

  return rounds;
}
