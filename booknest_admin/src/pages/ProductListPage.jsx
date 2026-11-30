import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { useProductSearch } from '../hooks/useProductSearch';

const LIMIT = 8;

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = (searchParams.get('q') ?? '').trim();
  const category = searchParams.get('category') ?? '';
  const status = searchParams.get('status') ?? '';
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchInput, setSearchInput] = useState(urlQ);
  const debouncedSearch = useDebounce(searchInput, 500);

  const [categories, setCategories] = useState([]);
  const [categoryNames, setCategoryNames] = useState({});
  const [reloadTick, setReloadTick] = useState(0);
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  useEffect(() => {
    const normalized = debouncedSearch.trim();
    if (normalized === urlQ) return;

    const next = new URLSearchParams(searchParams);
    if (normalized) next.set('q', normalized);
    else next.delete('q');
    next.set('page', '1');
    setSearchParams(next);
  }, [debouncedSearch]);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        setCategories(res.data);
        const map = {};
        res.data.forEach((c) => {
          map[c.id] = c.name;
        });
        setCategoryNames(map);
      })
      .catch(() => {});
  }, []);

  const { data: products, total, loading, error } = useProductSearch({
    q: urlQ,
    category,
    status,
    page,
    limit: LIMIT,
    reloadTick,
  });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      const next = new URLSearchParams(searchParams);
      next.set('page', String(totalPages));
      setSearchParams(next, { replace: true });
    }
  }, [loading, error, total, page, totalPages]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  }

  function goToPage(newPage) {
    const clamped = Math.min(Math.max(1, newPage), totalPages);
    const next = new URLSearchParams(searchParams);
    next.set('page', String(clamped));
    setSearchParams(next);
  }

  async function handleConfirmDelete() {
    if (!targetDelete || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${targetDelete.id}`);
      setTargetDelete(null);
      showToast('Đã xoá sản phẩm');
      setReloadTick((t) => t + 1);
    } catch {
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

      {/* Thanh tìm kiếm & bộ lọc */}
      <div className="toolbar">
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          data-testid="category-filter"
          value={category}
          onChange={(e) => updateFilter('category', e.target.value)}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          value={status}
          onChange={(e) => updateFilter('status', e.target.value)}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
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
        <>
          <ProductTable
            products={products}
            categoryNames={categoryNames}
            onEdit={(p) => navigate(`/products/${p.id}/edit`)}
            onDelete={(p) => setTargetDelete(p)}
          />

          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              className="btn btn-secondary"
              data-testid="page-prev"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
            >
              Trước
            </button>
            <span data-testid="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              data-testid="page-next"
              disabled={page >= totalPages}
              onClick={() => goToPage(page + 1)}
            >
              Sau
            </button>
          </div>
        </>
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
