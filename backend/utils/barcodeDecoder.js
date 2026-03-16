const fs = require('fs');
const path = require('path');
const { createWorker } = require('tesseract.js');
const sharp = require('sharp');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

class BarcodeDecoder {
    constructor() {
        this.worker = null;
    }

    // Initialize Tesseract worker
    async initWorker() {
        if (!this.worker) {
            this.worker = await createWorker('eng');
        }
        return this.worker;
    }

    // Decode barcode from image using multiple methods
    async decodeBarcode(imagePath) {
        try {
            console.log('Decoding barcode from:', imagePath);
            
            // Try multiple methods
            const results = await Promise.allSettled([
                this.decodeWithZBar(imagePath),
                this.decodeWithTesseract(imagePath),
                this.decodeWithSharp(imagePath),
                this.decodeWithMultipleAngles(imagePath)
            ]);

            // Collect all successful results
            const barcodes = results
                .filter(result => result.status === 'fulfilled' && result.value)
                .map(result => result.value)
                .flat();

            // Remove duplicates and invalid barcodes
            const uniqueBarcodes = [...new Set(barcodes)]
                .filter(code => code && code.length >= 8 && code.length <= 14 && /^\d+$/.test(code));

            console.log('Found barcodes:', uniqueBarcodes);

            return {
                success: uniqueBarcodes.length > 0,
                barcodes: uniqueBarcodes,
                message: uniqueBarcodes.length > 0 ? 'Barcode detected' : 'No barcode found'
            };
        } catch (error) {
            console.error('Error decoding barcode:', error);
            return {
                success: false,
                barcodes: [],
                message: error.message
            };
        }
    }

    // Method 1: Using ZBar (if installed)
    async decodeWithZBar(imagePath) {
        try {
            // Check if zbarimg is available
            const { stdout, stderr } = await execPromise(`zbarimg --quiet --raw "${imagePath}"`);
            if (stdout) {
                const codes = stdout.split('\n').filter(line => line.trim());
                return codes.map(code => code.replace(/^[A-Z]+:/, '').trim());
            }
            return [];
        } catch (error) {
            // ZBar not available or no barcode found
            return [];
        }
    }

    // Method 2: Using Tesseract OCR
    async decodeWithTesseract(imagePath) {
        try {
            await this.initWorker();
            
            // Preprocess image for better OCR
            const processedPath = await this.preprocessImage(imagePath);
            
            const { data: { text } } = await this.worker.recognize(processedPath);
            
            // Clean up temp file
            if (processedPath !== imagePath) {
                fs.unlinkSync(processedPath);
            }

            // Extract potential barcodes from text
            const barcodes = this.extractBarcodesFromText(text);
            return barcodes;
        } catch (error) {
            console.error('Tesseract error:', error);
            return [];
        }
    }

    // Method 3: Using Sharp for image analysis
    async decodeWithSharp(imagePath) {
        try {
            const metadata = await sharp(imagePath).metadata();
            
            // Enhance image for better barcode detection
            const enhancedPath = imagePath.replace(/\.\w+$/, '-enhanced$&');
            
            await sharp(imagePath)
                .grayscale()
                .normalize()
                .sharpen()
                .toFile(enhancedPath);

            // Try to read with Tesseract on enhanced image
            await this.initWorker();
            const { data: { text } } = await this.worker.recognize(enhancedPath);
            
            fs.unlinkSync(enhancedPath);
            
            return this.extractBarcodesFromText(text);
        } catch (error) {
            console.error('Sharp processing error:', error);
            return [];
        }
    }

    // Method 4: Try multiple angles
    async decodeWithMultipleAngles(imagePath) {
        try {
            const angles = [0, 90, 180, 270];
            const allBarcodes = [];

            for (const angle of angles) {
                const rotatedPath = imagePath.replace(/\.\w+$/, `-rotated-${angle}$&`);
                
                await sharp(imagePath)
                    .rotate(angle)
                    .toFile(rotatedPath);

                const barcodes = await this.decodeWithTesseract(rotatedPath);
                allBarcodes.push(...barcodes);
                
                fs.unlinkSync(rotatedPath);
            }

            return allBarcodes;
        } catch (error) {
            console.error('Angle processing error:', error);
            return [];
        }
    }

    // Preprocess image for better OCR
    async preprocessImage(imagePath) {
        const outputPath = imagePath.replace(/\.\w+$/, '-processed$&');
        
        await sharp(imagePath)
            .grayscale()
            .normalize()
            .median(3) // Reduce noise
            .threshold(128) // Binary threshold
            .toFile(outputPath);
        
        return outputPath;
    }

    // Extract barcodes from OCR text
    extractBarcodesFromText(text) {
        // Common barcode patterns
        const patterns = [
            /\b\d{13}\b/g,  // EAN-13
            /\b\d{12}\b/g,  // UPC-A
            /\b\d{8}\b/g,   // EAN-8
            /\b\d{14}\b/g,  // GTIN-14
            /\b\d{10}\b/g,  // Some UPC variants
        ];

        const barcodes = [];
        patterns.forEach(pattern => {
            const matches = text.match(pattern);
            if (matches) {
                barcodes.push(...matches);
            }
        });

        return barcodes;
    }

    // Clean up resources
    async cleanup() {
        if (this.worker) {
            await this.worker.terminate();
            this.worker = null;
        }
    }
}

module.exports = new BarcodeDecoder();
