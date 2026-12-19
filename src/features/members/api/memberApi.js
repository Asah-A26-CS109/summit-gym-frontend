
import { apiRequest } from '../../../services/apiClient';

import {
  mapMemberListItem,
  mapMemberDetail,
  mapMemberVisitListItem,
  mapMemberSubscriptionListItem,
} from '../utils/memberMapper';

// GET: Mengambil daftar Member dengan pagination dan filter.
export async function getMembers(
  accessToken,
  {
    page = 1,
    nama = '',
    status = '',
    paket = '',
  } = {}
) {
  const params = new URLSearchParams();

  params.set('page', String(page));

  if (nama.trim()) {
    params.set('nama', nama.trim());
  }

  if (status) {
    params.set('status', status);
  }

  if (paket) {
    params.set('paket', paket);
  }

  const response = await apiRequest(
    `/members?${params.toString()}`,
    {
      method: 'GET',
      accessToken,
    }
  );

  return {
    members: Array.isArray(response.data?.members)
      ? response.data.members.map(mapMemberListItem)
      : [],
    pagination: response.data?.pagination || {
      page: Number(page),
      limit: 8,
      total_data: 0,
      total_pages: 1,
    },
  };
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

// GET: Mengambil riwayat kunjungan Member.
export async function getMemberVisits(idMembership, accessToken, page = 1) {
  const response = await apiRequest(
    `/members/${idMembership}/visits?page=${page}`,
    {
      method: 'GET',
      accessToken,
    }
  );

  return {
    visits: Array.isArray(response.data?.riwayat_kunjungan)
      ? response.data.riwayat_kunjungan.map(mapMemberVisitListItem)
      : [],
    pagination: response.data?.pagination || {
      page: Number(page),
      limit: 8,
      total_data: 0,
      total_pages: 1,
    },
  };
}

// GET: Mengambil riwayat Membership Member.
export async function getMemberSubscriptions(
  idMembership,
  accessToken,
  page = 1
) {
  const response = await apiRequest(
    `/members/${idMembership}/subscriptions?page=${page}`,
    {
      method: 'GET',
      accessToken,
    }
  );

  return {
    subscriptions: Array.isArray(response.data?.riwayat_membership)
      ? response.data.riwayat_membership.map(
          mapMemberSubscriptionListItem
        )
      : [],
    pagination: response.data?.pagination || {
      page: Number(page),
      limit: 8,
      total_data: 0,
      total_pages: 1,
    },
  };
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

// POST: Upgrade paket membership ke Gym+Treadmill.
export async function upgradeMembership(accessToken, payload) {
  return apiRequest('/members/upgrade', {
    method: 'POST',
    accessToken,
    body: payload,
  });
}