import { useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import Dashboard from "./Dashboard";

export default function StockTable({
  data,
  setData,
}) {
  const [editedValues, setEditedValues] =
    useState({});

  // ============================
  // INPUT
  // ============================

  function handleInputChange(id, value) {
    setEditedValues((prev) => ({
      ...prev,
      [id]: value,
    }));
  }

  // ============================
  // GUARDAR
  // ============================

  async function handleSave(id) {
    const newStock = Number(
      editedValues[id]
    );

    if (isNaN(newStock)) return;

    const { error } = await supabase
      .from("variants")
      .update({
        stock: newStock,
      })
      .eq("id", id);

    if (error) {
      console.log(error);
      return;
    }

    // Actualización local
    setData((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              stock: newStock,
            }
          : item
      )
    );

    // limpiar edición
    setEditedValues((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }

  // ============================
  // ELIMINAR
  // ============================

  async function handleDelete(id) {
    if (
      !window.confirm(
        "¿Eliminar este item?"
      )
    )
      return;

    const { error } = await supabase
      .from("variants")
      .delete()
      .eq("id", id);

    if (error) {
      console.log(error);
      return;
    }

    setData((prev) =>
      prev.filter(
        (item) => item.id !== id
      )
    );
  }

  // ============================
  // ORDEN TALLES
  // ============================

  const sizeOrder = [
    "1.5 Plaza",
    "2.5 Plazas",
    "Queen",
    "King",
  ];

  // ORDEN PRODUCTOS (FIJO)
  const productOrder = [
    "Acolchados",
    "Sábanas",
  ];

  // ============================
  // AGRUPAR
  // ============================

  const groupedData = useMemo(() => {
    const grouped = {};

    data.forEach((item) => {
      const product =
        item.products.name;

      const size = item.size;

      if (!grouped[product])
        grouped[product] = {};

      if (!grouped[product][size])
        grouped[product][size] = [];

      grouped[product][size].push(
        item
      );
    });

    return grouped;
  }, [data]);

  function getTotalStock(items) {
    return items.reduce(
      (acc, item) =>
        acc + item.stock,
      0
    );
  }

  return (
    <div className="p-6 space-y-12">

      {productOrder.map((product) => {

        const sizes = groupedData[product];

        if (!sizes) return null;

        const isSabana =
          product === "Sábanas";

        return (
          <div key={product}>

            <h2
              className={`text-2xl font-bold mb-6 pb-2 border-b ${
                isSabana
                  ? "text-purple-600 border-purple-300"
                  : "text-blue-600 border-blue-300"
              }`}
            >
              {product}
            </h2>             {sizeOrder.map((size) => {

              const items = sizes[size];

              if (!items) return null;

              return (
                <div
                  key={size}
                  className="mb-8 p-5 rounded-xl border bg-white shadow-sm"
                >

                  <div className="flex justify-between items-center mb-4">

                    <h3 className="text-lg font-semibold">
                      {size}
                    </h3>

                    <span className="text-sm bg-gray-200 px-3 py-1 rounded-full">
                      Total: {getTotalStock(items)}
                    </span>

                  </div>

                  <table className="w-full border rounded overflow-hidden">

                    <thead>
                      <tr className="bg-gray-100">
                        <th className="py-2">
                          Color
                        </th>

                        <th>
                          Stock
                        </th>

                        <th>
                          Acciones
                        </th>
                      </tr>
                    </thead>

                    <tbody>

                      {items.map((item) => (

                        <tr
                          key={item.id}
                          className="text-center border-t hover:bg-gray-50"
                        >

                          <td className="py-2">
                            {item.color}
                          </td>

                          <td>

                            <div className="flex items-center justify-center gap-2">

                              <input
                                type="number"
                                value={
                                  editedValues[item.id] !== undefined
                                    ? editedValues[item.id]
                                    : item.stock
                                }
                                onChange={(e) =>
                                  handleInputChange(
                                    item.id,
                                    e.target.value
                                  )
                                }
                                onKeyDown={(e) => {

                                  if (e.key === "Enter") {

                                    handleSave(item.id);

                                  }

                                }}
                                className={`w-20 border rounded px-2 py-1 text-center focus:outline-none focus:ring-2 focus:ring-purple-400 ${
                                  editedValues[item.id] !== undefined
                                    ? "border-yellow-400"
                                    : ""
                                }`}
                              />

                              <button
                                onClick={() =>
                                  handleSave(item.id)
                                }
                                className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                              >
                                ✓
                              </button>

                            </div>

                          </td>

                          <td>

                            <button
                              onClick={() =>
                                handleDelete(item.id)
                              }
                              className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                            >
                              Eliminar
                            </button>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>
              );

            })}           </div>

        );

      })}

      <Dashboard data={data} />

    </div>

  );

}