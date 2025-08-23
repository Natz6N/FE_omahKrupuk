import { useState, useEffect, useMemo } from "react";
import {
  DollarSign,
  AlertTriangle,
  ShoppingCart,
  Users,
  TrendingUp,
  Package,
  Calendar,
  TrendingDown,
} from "lucide-react";
import { LineChart, ChartCard } from "../../components/Chart";
// Ganti dengan path service API Anda yang sebenarnya
// import { dashboardAPI } from "../../services/apiService"; 

// --- MOCK API (Hapus jika sudah ada service asli) ---
const dashboardAPI = {
  getAnalytics: () => new Promise(resolve => setTimeout(() => resolve({
    data: {
      success: true,
      data: {
        kpi: {
          today_sales: { total_amount: 5250000, total_transactions: 45, total_items: 120, total_profit: 1850000 },
          month_sales: { total_amount: 152300000, total_transactions: 1240, total_items: 3105, total_profit: 45700000 },
          stock_warnings: { low_stock: 8, out_of_stock: 3 },
          total_products: 250,
          expiring_soon_count: 5,
        },
        charts: {
          sales_daily: { "2025-08-16": 4800000, "2025-08-17": 5100000, "2025-08-18": 4950000, "2025-08-19": 5300000, "2025-08-20": 5500000, "2025-08-21": 5200000, "2025-08-22": 5250000 },
          revenue_by_category: [ { category_name: "Makanan Ringan", total_revenue: 65400000 }, { category_name: "Minuman", total_revenue: 42100000 }, { category_name: "Sembako", total_revenue: 35200000 } ],
        },
        tables: {
          monthly_summary: [
            { year: 2025, month: 3, month_name: "March", total_revenue: 140000000, total_transactions: 1100 },
            { year: 2025, month: 4, month_name: "April", total_revenue: 145000000, total_transactions: 1150 },
            { year: 2025, month: 5, month_name: "May", total_revenue: 160000000, total_transactions: 1300 },
            { year: 2025, month: 6, month_name: "June", total_revenue: 155000000, total_transactions: 1250 },
            { year: 2025, month: 7, month_name: "July", total_revenue: 162000000, total_transactions: 1350 },
            { year: 2025, month: 8, month_name: "August", total_revenue: 152300000, total_transactions: 1240 },
          ],
          best_selling_products: [ { product_id: 1, variant_name: 'Goreng', total_sold: 520, product: { name: 'Indomie' } }, { product_id: 2, variant_name: '600ml', total_sold: 450, product: { name: 'Aqua' } } ],
          worst_selling_products: [ { product_id: 10, variant_name: 'Kaleng', total_sold: 5, product: { name: 'Sarden ABC' } }, { product_id: 12, variant_name: 'Original', total_sold: 8, product: { name: 'Biskuit Roma' } } ],
        }
      }
    }
  }), 1000))
};
// --- END MOCK API ---

// Helper untuk format mata uang
const formatCurrency = (value) => {
  if (value === null || value === undefined) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
};

// Helper untuk format angka
const formatNumber = (value) => {
  if (value === null || value === undefined) return "0";
  return new Intl.NumberFormat("id-ID").format(value);
};

const StatCard = ({ title, value, color, icon: Icon, period }) => (
  <div className={`${color} rounded-lg p-4 text-white relative overflow-hidden`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm opacity-90">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
        {period && <span className="text-xs opacity-75">{period}</span>}
      </div>
      <Icon className="w-10 h-10 opacity-60 absolute -right-2 -bottom-2" />
    </div>
  </div>
);

const ProductPerfItem = ({ product, icon: Icon, color }) => (
  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
    <div className="flex items-center space-x-3">
      <Icon className={`w-4 h-4 ${color}`} />
      <div>
        <p className="font-medium text-gray-900 text-sm">{product.product.name}</p>
        <p className="text-xs text-gray-600">{product.variant_name}</p>
      </div>
    </div>
    <span className="px-2 py-1 bg-gray-200 text-gray-800 text-xs rounded-full font-medium">
      {formatNumber(product.total_sold)} terjual
    </span>
  </div>
);


export default function Home() {
  const [dashboardData, setDashboardData] = useState(null);
  const [selectedYear, setSelectedYear] = useState('2025');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Cukup panggil satu endpoint
        const response = await dashboardAPI.getAnalytics({ year: selectedYear });
        if (response.data?.success) {
          setDashboardData(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [selectedYear]);

  // Siapkan data untuk chart menggunakan useMemo
  const chartData = useMemo(() => {
    if (!dashboardData?.tables?.monthly_summary) return null;

    const summary = dashboardData.tables.monthly_summary;
    const labels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const revenueDataset = Array(12).fill(0);
    const transactionDataset = Array(12).fill(0);

    summary.forEach(item => {
      // month is 1-based, array is 0-based
      const monthIndex = item.month - 1;
      if(monthIndex >= 0 && monthIndex < 12) {
        revenueDataset[monthIndex] = item.total_revenue;
        transactionDataset[monthIndex] = item.total_transactions;
      }
    });

    return {
      labels,
      datasets: [
        {
          label: 'Revenue',
          data: revenueDataset,
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.3,
        },
        {
          label: 'Transaksi',
          data: transactionDataset,
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.3,
        },
      ],
    };
  }, [dashboardData]);


  const kpi = dashboardData?.kpi;

  return (
    <div className="p-4 mt-[70px] w-full h-full overflow-y-auto bg-gray-50">
      <div className="grid lg:grid-cols-3 lg:gap-6 gap-4 w-full h-full">
        {/* Main Content (Left and Center) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <StatCard
              title="Revenue Bulan Ini"
              value={formatCurrency(kpi?.month_sales?.total_amount)}
              color="bg-blue-500"
              icon={TrendingUp}
              period="Bulan Ini"
            />
            <StatCard
              title="Profit Bulan Ini"
              value={formatCurrency(kpi?.month_sales?.total_profit)}
              color="bg-green-500"
              icon={DollarSign}
              period="Bulan Ini"
            />
            <StatCard
              title="Transaksi Bulan Ini"
              value={formatNumber(kpi?.month_sales?.total_transactions)}
              color="bg-indigo-500"
              icon={ShoppingCart}
              period="Bulan Ini"
            />
            <StatCard
              title="Item Terjual (Bulan)"
              value={formatNumber(kpi?.month_sales?.total_items)}
              color="bg-sky-500"
              icon={Package}
              period="Bulan Ini"
            />
            <StatCard
              title="Peringatan Stok"
              value={formatNumber(
                (kpi?.stock_warnings?.low_stock || 0) +
                (kpi?.stock_warnings?.out_of_stock || 0)
              )}
              color="bg-yellow-500"
              icon={AlertTriangle}
            />
             <StatCard
              title="Revenue Hari Ini"
              value={formatCurrency(kpi?.today_sales?.total_amount)}
              color="bg-gray-700"
              icon={TrendingUp}
              period="Hari Ini"
            />
          </div>

          {/* Chart Section */}
          <ChartCard
            title="Revenue & Transaksi Bulanan"
            showYearSelector={true}
            selectedYear={selectedYear}
            onYearChange={setSelectedYear}
          >
            {loading ? (
              <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              </div>
            ) : chartData ? (
              <LineChart data={chartData} />
            ) : (
              <div className="flex items-center justify-center h-96 text-gray-500">
                Data tidak tersedia
              </div>
            )}
          </ChartCard>
        </div>

        {/* Side Content (Right) */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg p-6 shadow-sm h-full flex flex-col">
            <h3 className="text-lg font-semibold mb-4">Performa Produk</h3>
            <div className="flex-grow space-y-6 overflow-y-auto">
              
              {/* Best Selling */}
              <div>
                <div className="flex items-center mb-3">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                  <h4 className="font-medium">Produk Terlaris</h4>
                </div>
                <div className="space-y-2">
                  {loading ? (
                    <p className="text-sm text-gray-500">Memuat...</p>
                  ) : (
                    dashboardData?.tables?.best_selling_products?.map((product) => (
                      <ProductPerfItem key={product.id} product={product} icon={TrendingUp} color="text-green-500" />
                    ))
                  )}
                </div>
              </div>

              {/* Worst Selling */}
              <div>
                <div className="flex items-center mb-3">
                  <TrendingDown className="w-4 h-4 text-red-500 mr-2" />
                  <h4 className="font-medium">Produk Kurang Laris</h4>
                </div>
                <div className="space-y-2">
                   {loading ? (
                    <p className="text-sm text-gray-500">Memuat...</p>
                  ) : (
                    dashboardData?.tables?.worst_selling_products?.map((product) => (
                      <ProductPerfItem key={product.id} product={product} icon={TrendingDown} color="text-red-500" />
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}