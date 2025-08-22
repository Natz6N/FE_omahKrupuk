// import React, { useState, useEffect } from 'react';
// import { Search, ShoppingCart, Trash2, Plus, Minus } from 'lucide-react';
// import { productAPI, transactionAPI } from '../services/apiService';
// import { websocketService } from '../services/websocketService';
// import { useAuth } from '../contexts/AuthContext';

// function Cashier() {
//   const [products, setProducts] = useState([]);
//   const [searchQuery, setSearchQuery] = useState('');
//   const [cart, setCart] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [paymentAmount, setPaymentAmount] = useState('');
//   const [showPaymentModal, setShowPaymentModal] = useState(false);
//   const { user } = useAuth();

//   useEffect(() => {
//     loadProducts();
    
//     // Listen untuk update stok real-time
//     websocketService.listenForStockUpdate((data) => {
//       updateProductStock(data.product_id, data.new_stock);
//     });

//     return () => {
//       websocketService.disconnect();
//     };
//   }, []);

//   const loadProducts = async () => {
//     setLoading(true);
//     try {
//       const response = await productAPI.getAll();
//       setProducts(response.data.products || []);
//     } catch (error) {
//       console.error('Error loading products:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSearch = async () => {
//     if (!searchQuery.trim()) {
//       loadProducts();
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await productAPI.search(searchQuery);
//       setProducts(response.data.products || []);
//     } catch (error) {
//       console.error('Error searching products:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const addToCart = (product) => {
//     const existingItem = cart.find(item => item.id === product.id);
    
//     if (existingItem) {
//       if (existingItem.quantity < product.stock) {
//         setCart(cart.map(item =>
//           item.id === product.id
//             ? { ...item, quantity: item.quantity + 1 }
//             : item
//         ));
//       }
//     } else {
//       if (product.stock > 0) {
//         setCart([...cart, { ...product, quantity: 1 }]);
//       }
//     }
//   };

//   const updateCartQuantity = (productId, newQuantity) => {
//     if (newQuantity === 0) {
//       removeFromCart(productId);
//     } else {
//       const product = products.find(p => p.id === productId);
//       if (newQuantity <= product.stock) {
//         setCart(cart.map(item =>
//           item.id === productId
//             ? { ...item, quantity: newQuantity }
//             : item
//         ));
//       }
//     }
//   };

//   const removeFromCart = (productId) => {
//     setCart(cart.filter(item => item.id !== productId));
//   };

//   const calculateTotal = () => {
//     return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
//   };

//   const handleCheckout = () => {
//     if (cart.length === 0) return;
//     setShowPaymentModal(true);
//   };

//   const processPayment = async () => {
//     const total = calculateTotal();
//     const payment = parseFloat(paymentAmount);

//     if (payment < total) {
//       alert('Jumlah pembayaran kurang!');
//       return;
//     }

//     try {
//       setLoading(true);
      
//       const transactionData = {
//         items: cart.map(item => ({
//           product_id: item.id,
//           quantity: item.quantity,
//           price: item.price
//         })),
//         total: total,
//         payment: payment,
//         change: payment - total,
//         cashier_id: user.id
//       };

//       await transactionAPI.create(transactionData);
      
//       // Reset cart dan payment
//       setCart([]);
//       setPaymentAmount('');
//       setShowPaymentModal(false);
      
//       // Reload products untuk update stok
//       loadProducts();
      
//       alert(`Transaksi berhasil! Kembalian: Rp ${(payment - total).toLocaleString('id-ID')}`);
      
//     } catch (error) {
//       console.error('Error processing payment:', error);
//       alert('Terjadi kesalahan saat memproses pembayaran');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const updateProductStock = (productId, newStock) => {
//     setProducts(products.map(product =>
//       product.id === productId
//         ? { ...product, stock: newStock }
//         : product
//     ));
//   };

//   return (
//     <div className="flex h-screen bg-gray-100">
//       {/* Product Section */}
//       <div className="flex-1 p-6">
//         <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
//           <div className="p-4 border-b">
//             <h2 className="text-xl font-semibold text-gray-900 mb-4">Produk</h2>
            
//             {/* Search Bar */}
//             <div className="flex gap-2">
//               <div className="flex-1 relative">
//                 <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//                 <input
//                   type="text"
//                   placeholder="Cari produk atau scan barcode..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
//                   className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                 />
//               </div>
//               <button
//                 onClick={handleSearch}
//                 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//               >
//                 Cari
//               </button>
//             </div>
//           </div>

//           {/* Products Grid */}
//           <div className="flex-1 p-4 overflow-auto">
//             {loading ? (
//               <div className="flex items-center justify-center h-32">
//                 <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
//               </div>
//             ) : (
//               <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
//                 {products.map(product => (
//                   <div
//                     key={product.id}
//                     className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
//                     onClick={() => addToCart(product)}
//                   >
//                     <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
//                       <span className="text-gray-400 text-xs">No Image</span>
//                     </div>
//                     <h3 className="font-medium text-sm text-gray-900 mb-1 line-clamp-2">
//                       {product.name}
//                     </h3>
//                     <p className="text-blue-600 font-semibold text-sm mb-2">
//                       Rp {product.price.toLocaleString('id-ID')}
//                     </p>
//                     <p className="text-xs text-gray-500">
//                       Stok: {product.stock}
//                     </p>
//                     {product.stock === 0 && (
//                       <span className="inline-block mt-1 px-2 py-1 bg-red-100 text-red-600 text-xs rounded">
//                         Habis
//                       </span>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Cart Section */}
//       <div className="w-96 p-6">
//         <div className="bg-white rounded-lg shadow-sm h-full flex flex-col">
//           <div className="p-4 border-b">
//             <div className="flex items-center gap-2">
//               <ShoppingCart className="w-5 h-5 text-gray-600" />
//               <h2 className="text-xl font-semibold text-gray-900">
//                 Keranjang ({cart.length})
//               </h2>
//             </div>
//           </div>

//           {/* Cart Items */}
//           <div className="flex-1 p-4 overflow-auto">
//             {cart.length === 0 ? (
//               <div className="flex items-center justify-center h-32 text-gray-500">
//                 Keranjang masih kosong
//               </div>
//             ) : (
//               <div className="space-y-3">
//                 {cart.map(item => (
//                   <div key={item.id} className="bg-gray-50 rounded-lg p-3">
//                     <div className="flex justify-between items-start mb-2">
//                       <h3 className="font-medium text-sm text-gray-900 flex-1">
//                         {item.name}
//                       </h3>
//                       <button
//                         onClick={() => removeFromCart(item.id)}
//                         className="text-red-500 hover:text-red-700 ml-2"
//                       >
//                         <Trash2 className="w-4 h-4" />
//                       </button>
//                     </div>
                    
//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center gap-2">
//                         <button
//                           onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
//                           className="w-6 h-6 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300"
//                         >
//                           <Minus className="w-3 h-3" />
//                         </button>
//                         <span className="w-8 text-center text-sm">{item.quantity}</span>
//                         <button
//                           onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
//                           className="w-6 h-6 bg-gray-200 rounded flex items-center justify-center hover:bg-gray-300"
//                           disabled={item.quantity >= item.stock}
//                         >
//                           <Plus className="w-3 h-3" />
//                         </button>
//                       </div>
//                       <span className="font-semibold text-sm text-blue-600">
//                         Rp {(item.price * item.quantity).toLocaleString('id-ID')}
//                       </span>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* Total & Checkout */}
//           {cart.length > 0 && (
//             <div className="p-4 border-t">
//               <div className="mb-4">
//                 <div className="flex justify-between items-center text-lg font-semibold">
//                   <span>Total:</span>
//                   <span className="text-blue-600">
//                     Rp {calculateTotal().toLocaleString('id-ID')}
//                   </span>
//                 </div>
//               </div>
              
//               <button
//                 onClick={handleCheckout}
//                 className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
//               >
//                 Bayar
//               </button>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Payment Modal */}
//       {showPaymentModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//           <div className="bg-white rounded-lg p-6 w-96">
//             <h3 className="text-lg font-semibold mb-4">Pembayaran</h3>
            
//             <div className="mb-4">
//               <p className="text-sm text-gray-600 mb-2">Total Belanja:</p>
//               <p className="text-2xl font-bold text-blue-600">
//                 Rp {calculateTotal().toLocaleString('id-ID')}
//               </p>
//             </div>

//             <div className="mb-6">
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Jumlah Bayar:
//               </label>
//               <input
//                 type="number"
//                 value={paymentAmount}
//                 onChange={(e) => setPaymentAmount(e.target.value)}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//                 placeholder="0"
//                 min={calculateTotal()}
//               />
//             </div>

//             {paymentAmount && parseFloat(paymentAmount) >= calculateTotal() && (
//               <div className="mb-4 p-3 bg-green-50 rounded-lg">
//                 <p className="text-sm text-green-600">
//                   Kembalian: Rp {(parseFloat(paymentAmount) - calculateTotal()).toLocaleString('id-ID')}
//                 </p>
//               </div>
//             )}

//             <div className="flex gap-3">
//               <button
//                 onClick={() => {
//                   setShowPaymentModal(false);
//                   setPaymentAmount('');
//                 }}
//                 className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
//               >
//                 Batal
//               </button>
//               <button
//                 onClick={processPayment}
//                 disabled={!paymentAmount || parseFloat(paymentAmount) < calculateTotal() || loading}
//                 className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {loading ? 'Memproses...' : 'Bayar'}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default Cashier;