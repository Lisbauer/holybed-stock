export default function Dashboard({ data }) {
  
  function calculateDashboard(data) {
    let total = 0;
    let byProduct = {};
    let bySize = {};

    data.forEach((item) => {
      total += item.stock;

      const product = item.products.name;
      const size = item.size;

      // por producto
      if (!byProduct[product]) byProduct[product] = 0;
      byProduct[product] += item.stock;

      // por talle
      if (!bySize[size]) bySize[size] = 0;
      bySize[size] += item.stock;
    });

    return { total, byProduct, bySize };
  }

  const dashboard = calculateDashboard(data);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-10">

      {/* TOTAL GENERAL */}
      <div className="bg-white rounded-xl shadow p-4 border">
        <h3 className="text-gray-500 text-sm">Total de productos</h3>
        <p className="text-2xl font-bold">{dashboard.total}</p>
      </div>

      {/* SABANAS */}
      <div className="bg-purple-100 rounded-xl shadow p-4 border border-purple-300">
        <h3 className="text-sm text-purple-700">Total Sábanas</h3>
        <p className="text-2xl font-bold">
          {dashboard.byProduct["Sábanas"] || 0}
        </p>
      </div>

      {/* ACOLCHADOS */}
      <div className="bg-blue-100 rounded-xl shadow p-4 border border-blue-300">
        <h3 className="text-sm text-blue-700">Total Acolchados</h3>
        <p className="text-2xl font-bold">
          {dashboard.byProduct["Acolchados"] || 0}
        </p>
      </div>

      {/* TALLES 
      {Object.entries(dashboard.bySize).map(([size, value]) => (
        <div
          key={size}
          className="bg-gray-100 rounded-xl shadow p-4 border"
        >
          <h3 className="text-sm text-gray-600">
            Total {size}
          </h3>
          <p className="text-xl font-bold">{value}</p>
        </div>
      ))}*/}
    </div>
  );
}