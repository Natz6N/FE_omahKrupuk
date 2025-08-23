import React, { useState, useEffect } from "react";
// DIUBAH: Mengimpor fungsi dari file utilitas Anda
import { formatCurrency, isLowStock } from "../../utils/formatters"; // Sesuaikan path ini
import { apiService, productAPI } from "../../services/apiService";
import { useNavigate } from "react-router-dom";
// =================================================================
// == KOMPONEN FORM MODAL UNTUK TAMBAH & EDIT PRODUK
// =================================================================
const ProductFormModal = ({ isOpen, onClose, onSave, product, categories }) => {
  const isEditing = !!product;
  const initialFormState = {
    name: "",
    description: "",
    category_id: "",
    brand: "",
    has_expiry: true,
    variants: [
      { variant_name: "", selling_price: "", barcode: "", unit: "pcs" },
    ],
  };

  const [form, setForm] = useState(initialFormState);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (isEditing && product) {
        setForm({
          ...product,
          variants:
            product.active_variants.length > 0
              ? product.active_variants
              : initialFormState.variants,
        });
      } else {
        setForm(initialFormState);
      }
    }
  }, [product, isEditing, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleVariantChange = (index, e) => {
    const newVariants = [...form.variants];
    newVariants[index][e.target.name] = e.target.value;
    setForm({ ...form, variants: newVariants });
  };

  const addVariant = () => {
    setForm({
      ...form,
      variants: [
        ...form.variants,
        { variant_name: "", selling_price: "", barcode: "", unit: "pcs" },
      ],
    });
  };

  const removeVariant = (index) => {
    const newVariants = form.variants.filter((_, i) => i !== index);
    setForm({ ...form, variants: newVariants });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave(form, product?.id);
      onClose();
    } catch (error) {
      console.error("Gagal menyimpan produk:", error);
      alert(`Gagal menyimpan: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">
          {isEditing ? "Edit Produk" : "Tambah Produk Baru"}
        </h2>
        <form onSubmit={handleSubmit}>
          {/* Product Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Nama Produk"
              className="p-2 border rounded"
              required
            />
            <input
              name="brand"
              value={form.brand}
              onChange={handleChange}
              placeholder="Merek"
              className="p-2 border rounded"
            />
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Deskripsi"
              className="p-2 border rounded md:col-span-2"
            />
            <select
              name="category_id"
              value={form.category_id}
              onChange={handleChange}
              className="p-2 border rounded"
              required
            >
              <option value="">Pilih Kategori</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                name="has_expiry"
                checked={form.has_expiry}
                onChange={handleChange}
              />
              <span>Memiliki tanggal kedaluwarsa</span>
            </label>
          </div>

          {/* Variants Section */}
          <h3 className="text-lg font-semibold border-t pt-4 mt-4">
            Varian Produk
          </h3>
          {form.variants.map((variant, index) => (
            <div
              key={index}
              className="grid grid-cols-1 md:grid-cols-4 gap-2 border p-3 rounded mt-2 relative"
            >
              <input
                name="variant_name"
                value={variant.variant_name}
                onChange={(e) => handleVariantChange(index, e)}
                placeholder="Nama Varian"
                className="p-2 border rounded"
                required
              />
              <input
                type="number"
                name="selling_price"
                value={variant.selling_price}
                onChange={(e) => handleVariantChange(index, e)}
                placeholder="Harga Jual"
                className="p-2 border rounded"
                required
              />
              <input
                name="barcode"
                value={variant.barcode}
                onChange={(e) => handleVariantChange(index, e)}
                placeholder="Barcode"
                className="p-2 border rounded"
              />
              <input
                name="unit"
                value={variant.unit}
                onChange={(e) => handleVariantChange(index, e)}
                placeholder="Satuan (pcs)"
                className="p-2 border rounded"
              />
              {form.variants.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeVariant(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold text-xs"
                >
                  X
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addVariant}
            className="mt-2 text-blue-500 hover:text-blue-700"
          >
            + Tambah Varian
          </button>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 mt-6 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-300 px-4 py-2 rounded"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-blue-300"
            >
              {isSubmitting ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// =================================================================
// == KOMPONEN HALAMAN UTAMA PRODUK
// =================================================================
export default function ProductPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate(); // Inisialisasi hook navigate

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
 
  const fetchProducts = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      const response = await productAPI.getAll({ page });
      const responseData = response.data.data;
      setProducts(responseData.data);
      setPagination({ ...responseData });
    } catch (err) {
      console.error("Gagal mengambil data produk:", err);
      setError("Tidak dapat memuat data produk.");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await apiService.get("/categories");
      setCategories(response.data.data || []);
    } catch (err) {
      console.error("Gagal mengambil data kategori:", err);
    }
  };

  useEffect(() => {
    fetchProducts(1);
    fetchCategories();
  }, []);

  const handleSave = async (data, productId) => {
    if (productId) {
      await productAPI.update(productId, data);
      alert("Produk berhasil diperbarui!");
    } else {
      await productAPI.create(data);
      alert("Produk berhasil ditambahkan!");
    }
    fetchProducts(pagination.current_page);
  };

  const handleDelete = async (productId) => {
    if (window.confirm("Yakin ingin menghapus produk ini?")) {
      try {
        await productAPI.remove(productId);
        alert("Produk berhasil dihapus!");
        fetchProducts(pagination.current_page);
      } catch (err) {
        console.error("Gagal menghapus produk:", err);
        alert("Gagal menghapus produk.");
      }
    }
  };

 const handlePrintBarcode = (variantId) => {
    const printUrl = `/print/barcode/${variantId}`;
    window.open(printUrl, '_blank');
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const renderContent = () => {
    if (loading)
      return (
        <tr>
          <td colSpan="5" className="text-center py-8">
            Loading...
          </td>
        </tr>
      );
    if (error)
      return (
        <tr>
          <td colSpan="5" className="text-center py-8 text-red-500">
            {error}
          </td>
        </tr>
      );
    if (products.length === 0)
      return (
        <tr>
          <td colSpan="5" className="text-center py-8 text-gray-500">
            Tidak ada data produk.
          </td>
        </tr>
      );

    return products.map((product, index) => (
      <tr key={product.id} className="hover:bg-gray-50 align-top">
        <td className="px-4 py-3 border text-center">
          {(pagination.from || 0) + index}
        </td>
        <td className="px-4 py-3 border">
          <p className="font-semibold">{product.name}</p>
          <p className="text-sm text-gray-600">{product.description}</p>
        </td>
        <td className="px-4 py-3 border">{product.category?.name || "N/A"}</td>
        <td className="px-4 py-3 border">
          {product.active_variants.length > 0 ? (
            <ul className="space-y-3">
              {product.active_variants.map((variant) => {
                const stock = variant.current_stock;
                // BARU: Cek apakah stok rendah menggunakan utilitas
                const lowStock = stock
                  ? isLowStock(stock.quantity, stock.min_stock)
                  : false;

                return (
                  <li
                    key={variant.id}
                    className="flex justify-between items-center gap-2"
                  >
                    <div>
                      <p>{variant.variant_name}</p>
                      {/* DIUBAH: Menggunakan formatCurrency dari utils */}
                      <p className="text-sm text-blue-600 font-medium">
                        {formatCurrency(variant.selling_price)}
                      </p>
                      {/* BARU: Memberi style jika stok rendah */}
                      <p
                        className={`text-xs ${
                          lowStock ? "text-red-500 font-bold" : "text-gray-500"
                        }`}
                      >
                        Stok: {stock?.quantity ?? 0} {lowStock && "(Rendah)"}
                      </p>
                    </div>
                    <button
                      onClick={() => handlePrintBarcode(variant.id)}
                      className="bg-indigo-500 text-white px-2 py-1 rounded text-sm hover:bg-indigo-600"
                    >
                      Print
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <span className="text-gray-400 text-sm">Tidak ada varian</span>
          )}
        </td>
        <td className="px-4 py-3 border">
          <div className="flex flex-col items-start gap-2">
            <button
              onClick={() => openEditModal(product)}
              className="bg-yellow-500 text-white px-3 py-1 rounded text-sm w-full hover:bg-yellow-600"
            >
              Edit
            </button>
            <button
              onClick={() => handleDelete(product.id)}
              className="bg-red-500 text-white px-3 py-1 rounded text-sm w-full hover:bg-red-600"
            >
              Hapus
            </button>
          </div>
        </td>
      </tr>
    ));
  };

  return (
    <>
      <ProductFormModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={handleSave}
        product={editingProduct}
        categories={categories}
      />
      <div className="p-4 md:px-5 md:pt-[70px] w-full h-full overflow-auto">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">Daftar Produk</h1>
          <button
            onClick={openAddModal}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            + Tambah Produk
          </button>
        </div>
        <div className="overflow-x-auto bg-white shadow-md rounded-lg">
          <table className="min-w-full border border-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 border w-[5%]">#</th>
                <th className="px-4 py-2 border w-[30%]">Nama Produk</th>
                <th className="px-4 py-2 border w-[15%]">Kategori</th>
                <th className="px-4 py-2 border w-[35%]">
                  Varian (Harga & Stok)
                </th>
                <th className="px-4 py-2 border w-[15%]">Aksi</th>
              </tr>
            </thead>
            <tbody>{renderContent()}</tbody>
          </table>
        </div>
        <div className="flex py-2 justify-center items-center mt-6 space-x-2">
          <button
            onClick={() => fetchProducts(pagination.current_page - 1)}
            disabled={!pagination.prev_page_url || loading}
            className="px-4 py-2 border rounded bg-gray-200 disabled:opacity-50"
          >
            Previous
          </button>
          <span>
            Halaman {pagination.current_page} dari {pagination.last_page}
          </span>
          <button
            onClick={() => fetchProducts(pagination.current_page + 1)}
            disabled={!pagination.next_page_url || loading}
            className="px-4 py-2 border rounded bg-gray-200 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}
