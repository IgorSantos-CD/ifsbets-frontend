import type { AuthToken } from '../types';

export async function login(username: string, password: string): Promise<AuthToken> {
  const form = new URLSearchParams();
  form.append('username', username);
  form.append('password', password);

  const res = await fetch('https://ifsbets.com.br/token', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body:    form.toString(),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Credenciais inválidas' }));
    throw new Error(err.detail ?? 'Credenciais inválidas');
  }

  return res.json() as Promise<AuthToken>;
}