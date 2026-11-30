export function validateProduct(form) {
  const errors = {};

  const trimmedName = String(form.name ?? '').trim();
  if (!trimmedName) {
    errors.name = 'Tên sản phẩm là bắt buộc';
  } else if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  const trimmedSku = String(form.sku ?? '').trim();
  if (!trimmedSku) {
    errors.sku = 'SKU là bắt buộc';
  } else if (!/^[A-Z]{2}-\d{5}$/.test(trimmedSku)) {
    errors.sku = 'SKU phải đúng định dạng AB-12345 (2 chữ in hoa, dấu gạch ngang, 5 chữ số)';
  }

  if (!form.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const priceStr = String(form.price ?? '').trim();
  const priceNum = Number(priceStr);
  if (!priceStr || Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stockStr = String(form.stock ?? '').trim();
  const stockNum = Number(stockStr);
  if (stockStr === '' || Number.isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}
