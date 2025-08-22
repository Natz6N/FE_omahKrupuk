import { useState, useEffect } from "react";
import {
  Plus,
  AlertTriangle,
  ShoppingCart,
  Users,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Package,
  Calendar,
  Eye,
} from "lucide-react";
import { LineChart, ChartCard } from "../../components/Chart";
// import { transactionAPI, stockAPI } from "../../services/apiService";

// Stat Card
const StatCard = ({ title, value, color, icon: Icon, percentage, trend }) => (
  <div
    className={`${color} rounded-lg p-4 text-white relative overflow-hidden`}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm opacity-90">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
        {percentage && (
          <div className="flex items-center mt-1">
            <span className="text-xs opacity-75">{percentage} • 2025</span>
          </div>
        )}
      </div>
      <Icon className="w-8 h-8 opacity-75" />
    </div>
  </div>
);

// Low Stock Item Component
const LowStockItem = ({ product }) => (
  <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border w-full border-red-200">
    <div className="flex items-center space-x-3">
      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
      <div>
        <p className="font-medium text-gray-900">{product.name}</p>
        <p className="text-sm text-gray-600">Stok tersisa: {product.stock}</p>
      </div>
    </div>
    <div className="flex items-center space-x-2">
      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
        Menipis
      </span>
    </div>
  </div>
);

// Expired Item Component
const ExpiredItem = ({ product }) => (
  <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg border border-yellow-200">
    <div className="flex items-center space-x-3">
      <Calendar className="w-4 h-4 text-yellow-600" />
      <div>
        <p className="font-medium text-gray-900">{product.name}</p>
        <p className="text-sm text-gray-600">
          Expired: {new Date(product.expired_date).toLocaleDateString('id-ID')}
        </p>
      </div>
    </div>
    <div className="flex items-center space-x-2">
      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
        Kadaluarsa
      </span>
    </div>
  </div>
);

export default function Home() {
  const [revenueData, setRevenueData] = useState(null);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [expiredProducts, setExpiredProducts] = useState([]);
  const [selectedYear, setSelectedYear] = useState('2025');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedYear]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch revenue reports
      const reportsResponse = await transactionAPI.getReports({ 
        year: selectedYear,
        type: 'monthly'
      });
      
      // Process revenue data for chart
      if (reportsResponse.data?.data) {
        const monthlyData = reportsResponse.data.data;
        setRevenueData({
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [
            {
              label: 'Revenue',
              data: monthlyData.map(item => item.revenue || 0),
              borderColor: '#3B82F6',
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              pointBackgroundColor: '#3B82F6',
              pointBorderColor: '#ffffff',
              pointBorderWidth: 2,
            },
            {
              label: 'Transaksi',
              data: monthlyData.map(item => item.transactions || 0),
              borderColor: '#10B981',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              pointBackgroundColor: '#10B981',
              pointBorderColor: '#ffffff',
              pointBorderWidth: 2,
            }
          ]
        });
      }

      // Fetch low stock products
      const lowStockResponse = await stockAPI.getLowStock();
      if (lowStockResponse.data?.data) {
        setLowStockProducts(lowStockResponse.data.data);
      }

      // Fetch expired products
      const expiredResponse = await stockAPI.getExpired();
      if (expiredResponse.data?.data) {
        setExpiredProducts(expiredResponse.data.data);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      
      // Mock data for development/fallback
      setRevenueData({
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
          {
            label: 'Revenue',
            data: [2500000000, 3200000000, 2800000000, 3500000000, 4100000000, 3700000000, 4200000000, 3900000000, 4400000000, 4800000000, 4600000000, 5200000000],
            borderColor: '#3B82F6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            pointBackgroundColor: '#3B82F6',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
          },
          {
            label: 'Transaksi',
            data: [850000000, 920000000, 780000000, 1100000000, 1250000000, 1180000000, 1350000000, 1280000000, 1420000000, 1550000000, 1480000000, 1650000000],
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            pointBackgroundColor: '#10B981',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
          }
        ]
      });

      setLowStockProducts([
        { id: 1, name: 'Indomie Goreng', stock: 3 },
        { id: 2, name: 'Aqua 600ml', stock: 5 },
        { id: 3, name: 'Teh Botol Sosro', stock: 2 },
      ]);

      setExpiredProducts([
        { id: 1, name: 'Roti Tawar', expired_date: '2025-08-15' },
        { id: 2, name: 'Susu UHT', expired_date: '2025-08-20' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex p-2 mt-[70px] items-center w-full h-full overflow-y-auto">
      <div className="grid lg:grid-cols-3 lg:grid-rows-3 lg:gap-3 gap-2 w-full h-full md:grid-cols-2 md:grid-rows-2 grid-cols-1">
        <div className="md:col-span-2">
          <div className="grid w-full h-full grid-cols-1 grid-rows-1 lg:grid-cols-3 lg:grid-rows-2 gap-4 md:grid-cols-2 md:grid-rows-3">
            <StatCard
              title="Total Item terjual"
              value="1200"
              color="bg-blue-500"
              icon={ShoppingCart}
              percentage="-7.92%"
            />
            <StatCard
              title="Revenue"
              value="329392"
              color="bg-green-500"
              icon={TrendingUp}
              percentage="-16.24%"
            />
            <StatCard
              title="Total Transaksi"
              value="1200"
              color="bg-red-500"
              icon={ShoppingCart}
              percentage="+3.48%"
            />
            <StatCard
              title="Stok Warning"
              value="3"
              color="bg-yellow-500"
              icon={AlertTriangle}
            />
            <StatCard
              title="Pelanggan Baru"
              value="1200"
              color="bg-teal-500"
              icon={Users}
              percentage="+8.52%"
            />
            <StatCard
              title="Pelanggan aktif"
              value="1200"
              color="bg-indigo-500"
              icon={Users}
              percentage="+8.52%"
            />
          </div>
        </div>

        {/* Chart Section */}
        <div className="lg:col-span-2 lg:row-span-2 lg:col-start-1 lg:row-start-2">
          <ChartCard 
            title="Revenue & Transaksi Bulanan"
            showYearSelector={true}
            selectedYear={selectedYear}
            onYearChange={setSelectedYear}
            className="h-full"
          >
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              </div>
            ) : revenueData ? (
              <LineChart data={revenueData} height="h-full" />
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                Data tidak tersedia
              </div>
            )}
          </ChartCard>
        </div>

        {/* Stock Monitoring Section */}
        <div className="lg:row-span-3 lg:col-start-3 lg:row-start-1">
          <div className="bg-white rounded-lg p-6 shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Monitor Stok
              </h3>
            </div>

            <div className="space-y-4 h-full overflow-y-auto">
              {/* Low Stock Section */}
              <div>
                <div className="flex items-center mb-3">
                  <AlertTriangle className="w-4 h-4 text-red-500 mr-2" />
                  <h4 className="font-medium text-gray-900">Stok Menipis</h4>
                  <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                    {lowStockProducts.length}
                  </span>
                </div>
                
                <div className="space-y-2 mb-6">
                  {loading ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-500"></div>
                    </div>
                  ) : lowStockProducts.length > 0 ? (
                    lowStockProducts.map((product) => (
                      <LowStockItem key={product.id} product={product} />
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">
                      <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Tidak ada stok menipis</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Expired Products Section */}
              <div>
                <div className="flex items-center mb-3">
                  <Calendar className="w-4 h-4 text-yellow-500 mr-2" />
                  <h4 className="font-medium text-gray-900">Produk Kadaluarsa</h4>
                  <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                    {expiredProducts.length}
                  </span>
                </div>
                
                <div className="space-y-2">
                  {loading ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-500"></div>
                    </div>
                  ) : expiredProducts.length > 0 ? (
                    expiredProducts.map((product) => (
                      <ExpiredItem key={product.id} product={product} />
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">
                      <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Tidak ada produk kadaluarsa</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="pt-4 border-t">
                <h4 className="font-medium text-gray-900 mb-3">Aksi Cepat</h4>
                <div className="space-y-2">
                  <button className="w-full flex items-center justify-between p-3 text-left bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                    <div className="flex items-center">
                      <Eye className="w-4 h-4 text-blue-600 mr-2" />
                      <span className="text-sm text-blue-800">Lihat Semua Stok</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-blue-600" />
                  </button>
                  
                  <button className="w-full flex items-center justify-between p-3 text-left bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                    <div className="flex items-center">
                      <Plus className="w-4 h-4 text-green-600 mr-2" />
                      <span className="text-sm text-green-800">Tambah Produk</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-green-600" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}