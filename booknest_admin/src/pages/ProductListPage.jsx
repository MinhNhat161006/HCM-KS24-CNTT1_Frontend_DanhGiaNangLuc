import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categoryNames, setCategoryNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        const map = {};
        res.data.forEach((c) => {
          map[c.id] = c.name;
        });
        setCategoryNames(map);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/products', { params: { page: 1, limit: 8 } });
        if (active) {
          setProducts(res.data.data ?? []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message ?? 'Không thể tải danh sách sản phẩm');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      active = false;
    };
  }, [reloadTick]);

  async function handleConfirmDelete() {
    if (!targetDelete || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${targetDelete.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== targetDelete.id));
      setTargetDelete(null);
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      setError(err.response?.data?.message ?? 'Xoá sản phẩm thất bại');
      setTargetDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="btn btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {loading && (
        <div className="state-box" data-testid="loading">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div className="state-box" data-testid="error-message">
          <p>{error}</p>
          <button
            type="button"
            className="btn btn-primary"
            data-testid="retry-button"
            onClick={() => setReloadTick((t) => t + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          categoryNames={categoryNames}
          onEdit={(p) => navigate(`/products/${p.id}/edit`)}
          onDelete={(p) => setTargetDelete(p)}
        />
      )}

      <ConfirmDialog
        open={Boolean(targetDelete)}
        productName={targetDelete?.name}
        deleting={deleting}
        onCancel={() => setTargetDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
