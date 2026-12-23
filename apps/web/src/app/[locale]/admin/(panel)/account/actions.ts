'use server';

import { APIError } from 'better-auth/api';
import { headers } from 'next/headers';
import { assertAdmin, auth } from '@/lib/auth';
import { signInLimit } from '@/lib/limit';

type PasswordError =
  'required' | 'short' | 'same' | 'match' | 'wrong' | 'locked' | 'stale';
export type PasswordState = {
  errors: Partial<Record<'current' | 'next' | 'again', PasswordError>>;
  saved: number;
};

// Sets a new password. Signs out every other device, so an old password
// that leaked stops working everywhere at once.
export async function changePassword(
  previous: PasswordState,
  data: FormData,
): Promise<PasswordState> {
  await assertAdmin();
  const current = String(data.get('current') ?? '');
  const next = String(data.get('next') ?? '');
  const again = String(data.get('again') ?? '');

  const errors: PasswordState['errors'] = {};
  if (!current) errors.current = 'required';
  if (next.length < 6) errors.next = 'short';
  else if (next === current) errors.next = 'same';
  if (!errors.next && again !== next) errors.again = 'match';
  if (Object.keys(errors).length > 0) return { ...previous, errors };

  const requestHeaders = await headers();
  // Wrong current passwords count like wrong sign-ins.
  const key = signInLimit.keyFor(requestHeaders);
  if (await signInLimit.isOver(key)) {
    return { ...previous, errors: { current: 'locked' } };
  }

  try {
    await auth().api.changePassword({
      body: {
        currentPassword: current,
        newPassword: next,
        revokeOtherSessions: true,
      },
      headers: requestHeaders,
    });
  } catch (error) {
    if (!(error instanceof APIError)) throw error;
    if (error.body?.code === 'INVALID_PASSWORD') {
      await signInLimit.count(key);
      return { ...previous, errors: { current: 'wrong' } };
    }
    // Changing the password needs a recent sign-in.
    return { ...previous, errors: { current: 'stale' } };
  }
  await signInLimit.clear(key);
  return { errors: {}, saved: previous.saved + 1 };
}
