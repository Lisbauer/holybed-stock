import ProductManager from "../components/ProductManager";
import ColorManager from "../components/ColorManager";
import SizeManager from "../components/SizeManager";
import StockTable from "../components/StockTable";

export default function StockPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Stock
      </h1>

      <ProductManager />
      <ColorManager />
      <SizeManager />
      <StockTable />
    </div>
  );
}