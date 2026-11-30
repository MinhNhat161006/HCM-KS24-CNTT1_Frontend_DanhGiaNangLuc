import { formatPrice } from '../utils/format';

export default function ProductRow({ product, categoryNames = {}, onEdit, onDelete }) {
  const isActive = product.status === 'active';
  const categoryLabel = categoryNames[product.category] || product.category;

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-of-stock">Hết sách</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác" className="actions-cell">
        <button
          type="button"
          className="btn btn-secondary"
          data-testid="edit-button"
          onClick={() => onEdit?.(product)}
        >
          Sửa
        </button>
        <button
          type="button"
          className="btn btn-danger"
          data-testid="delete-button"
          onClick={() => onDelete?.(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
