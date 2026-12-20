import { apiRequest } from '../../../services/apiClient';

export async function getSubscriptions(
  accessToken,
  { page = 1, status = '', nama = '' } = {}
) {
  const params = new URLSearchParams();

  params.set('page', String(page));

  if (status) {
    params.set('status', status);
  }

  if (nama.trim()) {
    params.set('nama', nama.trim());
  }

  const queryString = params.toString();
  const endpoint = queryString
    ? `/subscriptions?${queryString}`
    : '/subscriptions';

  const response = await apiRequest(endpoint, {
    method: 'GET',
    accessToken,
  });

  return response.data ?? {};
}

export async function renewSubscription(
  accessToken,
  payload
) {
  const response = await apiRequest('/subscriptions', {
    method: 'POST',
    accessToken,
    body: payload,
  });

  return response.data;
}
