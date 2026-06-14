import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export default function ProductManager({ onRefresh }) {
  const [products, setProducts] = useState([]);
  const [newProduct, setNewProduct] = useState("");
  const [editing, setEditing] = useState({});

  useEffect(() => {
    getProducts();
  }, []);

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

  // AGREGAR PRODUCTO
  async function handleAddProduct() {
    if (!newProduct.trim()) return;

    const { error } = await supabase
      .from("products")
      .insert({
        name: newProduct.trim(),
      });

    if (error) {
      console.log(error);
      return;
    }

    setNewProduct("");
    getProducts();

    if (onRefresh) {
      onRefresh();
    }
  }

  // EDITAR PRODUCTO
  async function handleSaveProduct(id) {
    const name = editing[id];

    if (!name?.trim()) return;

    const { error } = await supabase
      .from("products")
      .update({
        name: name.trim(),
      })
      .eq("id", id);

    if (error) {
      console.log(error);
      return;
    }

    setEditing((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });

    getProducts();

    if (onRefresh) {
      onRefresh();
    }
  }

  // ELIMINAR PRODUCTO
  async function handleDeleteProduct(id) {
    const confirmDelete = window.confirm(
      "Se eliminará el producto y TODAS sus variantes. ¿Continuar?"
    );

    if (!confirmDelete) return;

    // eliminar variantes primero
    const { error: variantsError } = await supabase
      .from("variants")
      .delete()
      .eq("product_id", id);

    if (variantsError) {
      console.log(variantsError);
      return;
    }

    // eliminar producto
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      console.log(error);
      return;
    }

    getProducts();

    if (onRefresh) {
      onRefresh();
    }
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow mb-10">
      <h2 className="text-xl font-bold mb-4">
        Administrar Productos
      </h2>

      {/* NUEVO PRODUCTO */}
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          placeholder="Nuevo producto"
          value={newProduct}
          onChange={(e) =>
            setNewProduct(e.target.value)
          }
          className="border rounded px-3 py-2 flex-1"
        />

        <button
          onClick={handleAddProduct}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Agregar
        </button>
      </div>

      {/* LISTA */}
      <div className="space-y-3">
        {products.map((product) => (
          <div
            key={product.id}
            className="border rounded p-3 flex justify-between items-center"
          >
            <input
              type="text"
              value={
                editing[product.id] !== undefined
                  ? editing[product.id]
                  : product.name
              }
              onChange={(e) =>
                setEditing((prev) => ({
                  ...prev,
                  [product.id]: e.target.value,
                }))
              }
              className="border rounded px-3 py-2 flex-1 mr-4"
            />

            <div className="flex gap-2">
              <button
                onClick={() =>
                  handleSaveProduct(product.id)
                }
                className="bg-blue-500 text-white px-3 py-2 rounded"
              >
                Guardar
              </button>

              <button
                onClick={() =>
                  handleDeleteProduct(product.id)
                }
                className="bg-red-500 text-white px-3 py-2 rounded"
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