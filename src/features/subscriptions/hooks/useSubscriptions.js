import {
  useEffect,
  useState,
} from 'react';

import { useAuth } from '../../authentication/hooks/useAuth';
import {
  createPackage,
  deletePackage,
  getPackages,
  updatePackage,
} from '../../members/api/packageApi';
import {
  getSubscriptions,
  renewSubscription,
} from '../api/subscriptionApi';
import { mapSubscriptionsResponse } from '../utils/subscriptionMapper';

const INITIAL_QUERY = {
  page: 1,
  status: 'perlu_perpanjangan',
  nama: '',
};

const EMPTY_SUMMARY = {
  aktif: 0,
  segera_berakhir: 0,
  kadaluwarsa: 0,
  perlu_perpanjangan: 0,
};

export function useSubscriptions() {
  const { accessToken } = useAuth();

  const [query, setQuery] = useState(INITIAL_QUERY);
  const [subscriptions, setSubscriptions] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    total_data: 0,
    total_pages: 1,
  });
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [packages, setPackages] = useState([]);
  const [subscriptionsLoading, setSubscriptionsLoading] =
    useState(false);
  const [packagesLoading, setPackagesLoading] = useState(false);
  const [subscriptionsError, setSubscriptionsError] =
    useState('');
  const [packagesError, setPackagesError] = useState('');
  const [actionError, setActionError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const loadSubscriptions = async () => {
    if (!accessToken) return;

    setSubscriptionsLoading(true);
    setSubscriptionsError('');

    try {
      const data = await getSubscriptions(
        accessToken,
        query
      );
      const mapped = mapSubscriptionsResponse(data);

      if (!mapped) return;

      setSubscriptions(mapped.members);
      setSummary(mapped.summary);
      setPagination(mapped.pagination);
    } catch (error) {
      setSubscriptions([]);
      setSummary(EMPTY_SUMMARY);
      setSubscriptionsError(
        error.message || 'Gagal mengambil data langganan.'
      );
    } finally {
      setSubscriptionsLoading(false);
    }
  };

  const loadPackages = async () => {
    if (!accessToken) return;

    setPackagesLoading(true);
    setPackagesError('');

    try {
      const data = await getPackages(accessToken);
      setPackages(Array.isArray(data) ? data : []);
    } catch (error) {
      setPackages([]);
      setPackagesError(
        error.message || 'Gagal mengambil daftar paket.'
      );
    } finally {
      setPackagesLoading(false);
    }
  };

  useEffect(() => {
    let isActive = true;

    const fetchSubscriptions = async () => {
      setSubscriptionsLoading(true);
      setSubscriptionsError('');

      try {
        const data = await getSubscriptions(
          accessToken,
          query
        );
        const mapped = mapSubscriptionsResponse(data);

        if (isActive && mapped) {
          setSubscriptions(mapped.members);
          setSummary(mapped.summary);
          setPagination(mapped.pagination);
        }
      } catch (error) {
        if (isActive) {
          setSubscriptions([]);
          setSummary(EMPTY_SUMMARY);
          setSubscriptionsError(
            error.message || 'Gagal mengambil data langganan.'
          );
        }
      } finally {
        if (isActive) {
          setSubscriptionsLoading(false);
        }
      }
    };

    fetchSubscriptions();

    return () => {
      isActive = false;
    };
  }, [accessToken, query]);

  useEffect(() => {
    let isActive = true;

    const fetchPackages = async () => {
      setPackagesLoading(true);
      setPackagesError('');

      try {
        const data = await getPackages(accessToken);

        if (isActive) {
          setPackages(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        if (isActive) {
          setPackages([]);
          setPackagesError(
            error.message || 'Gagal mengambil daftar paket.'
          );
        }
      } finally {
        if (isActive) {
          setPackagesLoading(false);
        }
      }
    };

    fetchPackages();

    return () => {
      isActive = false;
    };
  }, [accessToken]);

  const updateQuery = (changes) => {
    setQuery((current) => {
      const nextQuery = {
        ...current,
        ...changes,
      };

      if ('status' in changes || 'nama' in changes) {
        nextQuery.page = 1;
      }

      return nextQuery;
    });
  };

  const clearActionError = () => {
    setActionError('');
  };

  const renewMembership = async (payload) => {
      if (!accessToken || isSaving) return false;

      setIsSaving(true);
      setActionError('');

      try {
        await renewSubscription(accessToken, payload);
        await loadSubscriptions();
        return true;
      } catch (error) {
        setActionError(
          error.message || 'Gagal memperpanjang membership.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
  };

  const savePackage = async ({ idPaket, ...payload }) => {
      if (!accessToken || isSaving) return false;

      setIsSaving(true);
      setActionError('');

      try {
        if (idPaket) {
          await updatePackage(accessToken, idPaket, payload);
        } else {
          await createPackage(accessToken, payload);
        }

        await loadPackages();
        return true;
      } catch (error) {
        setActionError(
          error.message || 'Gagal menyimpan paket.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
  };

  const removePackage = async (idPaket) => {
      if (!accessToken || isSaving) return false;

      setIsSaving(true);
      setActionError('');

      try {
        await deletePackage(accessToken, idPaket);
        await loadPackages();
        return true;
      } catch (error) {
        setActionError(
          error.message || 'Gagal menghapus paket.'
        );
        return false;
      } finally {
        setIsSaving(false);
      }
  };

  const monthlyPackages = packages.filter(
    (item) => item.satuan_durasi === 'Bulan'
  );

  return {
    query,
    subscriptions,
    pagination,
    summary,
    packages,
    monthlyPackages,
    subscriptionsLoading,
    packagesLoading,
    subscriptionsError,
    packagesError,
    actionError,
    isSaving,
    updateQuery,
    clearActionError,
    renewMembership,
    savePackage,
    removePackage,
  };
}
