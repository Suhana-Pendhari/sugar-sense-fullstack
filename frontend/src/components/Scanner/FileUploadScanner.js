// import React, { useState, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { FaCloudUploadAlt, FaImage, FaTimes, FaCheck, FaSpinner, FaSearch } from 'react-icons/fa';
// import { toast } from 'react-toastify';
// import Quagga from 'quagga';
// import { scanService } from '../../services/scanService';

// const FileUploadScanner = ({ onScanComplete, onClose }) => {
//     const [files, setFiles] = useState([]);
//     const [previews, setPreviews] = useState([]);
//     const [uploading, setUploading] = useState(false);
//     const [results, setResults] = useState([]);
//     const [dragActive, setDragActive] = useState(false);
//     const fileInputRef = useRef(null);

//     const handleDrag = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         if (e.type === 'dragenter' || e.type === 'dragover') {
//             setDragActive(true);
//         } else if (e.type === 'dragleave') {
//             setDragActive(false);
//         }
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setDragActive(false);
        
//         const droppedFiles = Array.from(e.dataTransfer.files);
//         handleFiles(droppedFiles);
//     };

//     const handleFileSelect = (e) => {
//         const selectedFiles = Array.from(e.target.files);
//         handleFiles(selectedFiles);
//     };

//     const handleFiles = (newFiles) => {
//         // Filter only image files
//         const imageFiles = newFiles.filter(file => 
//             file.type.startsWith('image/')
//         );

//         if (imageFiles.length === 0) {
//             toast.error('Please select image files only');
//             return;
//         }

//         // Limit to 5 files
//         const totalFiles = [...files, ...imageFiles].slice(0, 5);
//         setFiles(totalFiles);

//         // Create previews
//         imageFiles.forEach(file => {
//             const reader = new FileReader();
//             reader.onloadend = () => {
//                 setPreviews(prev => [...prev, {
//                     file,
//                     preview: reader.result,
//                     id: Date.now() + Math.random()
//                 }]);
//             };
//             reader.readAsDataURL(file);
//         });
//     };

//     const removeFile = (indexToRemove) => {
//         setFiles(prev => prev.filter((_, index) => index !== indexToRemove));
//         setPreviews(prev => prev.filter((_, index) => index !== indexToRemove));
//     };

//     const clearAll = () => {
//         setFiles([]);
//         setPreviews([]);
//         setResults([]);
//         if (fileInputRef.current) {
//             fileInputRef.current.value = '';
//         }
//     };

//     const decodeBarcodeFromFile = (file) => {
//         return new Promise((resolve) => {
//             const objectUrl = URL.createObjectURL(file);

//             Quagga.decodeSingle(
//                 {
//                     src: objectUrl,
//                     numOfWorkers: 0,
//                     locate: true,
//                     inputStream: { size: 800 },
//                     decoder: {
//                         readers: [
//                             'ean_reader',
//                             'ean_8_reader',
//                             'upc_reader',
//                             'upc_e_reader',
//                             'code_128_reader',
//                             'code_39_reader',
//                             'codabar_reader',
//                             'i2of5_reader',
//                         ],
//                     },
//                 },
//                 (result) => {
//                     URL.revokeObjectURL(objectUrl);
//                     resolve(result?.codeResult?.code || null);
//                 }
//             );
//         });
//     };

//     const handleUpload = async () => {
//         if (files.length === 0) {
//             toast.warning('Please select at least one image');
//             return;
//         }

//         setUploading(true);
//         setResults([]);

//         try {
//             if (files.length === 1) {
//                 const code = await decodeBarcodeFromFile(files[0]);
//                 if (!code) {
//                     setResults([{
//                         filename: files[0].name,
//                         success: false,
//                         data: null,
//                         message: 'No barcode detected'
//                     }]);
//                     toast.error('No barcode detected');
//                     return;
//                 }

//                 const lookup = await scanService.scanBarcode(code);
//                 if (!lookup.success) {
//                     setResults([{
//                         filename: files[0].name,
//                         success: false,
//                         data: { barcode: code },
//                         message: lookup.message || 'Product not found'
//                     }]);
//                     toast.error(lookup.message || 'Product not found');
//                     return;
//                 }

//                 setResults([{
//                     filename: files[0].name,
//                     success: true,
//                     data: lookup.data,
//                     message: 'Barcode detected'
//                 }]);

//                 toast.success(`Barcode detected: ${code}`);
//                 if (onScanComplete) onScanComplete(lookup.data);
//             } else {
//                 const decoded = await Promise.all(
//                     files.map(async (file) => {
//                         try {
//                             const code = await decodeBarcodeFromFile(file);
//                             if (!code) {
//                                 return { filename: file.name, success: false, barcode: null, message: 'No barcode detected' };
//                             }
//                             const lookup = await scanService.scanBarcode(code);
//                             if (!lookup.success) {
//                                 return { filename: file.name, success: false, barcode: code, message: lookup.message || 'Product not found' };
//                             }
//                             return { filename: file.name, success: true, barcode: code, data: lookup.data, message: 'Barcode detected' };
//                         } catch (e) {
//                             return { filename: file.name, success: false, barcode: null, message: e?.message || 'Error processing image' };
//                         }
//                     })
//                 );

//                 setResults(decoded);

//                 const successCount = decoded.filter(r => r.success).length;
//                 if (successCount > 0) toast.success(`Successfully scanned ${successCount} barcodes`);
//                 else toast.warning('No barcodes detected in any image');
//             }
//         } catch (error) {
//             console.error('Upload error:', error);
//             toast.error(error.response?.data?.message || error.message || 'Error processing images');
//         } finally {
//             setUploading(false);
//         }
//     };

//     return (
//         <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             animate={{ opacity: 1, scale: 1 }}
//             exit={{ opacity: 0, scale: 0.95 }}
//             className="card"
//             style={{
//                 maxWidth: '600px',
//                 margin: '0 auto',
//                 position: 'relative'
//             }}
//         >
//             {/* Header */}
//             <div style={{
//                 display: 'flex',
//                 justifyContent: 'space-between',
//                 alignItems: 'center',
//                 marginBottom: '20px',
//             }}>
//                 <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
//                     <FaCloudUploadAlt color="var(--primary-color)" />
//                     Upload Barcode Image
//                 </h3>
//                 {onClose && (
//                     <button
//                         onClick={onClose}
//                         style={{
//                             background: 'none',
//                             border: 'none',
//                             fontSize: '20px',
//                             cursor: 'pointer',
//                             color: 'var(--text-light)'
//                         }}
//                     >
//                         <FaTimes />
//                     </button>
//                 )}
//             </div>

//             {/* Upload Area */}
//             <div
//                 onDragEnter={handleDrag}
//                 onDragLeave={handleDrag}
//                 onDragOver={handleDrag}
//                 onDrop={handleDrop}
//                 onClick={() => fileInputRef.current?.click()}
//                 style={{
//                     border: `2px dashed ${dragActive ? 'var(--primary-color)' : '#ddd'}`,
//                     borderRadius: '12px',
//                     padding: '40px 20px',
//                     textAlign: 'center',
//                     cursor: 'pointer',
//                     backgroundColor: dragActive ? 'rgba(76, 175, 80, 0.05)' : 'var(--background-light)',
//                     transition: 'all 0.3s',
//                     marginBottom: '20px',
//                 }}
//             >
//                 <input
//                     ref={fileInputRef}
//                     type="file"
//                     accept="image/*"
//                     onChange={handleFileSelect}
//                     multiple
//                     style={{ display: 'none' }}
//                 />
//                 <FaImage size={48} color={dragActive ? 'var(--primary-color)' : '#999'} />
//                 <p style={{ marginTop: '10px', color: dragActive ? 'var(--primary-color)' : 'var(--text-light)' }}>
//                     {dragActive ? 'Drop files here' : 'Click or drag images to upload'}
//                 </p>
//                 <p style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '5px' }}>
//                     Supports: JPG, PNG, GIF, WEBP (Max 5MB each, up to 5 files)
//                 </p>
//             </div>

//             {/* Preview Area */}
//             <AnimatePresence>
//                 {previews.length > 0 && (
//                     <motion.div
//                         initial={{ opacity: 0, height: 0 }}
//                         animate={{ opacity: 1, height: 'auto' }}
//                         exit={{ opacity: 0, height: 0 }}
//                         style={{ marginBottom: '20px' }}
//                     >
//                         <div style={{
//                             display: 'flex',
//                             justifyContent: 'space-between',
//                             alignItems: 'center',
//                             marginBottom: '10px',
//                         }}>
//                             <h4>Selected Images ({previews.length})</h4>
//                             <button
//                                 onClick={clearAll}
//                                 className="btn btn-outline"
//                                 style={{ padding: '4px 12px', fontSize: '12px' }}
//                             >
//                                 Clear All
//                             </button>
//                         </div>
//                         <div style={{
//                             display: 'grid',
//                             gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
//                             gap: '10px',
//                         }}>
//                             {previews.map((preview, index) => (
//                                 <motion.div
//                                     key={preview.id}
//                                     initial={{ scale: 0.8, opacity: 0 }}
//                                     animate={{ scale: 1, opacity: 1 }}
//                                     exit={{ scale: 0.8, opacity: 0 }}
//                                     style={{
//                                         position: 'relative',
//                                         aspectRatio: '1',
//                                         borderRadius: '8px',
//                                         overflow: 'hidden',
//                                         border: '2px solid #eee',
//                                     }}
//                                 >
//                                     <img
//                                         src={preview.preview}
//                                         alt={`Preview ${index + 1}`}
//                                         style={{
//                                             width: '100%',
//                                             height: '100%',
//                                             objectFit: 'cover',
//                                         }}
//                                     />
//                                     <button
//                                         onClick={(e) => {
//                                             e.stopPropagation();
//                                             removeFile(index);
//                                         }}
//                                         style={{
//                                             position: 'absolute',
//                                             top: '5px',
//                                             right: '5px',
//                                             width: '24px',
//                                             height: '24px',
//                                             borderRadius: '50%',
//                                             backgroundColor: 'rgba(0,0,0,0.5)',
//                                             color: 'white',
//                                             border: 'none',
//                                             cursor: 'pointer',
//                                             display: 'flex',
//                                             alignItems: 'center',
//                                             justifyContent: 'center',
//                                         }}
//                                     >
//                                         <FaTimes size={12} />
//                                     </button>
//                                 </motion.div>
//                             ))}
//                         </div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>

//             {/* Upload Button */}
//             {previews.length > 0 && (
//                 <motion.div
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                 >
//                     <button
//                         onClick={handleUpload}
//                         disabled={uploading}
//                         className="btn btn-primary"
//                         style={{
//                             width: '100%',
//                             padding: '14px',
//                             display: 'flex',
//                             alignItems: 'center',
//                             justifyContent: 'center',
//                             gap: '10px',
//                             opacity: uploading ? 0.7 : 1,
//                             cursor: uploading ? 'not-allowed' : 'pointer',
//                         }}
//                     >
//                         {uploading ? (
//                             <>
//                                 <FaSpinner style={{ animation: 'spin 1s linear infinite' }} />
//                                 Processing...
//                             </>
//                         ) : (
//                             <>
//                                 <FaSearch />
//                                 Scan Barcodes
//                             </>
//                         )}
//                     </button>
//                 </motion.div>
//             )}

//             {/* Results */}
//             <AnimatePresence>
//                 {results.length > 0 && (
//                     <motion.div
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, y: 20 }}
//                         style={{ marginTop: '20px' }}
//                     >
//                         <h4 style={{ marginBottom: '10px' }}>Results:</h4>
//                         <div style={{
//                             maxHeight: '200px',
//                             overflowY: 'auto',
//                             border: '1px solid #eee',
//                             borderRadius: '8px',
//                         }}>
//                             {results.map((result, index) => (
//                                 <div
//                                     key={index}
//                                     style={{
//                                         padding: '10px',
//                                         borderBottom: index < results.length - 1 ? '1px solid #eee' : 'none',
//                                         display: 'flex',
//                                         alignItems: 'center',
//                                         gap: '10px',
//                                         backgroundColor: result.success ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
//                                     }}
//                                 >
//                                     {result.success ? (
//                                         <FaCheck style={{ color: '#4CAF50' }} />
//                                     ) : (
//                                         <FaTimes style={{ color: '#F44336' }} />
//                                     )}
//                                     <div style={{ flex: 1 }}>
//                                         <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>
//                                             {result.filename}
//                                         </p>
//                                         {result.success ? (
//                                             <p style={{ fontSize: '11px', color: '#4CAF50', margin: 0 }}>
//                                                 Barcode: {result.data?.barcode || result.barcode}
//                                             </p>
//                                         ) : (
//                                             <p style={{ fontSize: '11px', color: '#F44336', margin: 0 }}>
//                                                 {result.message || 'No barcode detected'}
//                                             </p>
//                                         )}
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>

//             {/* Tips */}
//             <div style={{
//                 marginTop: '20px',
//                 padding: '15px',
//                 backgroundColor: 'var(--background-light)',
//                 borderRadius: '8px',
//                 fontSize: '13px',
//             }}>
//                 <p style={{ fontWeight: '600', marginBottom: '5px' }}>📸 Tips for best results:</p>
//                 <ul style={{ paddingLeft: '20px', color: 'var(--text-light)', margin: 0 }}>
//                     <li>Ensure the barcode is clearly visible and in focus</li>
//                     <li>Good lighting improves detection accuracy</li>
//                     <li>Avoid glare and shadows on the barcode</li>
//                     <li>Hold the camera parallel to the barcode</li>
//                     <li>For best results, crop the image to focus on the barcode</li>
//                 </ul>
//             </div>
//         </motion.div>
//     );
// };

// // Add the animation style
// const style = document.createElement('style');
// style.textContent = `
//     @keyframes spin {
//         from { transform: rotate(0deg); }
//         to { transform: rotate(360deg); }
//     }
// `;
// document.head.appendChild(style);

// export default FileUploadScanner;




// import React, { useState, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { FaCloudUploadAlt, FaImage, FaTimes, FaCheck, FaSpinner, FaSearch } from 'react-icons/fa';
// import { toast } from 'react-toastify';
// import api from '../../services/api';

// const FileUploadScanner = ({ onScanComplete, onClose }) => {
//     const [files, setFiles] = useState([]);
//     const [previews, setPreviews] = useState([]);
//     const [uploading, setUploading] = useState(false);
//     const [results, setResults] = useState([]);
//     const [dragActive, setDragActive] = useState(false);
//     const fileInputRef = useRef(null);

//     const handleDrag = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         if (e.type === 'dragenter' || e.type === 'dragover') {
//             setDragActive(true);
//         } else if (e.type === 'dragleave') {
//             setDragActive(false);
//         }
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         e.stopPropagation();
//         setDragActive(false);
        
//         const droppedFiles = Array.from(e.dataTransfer.files);
//         handleFiles(droppedFiles);
//     };

//     const handleFileSelect = (e) => {
//         const selectedFiles = Array.from(e.target.files);
//         handleFiles(selectedFiles);
//     };

//     const handleFiles = (newFiles) => {
//         // Filter only image files
//         const imageFiles = newFiles.filter(file => 
//             file.type.startsWith('image/')
//         );

//         if (imageFiles.length === 0) {
//             toast.error('Please select image files only');
//             return;
//         }

//         // Limit to 5 files
//         const totalFiles = [...files, ...imageFiles].slice(0, 5);
//         setFiles(totalFiles);

//         // Create previews
//         imageFiles.forEach(file => {
//             const reader = new FileReader();
//             reader.onloadend = () => {
//                 setPreviews(prev => [...prev, {
//                     file,
//                     preview: reader.result,
//                     id: Date.now() + Math.random()
//                 }]);
//             };
//             reader.readAsDataURL(file);
//         });
//     };

//     const removeFile = (indexToRemove) => {
//         setFiles(prev => prev.filter((_, index) => index !== indexToRemove));
//         setPreviews(prev => prev.filter((_, index) => index !== indexToRemove));
//     };

//     const clearAll = () => {
//         setFiles([]);
//         setPreviews([]);
//         setResults([]);
//         if (fileInputRef.current) {
//             fileInputRef.current.value = '';
//         }
//     };

//     const scanFromImage = async (formData) => {
//         const response = await api.post('/scan/upload', formData, {
//             headers: {
//                 'Content-Type': 'multipart/form-data',
//             },
//         });
//         return response.data;
//     };

//     const scanMultipleImages = async (formData) => {
//         const response = await api.post('/scan/upload-multiple', formData, {
//             headers: {
//                 'Content-Type': 'multipart/form-data',
//             },
//         });
//         return response.data;
//     };

//     const handleUpload = async () => {
//         if (files.length === 0) {
//             toast.warning('Please select at least one image');
//             return;
//         }

//         setUploading(true);
//         setResults([]);

//         try {
//             const formData = new FormData();
            
//             if (files.length === 1) {
//                 formData.append('barcodeImage', files[0]);
//                 const response = await scanFromImage(formData);
                
//                 setResults([{
//                     filename: files[0].name,
//                     success: response.success,
//                     data: response.data,
//                     message: response.message
//                 }]);

//                 if (response.success) {
//                     toast.success(`Barcode detected: ${response.data?.barcode || 'Success'}`);
//                     if (onScanComplete) {
//                         onScanComplete(response.data);
//                     }
//                 } else {
//                     toast.error(response.message || 'No barcode detected');
//                 }
//             } else {
//                 files.forEach(file => {
//                     formData.append('barcodeImages', file);
//                 });
                
//                 const response = await scanMultipleImages(formData);
//                 setResults(response.data?.results || []);
                
//                 const successCount = response.data?.successful || 0;
//                 if (successCount > 0) {
//                     toast.success(`Successfully scanned ${successCount} barcodes`);
//                 } else {
//                     toast.warning('No barcodes detected in any image');
//                 }
//             }
//         } catch (error) {
//             console.error('Upload error:', error);
//             toast.error(error.response?.data?.message || 'Error processing images');
//         } finally {
//             setUploading(false);
//         }
//     };

//     return (
//         <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             animate={{ opacity: 1, scale: 1 }}
//             exit={{ opacity: 0, scale: 0.95 }}
//             className="card"
//             style={{
//                 maxWidth: '600px',
//                 margin: '0 auto',
//                 position: 'relative'
//             }}
//         >
//             {/* Header */}
//             <div style={{
//                 display: 'flex',
//                 justifyContent: 'space-between',
//                 alignItems: 'center',
//                 marginBottom: '20px',
//             }}>
//                 <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
//                     <FaCloudUploadAlt color="var(--primary-color)" />
//                     Upload Barcode Image
//                 </h3>
//                 {onClose && (
//                     <button
//                         onClick={onClose}
//                         style={{
//                             background: 'none',
//                             border: 'none',
//                             fontSize: '20px',
//                             cursor: 'pointer',
//                             color: 'var(--text-light)'
//                         }}
//                     >
//                         <FaTimes />
//                     </button>
//                 )}
//             </div>

//             {/* Upload Area */}
//             <div
//                 onDragEnter={handleDrag}
//                 onDragLeave={handleDrag}
//                 onDragOver={handleDrag}
//                 onDrop={handleDrop}
//                 onClick={() => fileInputRef.current?.click()}
//                 style={{
//                     border: `2px dashed ${dragActive ? 'var(--primary-color)' : '#ddd'}`,
//                     borderRadius: '12px',
//                     padding: '40px 20px',
//                     textAlign: 'center',
//                     cursor: 'pointer',
//                     backgroundColor: dragActive ? 'rgba(76, 175, 80, 0.05)' : 'var(--background-light)',
//                     transition: 'all 0.3s',
//                     marginBottom: '20px',
//                 }}
//             >
//                 <input
//                     ref={fileInputRef}
//                     type="file"
//                     accept="image/*"
//                     onChange={handleFileSelect}
//                     multiple
//                     style={{ display: 'none' }}
//                 />
//                 <FaImage size={48} color={dragActive ? 'var(--primary-color)' : '#999'} />
//                 <p style={{ marginTop: '10px', color: dragActive ? 'var(--primary-color)' : 'var(--text-light)' }}>
//                     {dragActive ? 'Drop files here' : 'Click or drag images to upload'}
//                 </p>
//                 <p style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '5px' }}>
//                     Supports: JPG, PNG, GIF, WEBP (Max 5MB each, up to 5 files)
//                 </p>
//             </div>

//             {/* Preview Area */}
//             <AnimatePresence>
//                 {previews.length > 0 && (
//                     <motion.div
//                         initial={{ opacity: 0, height: 0 }}
//                         animate={{ opacity: 1, height: 'auto' }}
//                         exit={{ opacity: 0, height: 0 }}
//                         style={{ marginBottom: '20px' }}
//                     >
//                         <div style={{
//                             display: 'flex',
//                             justifyContent: 'space-between',
//                             alignItems: 'center',
//                             marginBottom: '10px',
//                         }}>
//                             <h4>Selected Images ({previews.length})</h4>
//                             <button
//                                 onClick={clearAll}
//                                 className="btn btn-outline"
//                                 style={{ padding: '4px 12px', fontSize: '12px' }}
//                             >
//                                 Clear All
//                             </button>
//                         </div>
//                         <div style={{
//                             display: 'grid',
//                             gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
//                             gap: '10px',
//                         }}>
//                             {previews.map((preview, index) => (
//                                 <motion.div
//                                     key={preview.id}
//                                     initial={{ scale: 0.8, opacity: 0 }}
//                                     animate={{ scale: 1, opacity: 1 }}
//                                     exit={{ scale: 0.8, opacity: 0 }}
//                                     style={{
//                                         position: 'relative',
//                                         aspectRatio: '1',
//                                         borderRadius: '8px',
//                                         overflow: 'hidden',
//                                         border: '2px solid #eee',
//                                     }}
//                                 >
//                                     <img
//                                         src={preview.preview}
//                                         alt={`Preview ${index + 1}`}
//                                         style={{
//                                             width: '100%',
//                                             height: '100%',
//                                             objectFit: 'cover',
//                                         }}
//                                     />
//                                     <button
//                                         onClick={(e) => {
//                                             e.stopPropagation();
//                                             removeFile(index);
//                                         }}
//                                         style={{
//                                             position: 'absolute',
//                                             top: '5px',
//                                             right: '5px',
//                                             width: '24px',
//                                             height: '24px',
//                                             borderRadius: '50%',
//                                             backgroundColor: 'rgba(0,0,0,0.5)',
//                                             color: 'white',
//                                             border: 'none',
//                                             cursor: 'pointer',
//                                             display: 'flex',
//                                             alignItems: 'center',
//                                             justifyContent: 'center',
//                                         }}
//                                     >
//                                         <FaTimes size={12} />
//                                     </button>
//                                 </motion.div>
//                             ))}
//                         </div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>

//             {/* Upload Button */}
//             {previews.length > 0 && (
//                 <motion.div
//                     initial={{ opacity: 0, y: 20 }}
//                     animate={{ opacity: 1, y: 0 }}
//                 >
//                     <button
//                         onClick={handleUpload}
//                         disabled={uploading}
//                         className="btn btn-primary"
//                         style={{
//                             width: '100%',
//                             padding: '14px',
//                             display: 'flex',
//                             alignItems: 'center',
//                             justifyContent: 'center',
//                             gap: '10px',
//                             opacity: uploading ? 0.7 : 1,
//                             cursor: uploading ? 'not-allowed' : 'pointer',
//                         }}
//                     >
//                         {uploading ? (
//                             <>
//                                 <FaSpinner style={{ animation: 'spin 1s linear infinite' }} />
//                                 Processing...
//                             </>
//                         ) : (
//                             <>
//                                 <FaSearch />
//                                 Scan Barcodes
//                             </>
//                         )}
//                     </button>
//                 </motion.div>
//             )}

//             {/* Results */}
//             <AnimatePresence>
//                 {results.length > 0 && (
//                     <motion.div
//                         initial={{ opacity: 0, y: 20 }}
//                         animate={{ opacity: 1, y: 0 }}
//                         exit={{ opacity: 0, y: 20 }}
//                         style={{ marginTop: '20px' }}
//                     >
//                         <h4 style={{ marginBottom: '10px' }}>Results:</h4>
//                         <div style={{
//                             maxHeight: '200px',
//                             overflowY: 'auto',
//                             border: '1px solid #eee',
//                             borderRadius: '8px',
//                         }}>
//                             {results.map((result, index) => (
//                                 <div
//                                     key={index}
//                                     style={{
//                                         padding: '10px',
//                                         borderBottom: index < results.length - 1 ? '1px solid #eee' : 'none',
//                                         display: 'flex',
//                                         alignItems: 'center',
//                                         gap: '10px',
//                                         backgroundColor: result.success ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
//                                     }}
//                                 >
//                                     {result.success ? (
//                                         <FaCheck style={{ color: '#4CAF50' }} />
//                                     ) : (
//                                         <FaTimes style={{ color: '#F44336' }} />
//                                     )}
//                                     <div style={{ flex: 1 }}>
//                                         <p style={{ fontSize: '12px', fontWeight: '600', margin: 0 }}>
//                                             {result.filename}
//                                         </p>
//                                         {result.success ? (
//                                             <p style={{ fontSize: '11px', color: '#4CAF50', margin: 0 }}>
//                                                 Barcode: {result.data?.barcode || result.barcode}
//                                             </p>
//                                         ) : (
//                                             <p style={{ fontSize: '11px', color: '#F44336', margin: 0 }}>
//                                                 {result.message || 'No barcode detected'}
//                                             </p>
//                                         )}
//                                     </div>
//                                 </div>
//                             ))}
//                         </div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>

//             {/* Tips */}
//             <div style={{
//                 marginTop: '20px',
//                 padding: '15px',
//                 backgroundColor: 'var(--background-light)',
//                 borderRadius: '8px',
//                 fontSize: '13px',
//             }}>
//                 <p style={{ fontWeight: '600', marginBottom: '5px' }}>📸 Tips for best results:</p>
//                 <ul style={{ paddingLeft: '20px', color: 'var(--text-light)', margin: 0 }}>
//                     <li>Ensure the barcode is clearly visible and in focus</li>
//                     <li>Good lighting improves detection accuracy</li>
//                     <li>Avoid glare and shadows on the barcode</li>
//                     <li>Hold the camera parallel to the barcode</li>
//                     <li>For best results, crop the image to focus on the barcode</li>
//                 </ul>
//             </div>
//         </motion.div>
//     );
// };

// // Add animation style
// const style = document.createElement('style');
// style.textContent = `
//     @keyframes spin {
//         from { transform: rotate(0deg); }
//         to { transform: rotate(360deg); }
//     }
// `;
// document.head.appendChild(style);

// export default FileUploadScanner;






import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCloudUploadAlt, FaImage, FaTimes, FaCheck, FaSpinner, FaSearch } from 'react-icons/fa';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { scanService } from '../../services/scanService';

const FileUploadScanner = ({ onScanComplete, onClose }) => {
    const [files, setFiles] = useState([]);
    const [previews, setPreviews] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [results, setResults] = useState([]);
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        
        const droppedFiles = Array.from(e.dataTransfer.files);
        handleFiles(droppedFiles);
    };

    const handleFileSelect = (e) => {
        const selectedFiles = Array.from(e.target.files);
        handleFiles(selectedFiles);
    };

    const handleFiles = (newFiles) => {
        // Filter only image files
        const imageFiles = newFiles.filter(file => 
            file.type.startsWith('image/')
        );

        if (imageFiles.length === 0) {
            toast.error('Please select image files only');
            return;
        }

        // Limit to 5 files
        const totalFiles = [...files, ...imageFiles].slice(0, 5);
        setFiles(totalFiles);

        // Create previews
        imageFiles.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviews(prev => [...prev, {
                    file,
                    preview: reader.result,
                    id: Date.now() + Math.random()
                }]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeFile = (indexToRemove) => {
        setFiles(prev => prev.filter((_, index) => index !== indexToRemove));
        setPreviews(prev => prev.filter((_, index) => index !== indexToRemove));
    };

    const clearAll = () => {
        setFiles([]);
        setPreviews([]);
        setResults([]);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const scanFromImage = async (formData) => {
        try {
            const response = await api.post('/scan/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.error('Scan from image API error:', error);
            throw error;
        }
    };

    const scanMultipleImages = async (formData) => {
        try {
            const response = await api.post('/scan/upload-multiple', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.error('Scan multiple images API error:', error);
            throw error;
        }
    };

    // Function to lookup product by barcode
    const lookupProductByBarcode = async (barcode) => {
        try {
            console.log('Looking up product with barcode:', barcode);
            const result = await scanService.scanBarcode(barcode);
            console.log('Product lookup result:', result);
            return result;
        } catch (error) {
            console.error('Product lookup error:', error);
            return {
                success: false,
                message: 'Error looking up product'
            };
        }
    };

    const handleUpload = async () => {
        if (files.length === 0) {
            toast.warning('Please select at least one image');
            return;
        }

        setUploading(true);
        setResults([]);

        try {
            const formData = new FormData();
            
            if (files.length === 1) {
                formData.append('barcodeImage', files[0]);
                
                // Step 1: Extract barcode from image
                toast.info('Extracting barcode from image...');
                const scanResponse = await scanFromImage(formData);
                
                console.log('Scan response:', scanResponse);
                
                if (scanResponse.success && scanResponse.data?.barcode) {
                    const barcode = scanResponse.data.barcode;
                    toast.success(`Barcode detected: ${barcode}`);
                    
                    // Step 2: Lookup product by barcode
                    toast.info('Looking up product information...');
                    const productResult = await lookupProductByBarcode(barcode);
                    
                    if (productResult.success) {
                        toast.success('Product found!');
                        
                        const resultItem = {
                            filename: files[0].name,
                            success: true,
                            barcode: barcode,
                            data: productResult.data,
                            message: 'Product found'
                        };
                        
                        setResults([resultItem]);
                        
                        if (onScanComplete) {
                            onScanComplete(productResult.data);
                        }
                    } else {
                        // Product not found but barcode was detected
                        toast.warning('Barcode detected but product not found in database');
                        
                        const resultItem = {
                            filename: files[0].name,
                            success: false,
                            barcode: barcode,
                            message: 'Product not found in database',
                            data: {
                                barcode: barcode,
                                productName: 'Unknown Product',
                                brand: 'Unknown Brand'
                            }
                        };
                        
                        setResults([resultItem]);
                        
                        // Still return the barcode info
                        if (onScanComplete) {
                            onScanComplete({
                                barcode: barcode,
                                productName: 'Unknown Product',
                                brand: 'Unknown Brand'
                            });
                        }
                    }
                } else {
                    // No barcode detected
                    toast.error(scanResponse.message || 'No barcode detected in image');
                    
                    setResults([{
                        filename: files[0].name,
                        success: false,
                        message: scanResponse.message || 'No barcode detected'
                    }]);
                }
            } else {
                // Multiple files
                files.forEach(file => {
                    formData.append('barcodeImages', file);
                });
                
                toast.info(`Processing ${files.length} images...`);
                const response = await scanMultipleImages(formData);
                
                console.log('Batch scan response:', response);
                
                const batchResults = response.data?.results || [];
                
                // For each detected barcode, try to lookup the product
                const enhancedResults = await Promise.all(
                    batchResults.map(async (result) => {
                        if (result.success && result.barcode) {
                            const productResult = await lookupProductByBarcode(result.barcode);
                            return {
                                ...result,
                                productData: productResult.success ? productResult.data : null,
                                productFound: productResult.success
                            };
                        }
                        return result;
                    })
                );
                
                setResults(enhancedResults);
                
                const successCount = enhancedResults.filter(r => r.success && r.productFound).length;
                const detectedCount = enhancedResults.filter(r => r.success).length;
                
                if (successCount > 0) {
                    toast.success(`Found ${successCount} products`);
                } else if (detectedCount > 0) {
                    toast.warning(`${detectedCount} barcodes detected but products not found`);
                } else {
                    toast.warning('No barcodes detected');
                }
            }
        } catch (error) {
            console.error('Upload error:', error);
            toast.error(error.response?.data?.message || 'Error processing images');
        } finally {
            setUploading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="card"
            style={{
                maxWidth: '600px',
                margin: '0 auto',
                position: 'relative'
            }}
        >
            {/* Header */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
            }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <FaCloudUploadAlt color="var(--primary-color)" />
                    Upload Barcode Image
                </h3>
                {onClose && (
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            fontSize: '20px',
                            cursor: 'pointer',
                            color: 'var(--text-light)'
                        }}
                    >
                        <FaTimes />
                    </button>
                )}
            </div>

            {/* Upload Area */}
            <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                    border: `2px dashed ${dragActive ? 'var(--primary-color)' : '#ddd'}`,
                    borderRadius: '12px',
                    padding: '40px 20px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: dragActive ? 'rgba(76, 175, 80, 0.05)' : 'var(--background-light)',
                    transition: 'all 0.3s',
                    marginBottom: '20px',
                }}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    multiple
                    style={{ display: 'none' }}
                />
                <FaImage size={48} color={dragActive ? 'var(--primary-color)' : '#999'} />
                <p style={{ marginTop: '10px', color: dragActive ? 'var(--primary-color)' : 'var(--text-light)' }}>
                    {dragActive ? 'Drop files here' : 'Click or drag images to upload'}
                </p>
                <p style={{ fontSize: '12px', color: 'var(--text-light)', marginTop: '5px' }}>
                    Supports: JPG, PNG, GIF, WEBP (Max 5MB each, up to 5 files)
                </p>
            </div>

            {/* Preview Area */}
            <AnimatePresence>
                {previews.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ marginBottom: '20px' }}
                    >
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '10px',
                        }}>
                            <h4>Selected Images ({previews.length})</h4>
                            <button
                                onClick={clearAll}
                                className="btn btn-outline"
                                style={{ padding: '4px 12px', fontSize: '12px' }}
                            >
                                Clear All
                            </button>
                        </div>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                            gap: '10px',
                        }}>
                            {previews.map((preview, index) => (
                                <motion.div
                                    key={preview.id}
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.8, opacity: 0 }}
                                    style={{
                                        position: 'relative',
                                        aspectRatio: '1',
                                        borderRadius: '8px',
                                        overflow: 'hidden',
                                        border: '2px solid #eee',
                                    }}
                                >
                                    <img
                                        src={preview.preview}
                                        alt={`Preview ${index + 1}`}
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                        }}
                                    />
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            removeFile(index);
                                        }}
                                        style={{
                                            position: 'absolute',
                                            top: '5px',
                                            right: '5px',
                                            width: '24px',
                                            height: '24px',
                                            borderRadius: '50%',
                                            backgroundColor: 'rgba(0,0,0,0.5)',
                                            color: 'white',
                                            border: 'none',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        <FaTimes size={12} />
                                    </button>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Upload Button */}
            {previews.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <button
                        onClick={handleUpload}
                        disabled={uploading}
                        className="btn btn-primary"
                        style={{
                            width: '100%',
                            padding: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '10px',
                            opacity: uploading ? 0.7 : 1,
                            cursor: uploading ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {uploading ? (
                            <>
                                <FaSpinner style={{ animation: 'spin 1s linear infinite' }} />
                                Processing...
                            </>
                        ) : (
                            <>
                                <FaSearch />
                                Scan Barcodes
                            </>
                        )}
                    </button>
                </motion.div>
            )}

            {/* Results */}
            <AnimatePresence>
                {results.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        style={{ marginTop: '20px' }}
                    >
                        <h4 style={{ marginBottom: '10px' }}>Results:</h4>
                        <div style={{
                            maxHeight: '300px',
                            overflowY: 'auto',
                            border: '1px solid #eee',
                            borderRadius: '8px',
                        }}>
                            {results.map((result, index) => (
                                <div
                                    key={index}
                                    style={{
                                        padding: '15px',
                                        borderBottom: index < results.length - 1 ? '1px solid #eee' : 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '15px',
                                        backgroundColor: result.productFound ? 'rgba(76, 175, 80, 0.1)' : 
                                                      result.success ? 'rgba(255, 193, 7, 0.1)' : 
                                                      'rgba(244, 67, 54, 0.1)',
                                    }}
                                >
                                    {result.productFound ? (
                                        <FaCheck style={{ color: '#4CAF50', flexShrink: 0 }} />
                                    ) : result.success ? (
                                        <FaCheck style={{ color: '#FFC107', flexShrink: 0 }} />
                                    ) : (
                                        <FaTimes style={{ color: '#F44336', flexShrink: 0 }} />
                                    )}
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '13px', fontWeight: '600', margin: '0 0 5px 0' }}>
                                            {result.filename}
                                        </p>
                                        {result.barcode && (
                                            <p style={{ 
                                                fontSize: '12px', 
                                                color: result.productFound ? '#4CAF50' : '#FFC107',
                                                margin: '0 0 5px 0',
                                                fontFamily: 'monospace'
                                            }}>
                                                Barcode: {result.barcode}
                                            </p>
                                        )}
                                        {result.productData && (
                                            <p style={{ fontSize: '12px', margin: '0 0 5px 0' }}>
                                                Product: {result.productData.productName}
                                            </p>
                                        )}
                                        <p style={{ 
                                            fontSize: '11px', 
                                            color: result.productFound ? '#4CAF50' : 
                                                  result.success ? '#FFC107' : '#F44336',
                                            margin: 0
                                        }}>
                                            {result.productFound ? '✓ Product found' : 
                                             result.success ? '⚠️ Barcode detected, product not found' : 
                                             result.message || 'No barcode detected'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Tips */}
            <div style={{
                marginTop: '20px',
                padding: '15px',
                backgroundColor: 'var(--background-light)',
                borderRadius: '8px',
                fontSize: '13px',
            }}>
                <p style={{ fontWeight: '600', marginBottom: '5px' }}>📸 Tips for best results:</p>
                <ul style={{ paddingLeft: '20px', color: 'var(--text-light)', margin: 0 }}>
                    <li>Ensure the barcode is clearly visible and in focus</li>
                    <li>Good lighting improves detection accuracy</li>
                    <li>Avoid glare and shadows on the barcode</li>
                    <li>Hold the camera parallel to the barcode</li>
                    <li>For best results, crop the image to focus on the barcode</li>
                </ul>
            </div>
        </motion.div>
    );
};

// Add animation style
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

export default FileUploadScanner;