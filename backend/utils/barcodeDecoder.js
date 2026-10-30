const fs = require('fs');
const sharp = require('sharp');
const {
  MultiFormatReader,
  BarcodeFormat,
  DecodeHintType,
  RGBLuminanceSource,
  BinaryBitmap,
  HybridBinarizer,
} = require('@zxing/library');

function createReader() {
  const hints = new Map();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, [
    BarcodeFormat.EAN_13,
    BarcodeFormat.EAN_8,
    BarcodeFormat.UPC_A,
    BarcodeFormat.UPC_E,
    BarcodeFormat.CODE_128,
    BarcodeFormat.CODE_39,
    BarcodeFormat.QR_CODE,
    BarcodeFormat.ITF,
  ]);
  hints.set(DecodeHintType.TRY_HARDER, true);

  const reader = new MultiFormatReader();
  reader.setHints(hints);
  return reader;
}

function decodeFromRaw(data, width, height) {
  const luminance = new Uint8ClampedArray(data);
  const source = new RGBLuminanceSource(luminance, width, height);
  const bitmap = new BinaryBitmap(new HybridBinarizer(source));
  const reader = createReader();
  const result = reader.decode(bitmap);
  return result ? result.getText() : null;
}

async function decodeBufferAttempts(imageBuffer) {
  const variants = [
    (img) => img.greyscale().normalize().sharpen(),
    (img) => img.greyscale().normalize().resize({ width: 1200, withoutEnlargement: false }),
    (img) => img.greyscale().threshold(140),
    (img) => img.rotate(90).greyscale().normalize(),
    (img) => img.rotate(180).greyscale().normalize(),
    (img) => img.rotate(270).greyscale().normalize(),
  ];

  for (const apply of variants) {
    try {
      const { data, info } = await apply(sharp(imageBuffer))
        .raw()
        .toBuffer({ resolveWithObject: true });

      const code = decodeFromRaw(data, info.width, info.height);
      if (code) return code;
    } catch (err) {
      // Try the next image variant
    }
  }

  return null;
}

class BarcodeDecoder {
  async decodeBarcode(imagePath) {
    try {
      const imageBuffer = fs.readFileSync(imagePath);
      const code = await decodeBufferAttempts(imageBuffer);
      const barcodes = code ? [String(code).trim()] : [];

      return {
        success: barcodes.length > 0,
        barcodes,
        message: barcodes.length > 0 ? 'Barcode detected' : 'No barcode found',
      };
    } catch (error) {
      console.error('Error decoding barcode:', error.message);
      return {
        success: false,
        barcodes: [],
        message: error.message,
      };
    }
  }
}

module.exports = new BarcodeDecoder();
