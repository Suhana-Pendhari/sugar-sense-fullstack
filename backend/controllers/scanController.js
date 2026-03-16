// const { validationResult } = require('express-validator');
// const FoodScan = require('../models/FoodScan');
// const FoodDatabase = require('../models/FoodDatabase');
// const nutritionClassifier = require('../utils/nutritionClassifier');
// const glycemicCalculator = require('../utils/glycemicCalculator');
// const databaseConnector = require('../utils/databaseConnector');

// // @desc    Scan barcode
// // @route   POST /api/scan/barcode
// // @access  Private
// exports.scanBarcode = async (req, res) => {
//   try {
//     // Check validation errors
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     const { barcode } = req.body;

//     // Try to get from database first
//     let productData = await FoodDatabase.findOne({ barcode });

//     // If not in database, fetch from external APIs
//     if (!productData) {
//       productData = await databaseConnector.getProductData(barcode);
//     }

//     if (!productData) {
//       return res.status(404).json({
//         success: false,
//         message: 'Product not found'
//       });
//     }

//     // Classify the food
//     const classification = nutritionClassifier.classifyFood({
//       totalSugars: productData.nutritionalInfo?.sugars?.total || 0,
//       addedSugars: productData.nutritionalInfo?.sugars?.added || 0,
//       totalCarbohydrates: productData.nutritionalInfo?.totalCarbohydrates || 0,
//       fiber: productData.nutritionalInfo?.fiber || 0,
//     });

//     // Calculate glycemic impact
//     const glycemicIndex = glycemicCalculator.estimateGlycemicIndex(
//       productData.productName,
//       productData.category,
//       productData.nutritionalInfo
//     );

//     const glycemicLoad = glycemicCalculator.calculateGlycemicLoad(
//       glycemicIndex.value,
//       productData.nutritionalInfo?.totalCarbohydrates || 0,
//       100
//     );

//     // Create scan record
//     const scan = await FoodScan.create({
//       user: req.user.id,
//       barcode,
//       productName: productData.productName,
//       brand: productData.brand,
//       category: productData.category,
//       imageUrl: productData.imageUrl,
//       nutritionalInfo: productData.nutritionalInfo,
//       glycemicAnalysis: {
//         glycemicIndex,
//         glycemicLoad,
//         interpretation: glycemicCalculator.interpretGlycemicLoad(glycemicLoad),
//       },
//       classification: classification.classification,
//       servingRecommendation: classification.safeServing,
//       scannedAt: new Date(),
//     });

//     res.json({
//       success: true,
//       data: {
//         scan,
//         analysis: classification.analysis,
//         recommendation: classification.safeServing,
//       },
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Scan food image (for future AI feature)
// // @route   POST /api/scan/image
// // @access  Private
// exports.scanImage = async (req, res) => {
//   try {
//     // This is a placeholder for future AI image recognition
//     // Will be implemented in Phase 2 of the project
//     res.json({
//       success: false,
//       message: 'Image recognition feature coming soon',
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Manual entry of barcode
// // @route   POST /api/scan/manual
// // @access  Private
// exports.manualEntry = async (req, res) => {
//   try {
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         errors: errors.array()
//       });
//     }

//     const { barcode } = req.body;

//     // Same logic as barcode scan
//     let productData = await FoodDatabase.findOne({ barcode });

//     if (!productData) {
//       productData = await databaseConnector.getProductData(barcode);
//     }

//     if (!productData) {
//       return res.status(404).json({
//         success: false,
//         message: 'Product not found'
//       });
//     }

//     const classification = nutritionClassifier.classifyFood({
//       totalSugars: productData.nutritionalInfo?.sugars?.total || 0,
//       addedSugars: productData.nutritionalInfo?.sugars?.added || 0,
//       totalCarbohydrates: productData.nutritionalInfo?.totalCarbohydrates || 0,
//       fiber: productData.nutritionalInfo?.fiber || 0,
//     });

//     const scan = await FoodScan.create({
//       user: req.user.id,
//       barcode,
//       productName: productData.productName,
//       brand: productData.brand,
//       category: productData.category,
//       imageUrl: productData.imageUrl,
//       nutritionalInfo: productData.nutritionalInfo,
//       classification: classification.classification,
//       servingRecommendation: classification.safeServing,
//       scannedAt: new Date(),
//     });

//     res.json({
//       success: true,
//       data: scan,
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Get scan history
// // @route   GET /api/scan/history
// // @access  Private
// exports.getScanHistory = async (req, res) => {
//   try {
//     const { page = 1, limit = 20, startDate, endDate, classification } = req.query;
//     const skip = (page - 1) * limit;

//     // Build query
//     const query = { user: req.user.id };
    
//     if (startDate || endDate) {
//       query.scannedAt = {};
//       if (startDate) query.scannedAt.$gte = new Date(startDate);
//       if (endDate) query.scannedAt.$lte = new Date(endDate);
//     }
    
//     if (classification) {
//       query.classification = classification;
//     }

//     const scans = await FoodScan.find(query)
//       .sort({ scannedAt: -1 })
//       .skip(skip)
//       .limit(parseInt(limit));

//     const total = await FoodScan.countDocuments(query);

//     // Get summary statistics
//     const stats = await FoodScan.aggregate([
//       { $match: { user: req.user.id } },
//       {
//         $group: {
//           _id: null,
//           totalScans: { $sum: 1 },
//           greenCount: { $sum: { $cond: [{ $eq: ['$classification', 'green'] }, 1, 0] } },
//           yellowCount: { $sum: { $cond: [{ $eq: ['$classification', 'yellow'] }, 1, 0] } },
//           redCount: { $sum: { $cond: [{ $eq: ['$classification', 'red'] }, 1, 0] } },
//           avgCarbs: { $avg: '$nutritionalInfo.totalCarbohydrates' },
//           avgSugar: { $avg: '$nutritionalInfo.sugars.total' },
//         },
//       },
//     ]);

//     res.json({
//       success: true,
//       data: {
//         scans,
//         stats: stats[0] || {
//           totalScans: 0,
//           greenCount: 0,
//           yellowCount: 0,
//           redCount: 0,
//           avgCarbs: 0,
//           avgSugar: 0,
//         },
//         pagination: {
//           page: parseInt(page),
//           limit: parseInt(limit),
//           total,
//           pages: Math.ceil(total / limit),
//         },
//       },
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Get scan details
// // @route   GET /api/scan/history/:id
// // @access  Private
// exports.getScanDetails = async (req, res) => {
//   try {
//     const scan = await FoodScan.findOne({
//       _id: req.params.id,
//       user: req.user.id,
//     });

//     if (!scan) {
//       return res.status(404).json({
//         success: false,
//         message: 'Scan not found',
//       });
//     }

//     res.json({
//       success: true,
//       data: scan,
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Delete scan
// // @route   DELETE /api/scan/history/:id
// // @access  Private
// exports.deleteScan = async (req, res) => {
//   try {
//     const scan = await FoodScan.findOneAndDelete({
//       _id: req.params.id,
//       user: req.user.id,
//     });

//     if (!scan) {
//       return res.status(404).json({
//         success: false,
//         message: 'Scan not found',
//       });
//     }

//     res.json({
//       success: true,
//       message: 'Scan deleted successfully',
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Compare multiple products
// // @route   POST /api/scan/compare
// // @access  Private
// exports.compareProducts = async (req, res) => {
//   try {
//     const { barcodes } = req.body;

//     if (!barcodes || !Array.isArray(barcodes) || barcodes.length < 2) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please provide at least 2 barcodes to compare',
//       });
//     }

//     const products = await Promise.all(
//       barcodes.map(async (barcode) => {
//         let product = await FoodDatabase.findOne({ barcode });
//         if (!product) {
//           product = await databaseConnector.getProductData(barcode);
//         }
//         return product;
//       })
//     );

//     // Filter out null products
//     const validProducts = products.filter(p => p !== null);

//     if (validProducts.length < 2) {
//       return res.status(404).json({
//         success: false,
//         message: 'Could not find enough products to compare',
//       });
//     }

//     // Classify each product
//     const comparedProducts = validProducts.map(product => {
//       const classification = nutritionClassifier.classifyFood({
//         totalSugars: product.nutritionalInfo?.sugars?.total || 0,
//         totalCarbohydrates: product.nutritionalInfo?.totalCarbohydrates || 0,
//         fiber: product.nutritionalInfo?.fiber || 0,
//       });

//       return {
//         barcode: product.barcode,
//         productName: product.productName,
//         brand: product.brand,
//         imageUrl: product.imageUrl,
//         nutritionalInfo: product.nutritionalInfo,
//         classification: classification.classification,
//         healthScore: classification.analysis.redFlags * -10 + 100,
//       };
//     });

//     // Sort by health score
//     comparedProducts.sort((a, b) => b.healthScore - a.healthScore);

//     res.json({
//       success: true,
//       data: {
//         products: comparedProducts,
//         bestChoice: comparedProducts[0],
//         worstChoice: comparedProducts[comparedProducts.length - 1],
//       },
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Get recent scans
// // @route   GET /api/scan/recent
// // @access  Private
// exports.getRecentScans = async (req, res) => {
//   try {
//     const scans = await FoodScan.find({ user: req.user.id })
//       .sort({ scannedAt: -1 })
//       .limit(10);

//     res.json({
//       success: true,
//       data: scans,
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Get daily scan stats
// // @route   GET /api/scan/stats/daily
// // @access  Private
// exports.getDailyStats = async (req, res) => {
//   try {
//     const { date } = req.query;
//     const scanDate = date ? new Date(date) : new Date();
    
//     const startOfDay = new Date(scanDate.setHours(0, 0, 0, 0));
//     const endOfDay = new Date(scanDate.setHours(23, 59, 59, 999));

//     const scans = await FoodScan.find({
//       user: req.user.id,
//       scannedAt: { $gte: startOfDay, $lte: endOfDay },
//     });

//     const stats = {
//       date: startOfDay.toISOString().split('T')[0],
//       totalScans: scans.length,
//       greenCount: scans.filter(s => s.classification === 'green').length,
//       yellowCount: scans.filter(s => s.classification === 'yellow').length,
//       redCount: scans.filter(s => s.classification === 'red').length,
//       totalCarbs: scans.reduce((sum, s) => sum + (s.nutritionalInfo?.totalCarbohydrates || 0), 0),
//       totalSugar: scans.reduce((sum, s) => sum + (s.nutritionalInfo?.sugars?.total || 0), 0),
//     };

//     res.json({
//       success: true,
//       data: stats,
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Get weekly scan stats
// // @route   GET /api/scan/stats/weekly
// // @access  Private
// exports.getWeeklyStats = async (req, res) => {
//   try {
//     const endDate = new Date();
//     const startDate = new Date();
//     startDate.setDate(startDate.getDate() - 7);

//     const scans = await FoodScan.find({
//       user: req.user.id,
//       scannedAt: { $gte: startDate, $lte: endDate },
//     }).sort({ scannedAt: 1 });

//     // Group by day
//     const dailyStats = {};
//     for (let i = 0; i < 7; i++) {
//       const date = new Date();
//       date.setDate(date.getDate() - i);
//       const dateStr = date.toISOString().split('T')[0];
//       dailyStats[dateStr] = {
//         date: dateStr,
//         total: 0,
//         green: 0,
//         yellow: 0,
//         red: 0,
//       };
//     }

//     scans.forEach(scan => {
//       const dateStr = scan.scannedAt.toISOString().split('T')[0];
//       if (dailyStats[dateStr]) {
//         dailyStats[dateStr].total++;
//         dailyStats[dateStr][scan.classification]++;
//       }
//     });

//     res.json({
//       success: true,
//       data: Object.values(dailyStats).reverse(),
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };

// // @desc    Batch scan multiple barcodes
// // @route   POST /api/scan/batch
// // @access  Private
// exports.batchScan = async (req, res) => {
//   try {
//     const { barcodes } = req.body;

//     if (!barcodes || !Array.isArray(barcodes) || barcodes.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: 'Please provide an array of barcodes',
//       });
//     }

//     const results = await Promise.all(
//       barcodes.map(async (barcode) => {
//         try {
//           let productData = await FoodDatabase.findOne({ barcode });
          
//           if (!productData) {
//             productData = await databaseConnector.getProductData(barcode);
//           }

//           if (!productData) {
//             return {
//               barcode,
//               success: false,
//               message: 'Product not found',
//             };
//           }

//           const classification = nutritionClassifier.classifyFood({
//             totalSugars: productData.nutritionalInfo?.sugars?.total || 0,
//             totalCarbohydrates: productData.nutritionalInfo?.totalCarbohydrates || 0,
//             fiber: productData.nutritionalInfo?.fiber || 0,
//           });

//           const scan = await FoodScan.create({
//             user: req.user.id,
//             barcode,
//             productName: productData.productName,
//             brand: productData.brand,
//             category: productData.category,
//             imageUrl: productData.imageUrl,
//             nutritionalInfo: productData.nutritionalInfo,
//             classification: classification.classification,
//             scannedAt: new Date(),
//           });

//           return {
//             barcode,
//             success: true,
//             data: scan,
//           };

//         } catch (error) {
//           return {
//             barcode,
//             success: false,
//             message: error.message,
//           };
//         }
//       })
//     );

//     const successful = results.filter(r => r.success).length;
//     const failed = results.filter(r => !r.success).length;

//     res.json({
//       success: true,
//       data: {
//         results,
//         summary: {
//           total: barcodes.length,
//           successful,
//           failed,
//         },
//       },
//     });

//   } catch (error) {
//     console.error(error);
//     res.status(500).json({
//       success: false,
//       message: 'Server error',
//       error: error.message,
//     });
//   }
// };


// // @desc    Scan barcode from uploaded image
// // @route   POST /api/scan/upload
// // @access  Private
// exports.scanFromImage = async (req, res) => {
//     try {
//         if (!req.file) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Please upload an image file'
//             });
//         }

//         const imagePath = req.file.path;
//         console.log('Processing uploaded image:', imagePath);

//         // Decode barcode from image
//         const decodeResult = await barcodeDecoder.decodeBarcode(imagePath);
        
//         // Clean up uploaded file
//         fs.unlinkSync(imagePath);

//         if (!decodeResult.success || decodeResult.barcodes.length === 0) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'No barcode found in the image',
//                 details: decodeResult
//             });
//         }

//         // Get the first valid barcode
//         const barcode = decodeResult.barcodes[0];
        
//         // Fetch product data
//         let productData = await FoodDatabase.findOne({ barcode });
        
//         if (!productData) {
//             productData = await databaseConnector.getProductData(barcode);
//         }

//         if (!productData) {
//             return res.status(404).json({
//                 success: false,
//                 message: 'Product not found for the detected barcode',
//                 barcode: barcode
//             });
//         }

//         // Classify the food
//         const classification = nutritionClassifier.classifyFood({
//             totalSugars: productData.nutritionalInfo?.sugars?.total || 0,
//             addedSugars: productData.nutritionalInfo?.sugars?.added || 0,
//             totalCarbohydrates: productData.nutritionalInfo?.totalCarbohydrates || 0,
//             fiber: productData.nutritionalInfo?.fiber || 0,
//         });

//         // Create scan record
//         const scan = await FoodScan.create({
//             user: req.user.id,
//             barcode,
//             productName: productData.productName,
//             brand: productData.brand,
//             category: productData.category,
//             imageUrl: productData.imageUrl,
//             nutritionalInfo: productData.nutritionalInfo,
//             classification: classification.classification,
//             servingRecommendation: classification.safeServing,
//             scannedAt: new Date(),
//         });

//         res.json({
//             success: true,
//             message: 'Barcode detected successfully',
//             data: {
//                 scan,
//                 barcode: barcode,
//                 detectedBarcodes: decodeResult.barcodes,
//                 analysis: classification.analysis
//             }
//         });

//     } catch (error) {
//         console.error('Error in scanFromImage:', error);
        
//         // Clean up file if it exists
//         if (req.file && req.file.path && fs.existsSync(req.file.path)) {
//             fs.unlinkSync(req.file.path);
//         }

//         res.status(500).json({
//             success: false,
//             message: 'Server error',
//             error: error.message
//         });
//     }
// };

// // @desc    Upload and scan multiple images
// // @route   POST /api/scan/upload-multiple
// // @access  Private
// exports.scanMultipleImages = async (req, res) => {
//     try {
//         if (!req.files || req.files.length === 0) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Please upload image files'
//             });
//         }

//         const results = [];

//         for (const file of req.files) {
//             try {
//                 const decodeResult = await barcodeDecoder.decodeBarcode(file.path);
                
//                 if (decodeResult.success && decodeResult.barcodes.length > 0) {
//                     const barcode = decodeResult.barcodes[0];
                    
//                     let productData = await FoodDatabase.findOne({ barcode });
//                     if (!productData) {
//                         productData = await databaseConnector.getProductData(barcode);
//                     }

//                     if (productData) {
//                         const classification = nutritionClassifier.classifyFood({
//                             totalSugars: productData.nutritionalInfo?.sugars?.total || 0,
//                             totalCarbohydrates: productData.nutritionalInfo?.totalCarbohydrates || 0,
//                             fiber: productData.nutritionalInfo?.fiber || 0,
//                         });

//                         const scan = await FoodScan.create({
//                             user: req.user.id,
//                             barcode,
//                             productName: productData.productName,
//                             brand: productData.brand,
//                             category: productData.category,
//                             imageUrl: productData.imageUrl,
//                             nutritionalInfo: productData.nutritionalInfo,
//                             classification: classification.classification,
//                             scannedAt: new Date(),
//                         });

//                         results.push({
//                             filename: file.originalname,
//                             success: true,
//                             barcode,
//                             productName: productData.productName,
//                             scan
//                         });
//                     } else {
//                         results.push({
//                             filename: file.originalname,
//                             success: false,
//                             barcode,
//                             message: 'Product not found'
//                         });
//                     }
//                 } else {
//                     results.push({
//                         filename: file.originalname,
//                         success: false,
//                         message: 'No barcode detected'
//                     });
//                 }
//             } catch (error) {
//                 results.push({
//                     filename: file.originalname,
//                     success: false,
//                     message: error.message
//                 });
//             } finally {
//                 // Clean up file
//                 if (fs.existsSync(file.path)) {
//                     fs.unlinkSync(file.path);
//                 }
//             }
//         }

//         res.json({
//             success: true,
//             data: {
//                 total: req.files.length,
//                 successful: results.filter(r => r.success).length,
//                 failed: results.filter(r => !r.success).length,
//                 results
//             }
//         });

//     } catch (error) {
//         console.error('Error in scanMultipleImages:', error);
        
//         // Clean up all files
//         if (req.files) {
//             req.files.forEach(file => {
//                 if (fs.existsSync(file.path)) {
//                     fs.unlinkSync(file.path);
//                 }
//             });
//         }

//         res.status(500).json({
//             success: false,
//             message: 'Server error',
//             error: error.message
//         });
//     }
// };






const FoodScan = require('../models/FoodScan');
const FoodDatabase = require('../models/FoodDatabase');
const Favorite = require('../models/Favorite');
const fs = require('fs');
const path = require('path');
const { MultiFormatReader, BarcodeFormat } = require('@zxing/library');

// @desc    Scan barcode from uploaded image
// @route   POST /api/scan/upload
// @access  Private
exports.scanFromImage = async (req, res) => {
    let imagePath = null;
    
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Please upload an image file'
            });
        }

        imagePath = req.file.path;
        console.log('🔍 Processing uploaded image:', imagePath);

        // Read the image file
        const imageBuffer = fs.readFileSync(imagePath);
        
        // Create barcode reader
        const reader = new MultiFormatReader();
        
        // Set possible formats
        const formats = [
            BarcodeFormat.EAN_13,
            BarcodeFormat.EAN_8,
            BarcodeFormat.UPC_A,
            BarcodeFormat.UPC_E,
            BarcodeFormat.CODE_39,
            BarcodeFormat.CODE_128,
            BarcodeFormat.ITF,
            BarcodeFormat.QR_CODE
        ];
        
        console.log('Attempting to decode barcode...');
        
        // Convert buffer to Uint8ClampedArray for ZXing
        const uint8Array = new Uint8ClampedArray(imageBuffer);
        
        // Try to decode with multiple attempts and different dimensions
        let result = null;
        let lastError = null;
        
        // Try with different dimensions
        const dimensions = [
            { width: 800, height: 600 },
            { width: 640, height: 480 },
            { width: 1024, height: 768 },
            { width: 1280, height: 720 }
        ];
        
        for (const dim of dimensions) {
            try {
                result = await reader.decode(uint8Array, imageBuffer.length, dim.width, dim.height);
                if (result && result.getText()) {
                    console.log(`✅ Decoded with dimensions ${dim.width}x${dim.height}`);
                    break;
                }
            } catch (err) {
                lastError = err;
                // Continue to next dimension
            }
        }
        
        if (result && result.getText()) {
            const barcode = result.getText();
            console.log('✅ Barcode detected:', barcode);
            console.log('   Format:', result.getBarcodeFormat ? result.getBarcodeFormat().toString() : 'Unknown');
            
            // Clean up uploaded file
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
                console.log('📁 Cleaned up temporary file');
            }

            // Try to find the product in database
            let product = await FoodDatabase.findOne({ barcode });
            
            return res.json({
                success: true,
                message: 'Barcode detected successfully',
                data: {
                    barcode: barcode,
                    source: 'image_upload',
                    format: result.getBarcodeFormat ? result.getBarcodeFormat().toString() : 'unknown',
                    productFound: !!product,
                    product: product || null
                }
            });
        } else {
            throw new Error('No barcode found in image. Last error: ' + (lastError ? lastError.message : 'Unknown'));
        }

    } catch (error) {
        console.error('❌ Error in scanFromImage:', error.message);
        
        // Clean up file if it exists
        if (imagePath && fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
            console.log('📁 Cleaned up temporary file after error');
        }

        // Return helpful error message
        return res.status(400).json({
            success: false,
            message: 'Could not detect barcode in image',
            error: error.message,
            tips: [
                'Make sure the barcode is clearly visible',
                'Ensure good lighting',
                'Avoid glare and shadows',
                'The barcode should be in focus',
                'Try cropping the image to focus on the barcode',
                'Supported formats: EAN-13, EAN-8, UPC-A, Code 39, Code 128, QR Code'
            ]
        });
    }
};

// @desc    Scan multiple images
// @route   POST /api/scan/upload-multiple
// @access  Private
exports.scanMultipleImages = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please upload image files'
            });
        }

        console.log(`📸 Processing ${req.files.length} images...`);
        
        const results = [];

        for (const file of req.files) {
            try {
                console.log(`Processing file: ${file.originalname}`);
                const imageBuffer = fs.readFileSync(file.path);
                
                const reader = new MultiFormatReader();
                const uint8Array = new Uint8ClampedArray(imageBuffer);
                
                let result = null;
                let lastError = null;
                
                // Try different dimensions
                const dimensions = [
                    { width: 800, height: 600 },
                    { width: 640, height: 480 },
                    { width: 1024, height: 768 }
                ];
                
                for (const dim of dimensions) {
                    try {
                        result = await reader.decode(uint8Array, imageBuffer.length, dim.width, dim.height);
                        if (result && result.getText()) {
                            break;
                        }
                    } catch (err) {
                        lastError = err;
                    }
                }
                
                if (result && result.getText()) {
                    const barcode = result.getText();
                    console.log(`✅ Barcode detected in ${file.originalname}: ${barcode}`);
                    
                    // Try to find the product
                    const product = await FoodDatabase.findOne({ barcode });
                    
                    results.push({
                        filename: file.originalname,
                        success: true,
                        barcode: barcode,
                        format: result.getBarcodeFormat ? result.getBarcodeFormat().toString() : 'unknown',
                        productFound: !!product,
                        product: product || null
                    });
                } else {
                    console.log(`❌ No barcode detected in ${file.originalname}`);
                    results.push({
                        filename: file.originalname,
                        success: false,
                        message: 'No barcode detected',
                        error: lastError ? lastError.message : 'Unknown error'
                    });
                }
            } catch (error) {
                console.log(`❌ Error processing ${file.originalname}:`, error.message);
                results.push({
                    filename: file.originalname,
                    success: false,
                    message: error.message
                });
            } finally {
                // Clean up file
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            }
        }

        const successful = results.filter(r => r.success).length;
        const failed = results.filter(r => !r.success).length;

        console.log(`✅ Scan complete: ${successful} successful, ${failed} failed`);

        res.json({
            success: true,
            data: {
                total: req.files.length,
                successful,
                failed,
                results
            }
        });

    } catch (error) {
        console.error('❌ Error in scanMultipleImages:', error);
        
        // Clean up all files
        if (req.files) {
            req.files.forEach(file => {
                if (fs.existsSync(file.path)) {
                    fs.unlinkSync(file.path);
                }
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Scan barcode (POST endpoint)
// @route   POST /api/scan/barcode
// @access  Private
exports.scanBarcode = async (req, res) => {
    try {
        const { barcode } = req.body;
        
        if (!barcode) {
            return res.status(400).json({
                success: false,
                message: 'Barcode is required'
            });
        }

        console.log('🔍 Looking up barcode:', barcode);
        
        // Try to find in database
        let product = await FoodDatabase.findOne({ barcode });
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });

    } catch (error) {
        console.error('Error in scanBarcode:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Manual entry of barcode
// @route   POST /api/scan/manual
// @access  Private
exports.manualEntry = async (req, res) => {
    try {
        const { barcode } = req.body;
        
        if (!barcode) {
            return res.status(400).json({
                success: false,
                message: 'Barcode is required'
            });
        }

        console.log('📝 Manual entry for barcode:', barcode);
        
        // Try to find in database
        let product = await FoodDatabase.findOne({ barcode });
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });

    } catch (error) {
        console.error('Error in manualEntry:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get scan history
// @route   GET /api/scan/history
// @access  Private
exports.getScanHistory = async (req, res) => {
    try {
        const userId = req.user?.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const scans = await FoodScan.find({ user: userId })
            .sort({ scannedAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await FoodScan.countDocuments({ user: userId });

        res.json({
            success: true,
            data: scans,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error in getScanHistory:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get scan details
// @route   GET /api/scan/history/:id
// @access  Private
exports.getScanDetails = async (req, res) => {
    try {
        const userId = req.user?.id;
        const scan = await FoodScan.findOne({ 
            _id: req.params.id,
            user: userId 
        });
        
        if (!scan) {
            return res.status(404).json({
                success: false,
                message: 'Scan not found'
            });
        }
        
        res.json({
            success: true,
            data: scan
        });
    } catch (error) {
        console.error('Error in getScanDetails:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Delete scan
// @route   DELETE /api/scan/history/:id
// @access  Private
exports.deleteScan = async (req, res) => {
    try {
        const userId = req.user?.id;
        const scan = await FoodScan.findOneAndDelete({ 
            _id: req.params.id,
            user: userId 
        });
        
        if (!scan) {
            return res.status(404).json({
                success: false,
                message: 'Scan not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Scan deleted successfully'
        });
    } catch (error) {
        console.error('Error in deleteScan:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Compare multiple products
// @route   POST /api/scan/compare
// @access  Private
exports.compareProducts = async (req, res) => {
    try {
        const { barcodes } = req.body;
        
        if (!barcodes || !Array.isArray(barcodes) || barcodes.length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least 2 barcodes'
            });
        }

        const products = await FoodDatabase.find({ barcode: { $in: barcodes } });
        
        // Calculate which is healthier based on sugar content
        const productsWithScore = products.map(p => {
            const sugarContent = p.nutritionalInfo?.sugars?.total || 0;
            const carbsContent = p.nutritionalInfo?.totalCarbohydrates || 0;
            const healthScore = 100 - (sugarContent * 2) - (carbsContent * 0.5);
            
            return {
                ...p.toObject(),
                healthScore: Math.max(0, Math.min(100, healthScore))
            };
        });
        
        // Sort by health score
        productsWithScore.sort((a, b) => b.healthScore - a.healthScore);
        
        res.json({
            success: true,
            data: {
                products: productsWithScore,
                healthiest: productsWithScore[0] || null,
                leastHealthy: productsWithScore[productsWithScore.length - 1] || null
            }
        });
    } catch (error) {
        console.error('Error in compareProducts:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get recent scans
// @route   GET /api/scan/recent
// @access  Private
exports.getRecentScans = async (req, res) => {
    try {
        const userId = req.user?.id;
        const scans = await FoodScan.find({ user: userId })
            .sort({ scannedAt: -1 })
            .limit(10);
        
        res.json({
            success: true,
            data: scans
        });
    } catch (error) {
        console.error('Error in getRecentScans:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get daily stats
// @route   GET /api/scan/stats/daily
// @access  Private
exports.getDailyStats = async (req, res) => {
    try {
        const userId = req.user?.id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const scans = await FoodScan.find({
            user: userId,
            scannedAt: { $gte: today, $lt: tomorrow }
        }).sort({ scannedAt: -1 });
        
        // Calculate statistics
        const stats = {
            total: scans.length,
            green: scans.filter(s => s.classification === 'green').length,
            yellow: scans.filter(s => s.classification === 'yellow').length,
            red: scans.filter(s => s.classification === 'red').length,
            totalCarbs: scans.reduce((sum, s) => sum + (s.nutritionalInfo?.totalCarbohydrates || 0), 0),
            totalSugar: scans.reduce((sum, s) => sum + (s.nutritionalInfo?.sugars?.total || 0), 0)
        };
        
        res.json({
            success: true,
            data: {
                date: today.toISOString().split('T')[0],
                ...stats,
                scans
            }
        });
    } catch (error) {
        console.error('Error in getDailyStats:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Get weekly stats
// @route   GET /api/scan/stats/weekly
// @access  Private
exports.getWeeklyStats = async (req, res) => {
    try {
        const userId = req.user?.id;
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        
        const scans = await FoodScan.find({
            user: userId,
            scannedAt: { $gte: weekAgo }
        }).sort({ scannedAt: 1 });
        
        // Group by day
        const dailyStats = {};
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        
        scans.forEach(scan => {
            const date = scan.scannedAt.toISOString().split('T')[0];
            const dayName = days[new Date(scan.scannedAt).getDay()];
            
            if (!dailyStats[date]) {
                dailyStats[date] = {
                    date,
                    dayName,
                    total: 0,
                    green: 0,
                    yellow: 0,
                    red: 0,
                    scans: []
                };
            }
            
            dailyStats[date].total++;
            dailyStats[date][scan.classification || 'unknown']++;
            dailyStats[date].scans.push(scan);
        });
        
        res.json({
            success: true,
            data: Object.values(dailyStats)
        });
    } catch (error) {
        console.error('Error in getWeeklyStats:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};

// @desc    Batch scan multiple barcodes
// @route   POST /api/scan/batch
// @access  Private
exports.batchScan = async (req, res) => {
    try {
        const { barcodes } = req.body;
        
        if (!barcodes || !Array.isArray(barcodes)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of barcodes'
            });
        }

        const results = [];
        for (const barcode of barcodes) {
            const product = await FoodDatabase.findOne({ barcode });
            results.push({
                barcode,
                found: !!product,
                data: product || null
            });
        }
        
        res.json({
            success: true,
            data: {
                total: barcodes.length,
                found: results.filter(r => r.found).length,
                notFound: results.filter(r => !r.found).length,
                results
            }
        });
    } catch (error) {
        console.error('Error in batchScan:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
};