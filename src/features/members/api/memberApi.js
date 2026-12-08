
import { apiRequest } from '../../../services/apiClient';

import {
  mapMemberListItem,
  mapMemberDetail,
} from '../utils/memberMapper';

// GET: Mengambil seluruh daftar Member.
export async function getMembers(accessToken) {
  const response = await apiRequest('/members', {
    method: 'GET',
    accessToken,
  });

  return Array.isArray(response.data)
    ? response.data.map(mapMemberListItem)
    : [];
}

// GET: Mengambil detail Member.
export async function getMemberById(idMembership, accessToken) {
  const response = await apiRequest(`/members/${idMembership}`, {
    method: 'GET',
    accessToken,
  });

  if (!response.data) {
    throw new Error('Detail Member tidak ditemukan.');
  }

  return mapMemberDetail(response.data);
}

// POST: Menambahkan Member baru.
export async function createMember(payload, accessToken) {
  return apiRequest('/members', {
    method: 'POST',
    accessToken,
    body: payload,
  });
}

// PATCH: Memperbarui Member.
export async function updateMember(
  idMembership,
  payload,
  accessToken
) {
  return apiRequest(`/members/${idMembership}`, {
    method: 'PATCH',
    accessToken,
    body: payload,
  });
}
