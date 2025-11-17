import { useState, useEffect } from 'react'
import { 
  BarChart, 
  Bar, 
  LineChart,
  Line,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts'
// components
import { PageBreadcrumb } from '../../components'

const DashboardStatistic = ({ ppobSummary }) => {
  const statistics = [
    { 
      icon: 'mgc_group_line', 
      count: ppobSummary.totalUsers.toLocaleString(), 
      status: 'Total Pengguna', 
      variant: 'bg-primary/25 text-primary' 
    },
    { 
      icon: 'mgc_briefcase_line', 
      count: ppobSummary.totalAgents, 
      status: 'Total Agen', 
      variant: 'bg-success/25 text-success' 
    },
    { 
      icon: 'mgc_time_line', 
      count: ppobSummary.pendingTx, 
      status: 'Transaksi Tertunda', 
      variant: 'bg-warning/25 text-warning' 
    },
    { 
      icon: 'mgc_chart_line', 
      count: `${ppobSummary.successRate}%`, 
      status: 'Tingkat Keberhasilan', 
      variant: 'bg-info/25 text-info' 
    },
    { 
      icon: 'mgc_shopping_bag_3_line', 
      count: ppobSummary.totalProducts, 
      status: 'Total Produk', 
      variant: 'bg-purple-500/25 text-purple-600' 
    },
    { 
      icon: 'mgc_currency_dollar_line', 
      count: new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(ppobSummary.todayRevenue), 
      status: 'Pendapatan Hari Ini', 
      variant: 'bg-emerald-500/25 text-emerald-600' 
    },
  ];

  return (
    <div className="grid xl:grid-cols-3 lg:grid-cols-2 md:grid-cols-2 grid-cols-1 gap-6">
      {statistics.map((stat, idx) => {
        return (
          <div className="card" key={idx}>
            <div className="p-5">
              <div className="flex justify-between">
                <div className={`w-20 h-20 rounded-full inline-flex items-center justify-center ${stat.variant}`}>
                  <i className={`${stat.icon} text-4xl`}></i>
                </div>
                <div className="text-right">
                  <h3 className="text-gray-700 mt-1 text-2xl font-bold mb-5 dark:text-gray-300">{stat.count}</h3>
                  <p className="text-gray-500 mb-1 truncate dark:text-gray-400">{stat.status}</p>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

const TransactionChart = ({ chartData }) => {
  const formatCurrency = (value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-200 mb-2">
            {new Date(payload[0].payload.date).toLocaleDateString("id-ID", {
              day: "2-digit",
              month: "long",
              year: "numeric"
            })}
          </p>
          <p className="text-sm text-primary">
            Transaksi: <span className="font-semibold">{payload[0].value}</span>
          </p>
          <p className="text-sm text-success">
            Pendapatan: <span className="font-semibold">{formatCurrency(payload[1].value)}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-200">
          Tren Transaksi & Pendapatan (7 Hari Terakhir)
        </h3>
      </div>
      <div className="p-6">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="date"
              tickFormatter={(d) =>
                new Date(d).toLocaleDateString("id-ID", {
                  day: "2-digit",
                  month: "short",
                })
              }
              stroke="#6b7280"
            />
            <YAxis stroke="#6b7280" />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar
              dataKey="count"
              name="Jumlah Transaksi"
              fill="#3b82f6"
              radius={[8, 8, 0, 0]}
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#10b981"
              strokeWidth={3}
              name="Pendapatan (Rp)"
              activeDot={{ r: 6 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

const TopProductsTable = ({ topProducts }) => {
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="card">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-200">
          Produk Terlaris
        </h3>
      </div>
      
      <div className="relative overflow-x-auto">
        <table className="w-full divide-y divide-gray-300 dark:divide-gray-700">
          <thead className="bg-slate-300 bg-opacity-20 border-t dark:bg-slate-800 divide-gray-300 dark:border-gray-700">
            <tr>
              <th scope="col" className="py-3.5 ps-4 pe-3 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">
                #
              </th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">
                Produk
              </th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">
                Jumlah Transaksi
              </th>
              <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-gray-200">
                Volume (GMV)
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {topProducts.length > 0 ? (
              topProducts.map((p, i) => (
                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                  <td className="whitespace-nowrap py-4 ps-4 pe-3 text-sm font-medium text-gray-900 dark:text-gray-200">
                    {i + 1}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold text-gray-900 dark:text-gray-200">
                    {p.name}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-700 dark:text-gray-300">
                    {p.count} transaksi
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(p.totalRevenue)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className="text-center py-8 text-gray-500 dark:text-gray-400"
                >
                  Tidak ada data produk terlaris.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const DashboardHome = () => {
  const [ppobSummary, setPpobSummary] = useState({
    totalUsers: 0,
    totalAgents: 0,
    activeAgents: 0,
    pendingTx: 0,
    todayRevenue: 0,
    totalProducts: 0,
    successRate: 0,
  });
  const [chartData, setChartData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPpobData = async () => {
      try {
        setLoading(true);

        const [usersRes, agenRes, txRes, prodRes, orderRes] = await Promise.all([
          fetch("https://api.ditokoku.id/api/users"),
          fetch("https://api.ditokoku.id/api/users/agen"),
          fetch("https://api.ditokoku.id/api/tripay/topup"),
          fetch("https://api.ditokoku.id/api/products"),
          fetch("https://api.ditokoku.id/api/order-transaction?status=Sukses"),
        ]);

        const [usersJson, agenJson, txJson, prodJson, orderJson] =
          await Promise.all([
            usersRes.json(),
            agenRes.json(),
            txRes.json(),
            prodRes.json(),
            orderRes.json(),
          ]);

        const users = Array.isArray(usersJson)
          ? usersJson
          : usersJson.data || [];
        const agen = agenJson.data || [];
        const transactions = txJson.data || [];
        const products = Array.isArray(prodJson)
          ? prodJson
          : prodJson.data || [];
        const orders = orderJson.data || [];

        const todayStr = new Date().toISOString().split("T")[0];

        // Stats
        const totalUsers = users.length;
        const totalAgents = agen.length;
        const activeAgents = agen.filter((a) => a.is_active === 1).length;
        const pendingTx = transactions.filter(
          (t) => t.status === "UNPAID"
        ).length;
        const paidTx = transactions.filter((t) => t.status === "PAID");
        const todayRevenue = paidTx
          .filter((t) => t.created_at.startsWith(todayStr))
          .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
        const totalProducts = products.length;
        const successRate =
          transactions.length > 0
            ? ((paidTx.length / transactions.length) * 100).toFixed(2)
            : "0";

        // Chart (7 Hari Terakhir)
        const grouped = transactions.reduce((acc, t) => {
          const d = new Date(t.created_at);
          const key = d.toISOString().split("T")[0];
          if (!acc[key]) acc[key] = { date: key, revenue: 0, count: 0 };
          if (t.status === "PAID") {
            acc[key].revenue += parseFloat(t.amount || 0);
            acc[key].count += 1;
          }
          return acc;
        }, {});

        const last7 = Object.values(grouped)
          .sort(
            (a, b) =>
              new Date(a.date).getTime() - new Date(b.date).getTime()
          )
          .slice(-7);

        setChartData(last7);

        // Top Produk
        const productMap = {};

        orders.forEach((o) => {
          if (!o.product || !o.product.name) return;
          const key = o.product.name;
          const price = parseFloat(o.product.price || 0);
          if (!productMap[key]) {
            productMap[key] = { name: key, count: 0, totalRevenue: 0 };
          }
          productMap[key].count += 1;
          productMap[key].totalRevenue += price;
        });

        const topProductsList = Object.values(productMap)
          .sort((a, b) => b.totalRevenue - a.totalRevenue)
          .slice(0, 5);

        setTopProducts(topProductsList);

        setPpobSummary({
          totalUsers,
          totalAgents,
          activeAgents,
          pendingTx,
          todayRevenue,
          totalProducts,
          successRate: Number(successRate),
        });
      } catch (err) {
        console.error("Error fetching PPOB:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPpobData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      <PageBreadcrumb 
        title='Dashboard' 
        name='Dashboard PPOB' 
        breadCrumbItems={["Ditokoku", "Dashboard"]} 
      />

      {/* Header Banner */}
      <div className="card bg-gradient-to-r from-primary to-purple-600 mb-6">
        <div className="p-8">
          <h1 className="text-3xl font-bold text-white mb-2">Dasbor PPOB</h1>
          <p className="text-blue-100 text-lg">
            Ringkasan sistem payment point online bank{" "}
            <span className="font-semibold">O-Payment</span>
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <DashboardStatistic ppobSummary={ppobSummary} />

      {/* Transaction Chart */}
      <div className="mt-6">
        <TransactionChart chartData={chartData} />
      </div>

      {/* Top Products Table */}
      <div className="mt-6">
        <TopProductsTable topProducts={topProducts} />
      </div>
    </>
  )
};

export default DashboardHome