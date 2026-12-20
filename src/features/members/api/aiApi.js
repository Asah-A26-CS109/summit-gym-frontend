import { apiRequest } from '../../../services/apiClient';

function getLocalDateISO() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export async function generateMemberDraftMessage(
  accessToken,
  idMembership
) {
  const membershipId = Number(idMembership);

  if (!accessToken) {
    throw new Error(
      'Sesi login tidak tersedia. Silakan login kembali.'
    );
  }

  if (!Number.isInteger(membershipId) || membershipId <= 0) {
    throw new Error('ID Membership tidak valid.');
  }

  const response = await apiRequest('/ai/draft-message', {
    method: 'POST',
    accessToken,
    body: {
      id_membership: membershipId,
      tanggal_acuan: getLocalDateISO(),
    },
  });

  const data = response?.data;

  if (!data || typeof data.draf !== 'string' || !data.draf.trim()) {
    throw new Error(
      'Backend tidak mengembalikan draf pesan.'
    );
  }

  return data;
}