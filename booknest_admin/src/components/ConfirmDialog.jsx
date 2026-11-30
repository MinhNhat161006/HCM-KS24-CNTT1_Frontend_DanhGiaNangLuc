export default function ConfirmDialog({ open, productName, deleting, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="dialog-backdrop">
      <div className="dialog-box" data-testid="confirm-dialog">
        <h3>Xác nhận xoá</h3>
        <p>Bạn có chắc muốn xoá sản phẩm "{productName}" không?</p>
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            data-testid="confirm-no"
            disabled={deleting}
            onClick={onCancel}
          >
            Huỷ
          </button>
          <button
            type="button"
            className="btn btn-danger"
            data-testid="confirm-yes"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? 'Đang xoá...' : 'Đồng ý'}
          </button>
        </div>
      </div>
    </div>
  );
}
