import React, { useState, useEffect } from "react";
import {
  Package,
  BarChart3,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
} from "lucide-react";
import { productAPI, stockAPI } from "../services/apiService";
import { websocketService } from "../services/websocketService";
import BarcodeGenerator from "../components/BarcodeGenerator";

function Admin() {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: "",
    price: "",
    cost: "",
    stock: "",
    min_stock: "",
    barcode: "",
    category: "",
    supplier: "",
  });
  const [stockForm, setStockForm] = useState({
    quantity: "",
    cost: "",
    supplier: "",
    expired_date: "",
  });
  useEffect(() => {
    loadProducts();
    loadLowStockProducts();

    // Listen alert stok menipis dari WebSocket
    const unsubscribeLowStock = websocketService.listenForLowStockAlert(
      (data) => {
        if (data?.product) {
          setLowStockProducts((prev) => {
            // Hindari duplikat produk
            const exists = prev.some((p) => p.id === data.product.id);
            return exists ? prev : [...prev, data.product];
          });
        }
      }
    );

    // Cleanup listener saat unmount
    return () => {
      unsubscribeLowStock?.();
    };
  }, []); 

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await productAPI.getAll();
      setProducts(response.data.products || []);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadLowStockProducts = async () => {
    try {
      const response = await stockAPI.getLowStock();
      setLowStockProducts(response.data.products || []);
    } catch (error) {
      console.error("Error loading low stock products:", error);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...productForm,
        price: parseFloat(productForm.price),
        cost: parseFloat(productForm.cost),
        stock: parseInt(productForm.stock),
        min_stock: parseInt(productForm.min_stock),
      };

      if (selectedProduct) {
        await productAPI.update(selectedProduct.id, data);
      } else {
        await productAPI.create(data);
      }

      setShowProductModal(false);
      resetProductForm();
      loadProducts();
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Terjadi kesalahan saat menyimpan produk");
    } finally {
      setLoading(false);
    }
  };

  const handleStockSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;

    setLoading(true);
    try {
      const data = {
        quantity: parseInt(stockForm.quantity),
        cost: parseFloat(stockForm.cost),
        supplier: stockForm.supplier,
        expired_date: stockForm.expired_date || null,
      };

      await stockAPI.update(selectedProduct.id, data);

      setShowStockModal(false);
      resetStockForm();
      loadProducts();
    } catch (error) {
      console.error("Error updating stock:", error);
      alert("Terjadi kesalahan saat mengupdate stok");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!confirm("Apakah Anda yakin ingin menghapus produk ini?")) return;

    try {
      await productAPI.delete(productId);
      loadProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Terjadi kesalahan saat menghapus produk");
    }
  };

  const openProductModal = (product = null) => {
    if (product) {
      setSelectedProduct(product);
      setProductForm({
        name: product.name,
        price: product.price.toString(),
        cost: product.cost?.toString() || "",
        stock: product.stock.toString(),
        min_stock: product.min_stock?.toString() || "10",
        barcode: product.barcode || "",
        category: product.category || "",
        supplier: product.supplier || "",
      });
    } else {
      setSelectedProduct(null);
      resetProductForm();
    }
    setShowProductModal(true);
  };

  const openStockModal = (product) => {
    setSelectedProduct(product);
    resetStockForm();
    setShowStockModal(true);
  };

  const resetProductForm = () => {
    setProductForm({
      name: "",
      price: "",
      cost: "",
      stock: "",
      min_stock: "",
      barcode: "",
      category: "",
      supplier: "",
    });
    setSelectedProduct(null);
  };

  const resetStockForm = () => {
    setStockForm({
      quantity: "",
      cost: "",
      supplier: "",
      expired_date: "",
    });
  };

  const generateBarcode = () => {
    const barcode = Date.now().toString();
    setProductForm({ ...productForm, barcode });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Panel Admin</h1>
        <p className="text-gray-600">
          Kelola produk, stok, dan monitor penjualan
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: "products", label: "Produk", icon: Package },
            { id: "stock", label: "Stok Menipis", icon: AlertTriangle },
            { id: "reports", label: "Laporan", icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.id === "stock" && lowStockProducts.length > 0 && (
                  <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                    {lowStockProducts.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Products Tab */}
      {activeTab === "products" && (
        <div>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Daftar Produk
            </h2>
            <button
              onClick={() => openProductModal()}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Tambah Produk
            </button>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Produk
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Harga
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stok
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Barcode
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {product.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {product.category}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      Rp {product.price.toLocaleString("id-ID")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {product.stock}
                      </div>
                      {product.stock <= (product.min_stock || 10) && (
                        <div className="text-xs text-red-600">Stok menipis</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {product.barcode}
                      </div>
                      {product.barcode && (
                        <BarcodeGenerator
                          value={product.barcode}
                          size="small"
                        />
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openStockModal(product)}
                          className="text-green-600 hover:text-green-900 text-xs bg-green-100 px-2 py-1 rounded"
                        >
                          + Stok
                        </button>
                        <button
                          onClick={() => openProductModal(product)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Low Stock Tab */}
      {activeTab === "stock" && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Produk Stok Menipis ({lowStockProducts.length})
          </h2>

          {lowStockProducts.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                Tidak ada produk dengan stok menipis
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-lg shadow p-4 border-l-4 border-red-500"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Kategori: {product.category}
                      </p>
                      <div className="mt-2 flex items-center gap-4">
                        <span className="text-red-600 font-semibold">
                          Stok: {product.stock}
                        </span>
                        <span className="text-gray-500 text-sm">
                          Min: {product.min_stock || 10}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => openStockModal(product)}
                      className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
                    >
                      Tambah Stok
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === "reports" && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-6">
            Laporan Penjualan
          </h2>
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Fitur laporan akan tersedia segera</p>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {selectedProduct ? "Edit Produk" : "Tambah Produk"}
            </h3>

            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nama Produk
                </label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Harga Jual
                  </label>
                  <input
                    type="number"
                    required
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Harga Beli
                  </label>
                  <input
                    type="number"
                    value={productForm.cost}
                    onChange={(e) =>
                      setProductForm({ ...productForm, cost: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Stok Awal
                  </label>
                  <input
                    type="number"
                    required
                    value={productForm.stock}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stock: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min. Stok
                  </label>
                  <input
                    type="number"
                    value={productForm.min_stock}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        min_stock: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Barcode
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={productForm.barcode}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        barcode: e.target.value,
                      })
                    }
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={generateBarcode}
                    className="px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Generate
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kategori
                </label>
                <input
                  type="text"
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({ ...productForm, category: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier
                </label>
                <input
                  type="text"
                  value={productForm.supplier}
                  onChange={(e) =>
                    setProductForm({ ...productForm, supplier: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowProductModal(false);
                    resetProductForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Modal */}
      {showStockModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              Tambah Stok: {selectedProduct.name}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Stok saat ini: {selectedProduct.stock}
            </p>

            <form onSubmit={handleStockSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Jumlah Tambahan
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={stockForm.quantity}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, quantity: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Harga Beli per Unit
                </label>
                <input
                  type="number"
                  value={stockForm.cost}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, cost: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supplier
                </label>
                <input
                  type="text"
                  value={stockForm.supplier}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, supplier: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal Expired (opsional)
                </label>
                <input
                  type="date"
                  value={stockForm.expired_date}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, expired_date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowStockModal(false);
                    resetStockForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {loading ? "Menyimpan..." : "Tambah Stok"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
