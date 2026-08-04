import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

import ProductManager from "../components/ProductManager";
import ColorManager from "../components/ColorManager";
import SizeManager from "../components/SizeManager";
import StockTable from "../components/StockTable";

export default function StockPage() {
  const [data, setData] = useState([]);

  useEffect(() => {
    loadStock();
  }, []);

  async function loadStock() {
    const { data: variants, error } = await supabase
      .from("variants")
      .select(`
        id,
        product_id,
        size,
        color,
        stock,
        price,
        products(name)
      `)
      .order("color", { ascending: true });

    if (error) {
      console.log(error);
      return;
    }

    setData(variants || []);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Stock
      </h1>

      <ProductManager onRefresh={loadStock} />

      <ColorManager onRefresh={loadStock} />

      <SizeManager onRefresh={loadStock} />

      <StockTable
        data={data}
        setData={setData}
        onRefresh={loadStock}
      />
    </div>
  );
}