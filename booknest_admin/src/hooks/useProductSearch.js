import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient';

export function useProductSearch({ q, category, status, page, limit = 8, reloadTick = 0 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError('');

      const params = { page, limit };
      if (q) params.q = q;
      if (category) params.category = category;
      if (status) params.status = status;

      try {
        const res = await api.get('/products', {
          params,
          signal: controller.signal,
        });
        setData(res.data.data ?? []);
        setTotal(res.data.total ?? 0);
        setLoading(false);
      } catch (err) {
        if (axios.isCancel(err) || err.code === 'ERR_CANCELED') {
          return;
        }
        setError(err.response?.data?.message ?? 'Không thể tải danh sách sản phẩm');
        setLoading(false);
      }
    }

    loadProducts();

    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadTick]);

  return { data, total, loading, error };
}
