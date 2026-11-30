import products, { categoryNames } from '../data/sample';
import ProductTable from '../components/ProductTable';

export default function ProductListPage() {
  return (
    <section>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button type="button" className="btn btn-primary" data-testid="add-button">
          Thêm sản phẩm
        </button>
      </div>
      <ProductTable products={products} categoryNames={categoryNames} />
    </section>
  );
}
