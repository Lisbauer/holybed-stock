import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function SizeManager({ onRefresh }) {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [sizes, setSizes] = useState([]);
  const [newSize, setNewSize] = useState("");

  useEffect(() => {
    getProducts();
  }, []);

  useEffect(() => {
    if (products.length > 0 && !selectedProduct) {
      setSelectedProduct(products[0].id);
    }
  }, [products, selectedProduct]);

  useEffect(() => {
    if (selectedProduct) {
      getSizes();
    }
  }, [selectedProduct]);

  async function getProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("name");

    if (error) {
      console.log(error);
      return;
    }

    setProducts(data || []);
  }

  async function getSizes() {
    const { data, error } = await supabase
      .from("variants")
      .select("size")
      .eq("product_id", selectedProduct);

    if (error) {
      console.log(error);
      return;
    }

    const uniqueSizes = [
      ...new Set(
        (data || [])
          .map((item) => item.size)
          .filter(Boolean)
      ),
    ];

    setSizes(uniqueSizes);
  }

  async function handleAddSize() {
    if (!newSize.trim()) return;

    // Obtener todos los colores del producto
    const { data: variants, error } = await supabase
      .from("variants")
      .select("color")
      .eq("product_id", selectedProduct);

    if (error) {
      console.log(error);
      return;
    }

    const colors = [
      ...new Set(
        (variants || []).map((v) => v.color)
      ),
    ];

    const sizeExists = sizes.some(
      (size) =>
        size.toLowerCase() ===
        newSize.trim().toLowerCase()
    );

    if (sizeExists) {
      alert("Ese talle ya existe.");
      return;
    }

    const rows = colors.map((color) => ({
      product_id: selectedProduct,
      size: newSize.trim(),
      color,
      stock: 0,
      price: 0,
    }));

    const { error: insertError } =
      await supabase
        .from("variants")
        .insert(rows);

    if (insertError) {
      console.log(insertError);
      return;
    }

    setNewSize("");
    await getSizes();

    if (onRefresh) {
      onRefresh();
    }
  }

  async function handleRenameSize(oldSize) {
    const newName = prompt(
      "Nuevo nombre del talle:",
      oldSize
    );

    if (!newName?.trim()) return;

    const { error } = await supabase
      .from("variants")
      .update({
        size: newName.trim(),
      })
      .eq("product_id", selectedProduct)
      .eq("size", oldSize);

    if (error) {
      console.log(error);
      return;
    }

    await getSizes();

    if (onRefresh) {
      onRefresh();
    }
  }

  async function handleDeleteSize(size) {
    const confirmDelete = window.confirm(
      `¿Eliminar el talle ${size}?`
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("variants")
      .delete()
      .eq("product_id", selectedProduct)
      .eq("size", size);

    if (error) {
      console.log(error);
      return;
    }

    await getSizes();

    if (onRefresh) {
      onRefresh();
    }
  }

  return (
    <div className="bg-white rounded-xl shadow p-6 mb-10">
      <h2 className="text-xl font-bold mb-4">
        Administrar Talles
      </h2>

      <div className="mb-4">
        <select
          value={selectedProduct}
          onChange={(e) =>
            setSelectedProduct(e.target.value)
          }
          className="border rounded px-3 py-2 w-full"
        >
          {products.map((product) => (
            <option
              key={product.id}
              value={product.id}
            >
              {product.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Nuevo talle"
          value={newSize}
          onChange={(e) =>
            setNewSize(e.target.value)
          }
          className="border rounded px-3 py-2 flex-1"
        />

        <button
          onClick={handleAddSize}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          Agregar
        </button>
      </div>

      <div className="space-y-2">
        {sizes.map((size) => (
          <div
            key={size}
            className="flex justify-between items-center border rounded p-3"
          >
            <span>{size}</span>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  handleRenameSize(size)
                }
                className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
              >
                Editar
              </button>

              <button
                onClick={() =>
                  handleDeleteSize(size)
                }
                className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}