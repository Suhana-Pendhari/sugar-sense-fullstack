import { useState, useRef, useCallback } from 'react';
import Quagga from 'quagga';
import { scanService } from '../services/scanService';
import { toast } from 'react-toastify';

export const useScanner = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const scannerRef = useRef(null);

  const initScanner = useCallback((config) => {
    return new Promise((resolve, reject) => {
      Quagga.init(config, (err) => {
        if (err) {
          reject(err);
          return;
        }
        resolve();
      });
    });
  }, []);

  const startScanner = useCallback(async (onDetected) => {
    try {
      await initScanner({
        inputStream: {
          name: "Live",
          type: "LiveStream",
          target: scannerRef.current,
          constraints: {
            width: 640,
            height: 480,
            facingMode: "environment"
          },
        },
        decoder: {
          readers: ["ean_reader", "ean_8_reader", "upc_reader", "code_128_reader"]
        },
        locate: true,
      });

      Quagga.start();
      setIsScanning(true);
      setScanning(true);

      Quagga.onDetected((data) => {
        const code = data.codeResult.code;
        setLastResult(code);
        if (onDetected) {
          onDetected(code);
        }
        stopScanner();
      });

    } catch (error) {
      console.error('Failed to start scanner:', error);
      toast.error('Failed to start camera. Please check permissions.');
    }
  }, [initScanner]);

  const stopScanner = useCallback(() => {
    Quagga.stop();
    setIsScanning(false);
    setScanning(false);
  }, []);

  const scanBarcode = useCallback(async (barcode) => {
    try {
      const result = await scanService.scanBarcode(barcode);
      return result;
    } catch (error) {
      throw error;
    }
  }, []);

  return {
    scannerRef,
    isScanning,
    scanning,
    lastResult,
    startScanner,
    stopScanner,
    scanBarcode,
  };
};
