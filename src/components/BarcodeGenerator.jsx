import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

function BarcodeGenerator({ value, format = 'CODE128', size = 'medium', displayValue = false }) {
  const canvasRef = useRef(null);

  const sizeConfig = {
    small: { width: 1, height: 30, fontSize: 8 },
    medium: { width: 2, height: 50, fontSize: 12 },
    large: { width: 3, height: 80, fontSize: 16 }
  };

  useEffect(() => {
    if (value && canvasRef.current) {
      try {
        const config = sizeConfig[size];
        JsBarcode(canvasRef.current, value, {
          format: format,
          width: config.width,
          height: config.height,
          fontSize: config.fontSize,
          displayValue: displayValue,
          margin: 5,
          background: '#ffffff',
          lineColor: '#000000'
        });
      } catch (error) {
        console.error('Error generating barcode:', error);
      }
    }
  }, [value, format, size, displayValue]);

  if (!value) return null;

  return (
    <div className="barcode-container inline-block bg-white p-2 rounded border">
      <canvas ref={canvasRef}></canvas>
      {displayValue && (
        <div className="text-center text-xs mt-1 text-gray-600">
          {value}
        </div>
      )}
    </div>
  );
}

export default BarcodeGenerator;