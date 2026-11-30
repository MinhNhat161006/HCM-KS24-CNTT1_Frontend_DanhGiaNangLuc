import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';
import { validateProduct } from '../utils/validateProduct';

const INITIAL_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(INITIAL_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadingPage, setLoadingPage] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [pageError, setPageError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const catRes = await api.get('/categories');
        if (active) setCategories(catRes.data);

        if (isEdit) {
          const prodRes = await api.get(`/products/${id}`);
          const p = prodRes.data;
          if (active) {
            setForm({
              name: p.name ?? '',
              sku: p.sku ?? '',
              category: p.category ?? '',
              price: p.price ?? '',
              stock: p.stock ?? '',
              status: p.status ?? 'active',
            });
          }
        }
      } catch (err) {
        if (!active) return;
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setPageError(err.response?.data?.message ?? 'Không thể tải dữ liệu');
        }
      } finally {
        if (active) setLoadingPage(false);
      }
    }

    loadInitial();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const validationErrors = validateProduct(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    setErrors({});
    setPageError('');

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 409) {
        const field = data?.field || 'sku';
        setErrors({ [field]: data?.message || 'SKU đã tồn tại' });
      } else if (status === 400 && data?.field) {
        setErrors({ [data.field]: data.message || 'Dữ liệu không hợp lệ' });
      } else if (status === 404) {
        setNotFound(true);
      } else {
        setPageError(data?.message ?? 'Có lỗi xảy ra khi lưu sản phẩm');
      }
    } finally {
      setSaving(false);
    }
  }

  if (loadingPage) {
    return (
      <div className="state-box" data-testid="loading">
        Đang tải dữ liệu...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="state-box" data-testid="error-message">
        <p>Không tìm thấy sản phẩm</p>
        <button type="button" className="btn btn-secondary" onClick={() => navigate('/products')}>
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <section>
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>

      {pageError && (
        <div className="state-box" data-testid="error-message" style={{ marginBottom: 16 }}>
          {pageError}
        </div>
      )}

      <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} />
          {errors.name && (
            <p className="field-error" data-testid="field-error-name">
              {errors.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input id="sku" name="sku" value={form.sku} onChange={handleChange} placeholder="VD: VH-00001" />
          {errors.sku && (
            <p className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select id="category" name="category" value={form.category} onChange={handleChange}>
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="field-error" data-testid="field-error-category">
              {errors.category}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="price">Giá</label>
          <input id="price" name="price" type="number" value={form.price} onChange={handleChange} />
          {errors.price && (
            <p className="field-error" data-testid="field-error-price">
              {errors.price}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input id="stock" name="stock" type="number" value={form.stock} onChange={handleChange} />
          {errors.stock && (
            <p className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </p>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select id="status" name="status" value={form.status} onChange={handleChange}>
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" data-testid="submit-button" disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={saving}
            onClick={() => navigate('/products')}
          >
            Huỷ
          </button>
        </div>
      </form>
    </section>
  );
}
