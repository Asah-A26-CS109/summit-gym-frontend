
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:3000/api/v1';

export async function apiRequest(
  endpoint,
  {
    method = 'GET',
    accessToken,
    body,
    headers = {},
  } = {}
) {
  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (accessToken) {
    requestHeaders.Authorization = `Bearer ${accessToken}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
  throw new Error(
    'Tidak dapat terhubung ke backend. Pastikan server backend berjalan.'
  );
}

  const responseText = await response.text();
  let result = null;

  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      result = { message: responseText };
    }
  }

  if (
    !response.ok ||
    result?.success === false ||
    result?.success === 'false'
  ) {
    const error = new Error(
      result?.message || `Request gagal (${response.status})`
    );

    error.status = response.status;
    error.data = result?.data;

    throw error;
  }

  return result;
}
