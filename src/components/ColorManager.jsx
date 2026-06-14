import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function ColorManager({ onRefresh }) {
  const [products, setProducts] = useState([]);
const [selectedProduct, setSelectedProduct] = useState(null);
  const [colors, setColors] = useState([]);
  const [newColor, setNewColor] = useState("");

  useEffect(() => {
    getProducts();
  }, []);

useEffect(() => {
  if (
    products.length > 0 &&
    selectedProduct === null
  ) {
    setSelectedProduct(products[0].id);
  }
}, [products, selectedProduct]);

  useEffect(() => {
    if (selectedProduct) {
      getColors();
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

    setProducts(data);
  }

  async function getColors() {
    const { data, error } = await supabase
      .from("variants")
      .select("color")
      .eq("product_id", selectedProduct);

    if (error) {
      console.log(error);
      return;
    }

    const uniqueColors = [
      ...new Set(data.map((item) => item.color)),
    ];

    setColors(uniqueColors);
  }

  async function handleAddColor() {
    if (!newColor.trim()) return;

    // obtener todos los talles del producto
    const { data: variants, error } = await supabase
      .from("variants")
      .select("size")
      .eq("product_id", selectedProduct)

    if (error) {
      console.log(error);
      return;
    }

    const sizes = [
      ...new Set(variants.map((v) => v.size)),
    ];

    // verificar que el color no exista
    const colorExists = colors.some(
      (c) =>
        c.toLowerCase() ===
        newColor.trim().toLowerCase()
    );

    if (colorExists) {
      alert("Ese color ya existe.");
      return;
    }

    const rows = sizes.map((size) => ({
      product_id: selectedProduct,
      size,
      color: newColor.trim(),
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

    setNewColor("");
    await getColors();

    if (onRefresh) {
      onRefresh();
    }
  }

  async function handleRenameColor(oldColor) {
    const newName = prompt(
      "Nuevo nombre del color:",
      oldColor
    );

    if (!newName?.trim()) return;

    const { error } = await supabase
      .from("variants")
      .update({
        color: newName.trim(),
      })
      .eq("product_id", selectedProduct)
      .eq("color", oldColor);

    if (error) {
      console.log(error);
      return;
    }

    await getColors();

    if (onRefresh) {
      onRefresh();
    }
  }

  async function handleDeleteColor(color) {
    const confirmDelete = window.confirm(
      `¿Eliminar el color ${color}?`
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("variants")
      .delete()
      .eq("product_id", selectedProduct)
      .eq("color", color);

    if (error) {
      console.log(error);
      return;
    }

    await getColors();

    if (onRefresh) {
      onRefresh();
    }
  }

  return (
    <div className="bg-white rounded-xl shadow p-6 mb-10">
      <h2 className="text-xl font-bold mb-4">
        Administrar Colores
      </h2>

      <div className="mb-4">
<select
  value={selectedProduct ?? ""}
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
          placeholder="Nuevo color"
          value={newColor}
          onChange={(e) =>
            setNewColor(e.target.value)
          }
          className="border rounded px-3 py-2 flex-1"
        />

        <button
          onClick={handleAddColor}
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          Agregar
        </button>
      </div>

      <div className="space-y-2">
        {colors.map((color) => (
          <div
            key={color}
            className="flex justify-between items-center border rounded p-3"
          >
            <span>{color}</span>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  handleRenameColor(color)
                }
                className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
              >
                Editar
              </button>

              <button
                onClick={() =>
                  handleDeleteColor(color)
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