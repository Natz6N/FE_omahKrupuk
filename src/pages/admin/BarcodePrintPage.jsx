// src/pages/print/BarcodePrintPage.jsx

import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import JsBarcode from 'jsbarcode';
import { apiService } from '../../services/apiService'; // Sesuaikan path
import { formatCurrency } from '../../utils/formatters'; // Sesuaikan path

export default function BarcodePrintPage() {
  const { variantId } = useParams();
  const [variant, setVariant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const barcodeRef = useRef(null);

  useEffect(() => {
    const fetchVariantData = async () => {
      if (!variantId) return;
      try {
        // Asumsi Anda punya endpoint untuk mengambil satu varian berdasarkan ID
        const response = await apiService.get(`/product-variants/${variantId}`);
        setVariant(response.data.data);
      } catch (err) {
        console.error("Gagal mengambil data varian:", err);
        setError("Data varian tidak ditemukan.");
      } finally {
        setLoading(false);
      }
    };

    fetchVariantData();
  }, [variantId]);

  useEffect(() => {
    if (variant && barcodeRef.current) {
      JsBarcode(barcodeRef.current, variant.barcode, {
        format: "CODE128",
        displayValue: true,
        fontSize: 14,
        margin: 10,
        height: 50,
      });

      // Beri sedikit waktu untuk render sebelum print
      const timer = setTimeout(() => {
        window.print();
      }, 500);

      // Menutup tab setelah dialog print selesai (opsional)
      window.onafterprint = () => {
        window.close();
      };
      
      return () => clearTimeout(timer);
    }
  }, [variant]);

  if (loading) {
    return <div className="loading-container">Memuat data barcode...</div>;
  }

  if (error) {
    return <div className="loading-container">{error}</div>;
  }

  if (!variant) {
    return null;
  }

  return (
    <div className="printable-area">
      <div className="barcode-label">
        <p className="product-name">{variant.product.name}</p>
        <p className="variant-name">{variant.variant_name}</p>
        <svg ref={barcodeRef}></svg>
        <p className="price">{formatCurrency(variant.selling_price)}</p>
      </div>
    </div>
  );
}