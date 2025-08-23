import React, { useState, useMemo } from "react";

// --- DATA DUMMY (Ganti dengan data dari API Anda) ---
const categories = [
  { id: "all", name: "All", emoji: "🍽️" },
  { id: "burger", name: "Burger", emoji: "🍔" },
  { id: "donuts", name: "Donuts", emoji: "🍩" },
  { id: "pizza", name: "Pizza", emoji: "🍕" },
  { id: "ice", name: "Ice", emoji: "🍦" },
  { id: "chicken", name: "Chicken", emoji: "🍗" },
];

const products = [
  {
    id: 1,
    name: "Vegetable Burger",
    price: 25000,
    image: "https://i.ibb.co/b3S0Q0t/vegetable-burger.png",
    category: "burger",
  },
  {
    id: 2,
    name: "Meat Burger",
    price: 28000,
    image: "https://i.ibb.co/r2Vf2s0/meat-burger.png",
    category: "burger",
  },
  {
    id: 3,
    name: "Cheese Burger",
    price: 32000,
    image: "https://i.ibb.co/Gvx0b2z/cheese-burger.png",
    category: "burger",
  },
  {
    id: 4,
    name: "Been Burger",
    price: 15000,
    image: "https://i.ibb.co/gZp5P5x/been-burger.png",
    category: "burger",
  },
  {
    id: 5,
    name: "Wild Salmon Burger",
    price: 40000,
    image: "https://i.ibb.co/N1pPFmS/wild-salmon-burger.png",
    category: "burger",
  },
  {
    id: 6,
    name: "Strawberry Donut",
    price: 12000,
    image: "https://i.ibb.co/3mY2prr/strawberry-donut.png",
    category: "donuts",
  },
  {
    id: 7,
    name: "Pizza Margherita",
    price: 55000,
    image: "https://i.ibb.co/1nLfYxR/pizza-margherita.png",
    category: "pizza",
  },
  {
    id: 8,
    name: "Fried Chicken",
    price: 22000,
    image: "https://i.ibb.co/K2K7Rcf/fried-chicken.png",
    category: "chicken",
  },
];

// --- KOMPONEN UTAMA KASIR ---
export default function CashierPage() {
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");

  const handleAddToCart = (product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (productId, amount) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0); // Hapus item jika kuantitasnya 0 atau kurang
    });
  };

  const { subtotal, tax, total } = useMemo(() => {
    const subtotal = cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const tax = subtotal * 0.11; // PPN 11%
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [cart]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") {
      return products;
    }
    return products.filter((product) => product.category === activeCategory);
  }, [activeCategory]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="flex h-full bg-slate-100 font-sans pt-[60px]">
      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Pilih Pesanan</h2>
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="Search food"
              className="w-64 px-4 py-2 border rounded-lg"
            />
            <button className="bg-orange-500 text-white px-4 py-2 rounded-lg">
              Filter
            </button>
          </div>
        </header>

        {/* Categories */}
        <section className="mb-8">
          <h3 className="text-xl font-semibold text-gray-700 mb-4">Kategori</h3>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 shadow-sm whitespace-nowrap ${
                  activeCategory === category.id
                    ? "bg-orange-500 text-white scale-105"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span>{category.emoji}</span>
                <span className="font-semibold">{category.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Product Grid */}
        <section>
          <h3 className="text-xl font-semibold text-gray-700 mb-4">
            Produk Populer
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-xl shadow-md border border-gray-100 flex flex-col overflow-hidden transition-transform duration-300 hover:scale-105 hover:shadow-xl"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-40 object-cover"
                />
                <div className="p-4 flex flex-col flex-grow">
                  <h4 className="text-lg font-bold text-gray-800">
                    {product.name}
                  </h4>
                  <p className="text-orange-500 font-semibold mt-1">
                    {formatCurrency(product.price)}
                  </p>
                  <div className="mt-auto pt-4">
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="w-full bg-orange-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-orange-600 transition-colors"
                    >
                      Tambah
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Right Sidebar (Invoice/Cart) */}
      <aside className="w-96 bg-white p-6 flex flex-col shadow-lg rounded-l-2xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          Pesanan Saat Ini
        </h2>
        <div className="flex-1 overflow-y-auto pr-2">
          {cart.length === 0 ? (
            <p className="text-gray-500 text-center mt-10">
              Keranjang masih kosong
            </p>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="flex items-center gap-4 mb-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-grow">
                  <p className="font-semibold text-gray-800">{item.name}</p>
                  <p className="text-sm text-gray-500">
                    {formatCurrency(item.price)}
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
                  <button
                    onClick={() => handleUpdateQuantity(item.id, -1)}
                    className="font-bold w-6 h-6"
                  >
                    -
                  </button>
                  <span className="font-semibold w-6 text-center">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdateQuantity(item.id, 1)}
                    className="font-bold w-6 h-6"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="border-t pt-6 mt-auto">
          <div className="flex justify-between text-gray-600 mb-2">
            <span>Sub Total</span>
            <span className="font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600 mb-4">
            <span>Pajak (11%)</span>
            <span className="font-semibold">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between text-gray-800 font-bold text-xl mb-6">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <button className="w-full bg-orange-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors text-lg">
            Buat Pesanan
          </button>
        </div>
      </aside>
    </div>
  );
}
