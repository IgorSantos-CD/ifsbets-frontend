const BASE_URL = 'https://ifsbets.com.br';

function getToken(): string | null {
  return localStorage.getItem('ifs_token');
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  authenticated = true,
): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {}),
  };

  if (authenticated) {
    const token = getToken();
    if (!token) throw new Error('Não autenticado');
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? 'Erro na requisição');
  }

  return res.json() as Promise<T>;
}

export default { BASE_URL, request };