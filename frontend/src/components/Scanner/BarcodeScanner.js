// // import React, { useState, useEffect, useRef } from 'react';
// // import { motion, AnimatePresence } from 'framer-motion';
// // import { FaCamera, FaTimes, FaRedo, FaQrcode } from 'react-icons/fa';
// // import { toast } from 'react-toastify';
// // import Quagga from 'quagga';

// // const BarcodeScanner = ({ onDetected, onClose, isActive }) => {
// //   const [scanning, setScanning] = useState(false);
// //   const [error, setError] = useState(null);
// //   const [permission, setPermission] = useState(null);
// //   const [lastCode, setLastCode] = useState(null);
// //   const scannerRef = useRef(null);

// //   useEffect(() => {
// //     if (isActive) {
// //       startScanner();
// //     }

// //     return () => {
// //       stopScanner();
// //     };
// //   }, [isActive]);

// //   const startScanner = async () => {
// //     try {
// //       // Check camera permission
// //       const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
// //       setPermission('granted');
      
// //       // Stop any tracks from the test stream
// //       stream.getTracks().forEach(track => track.stop());

// //       // Initialize Quagga
// //       await Quagga.init({
// //         inputStream: {
// //           name: "Live",
// //           type: "LiveStream",
// //           target: scannerRef.current,
// //           constraints: {
// //             width: 640,
// //             height: 480,
// //             facingMode: "environment",
// //             aspectRatio: { min: 1, max: 2 }
// //           },
// //         },
// //         decoder: {
// //           readers: [
// //             "ean_reader",
// //             "ean_8_reader",
// //             "upc_reader",
// //             "upc_e_reader",
// //             "code_128_reader",
// //             "code_39_reader",
// //             "codabar_reader"
// //           ],
// //           debug: {
// //             showCanvas: false,
// //             showPatches: false,
// //             showFoundPatches: false,
// //             showSkeleton: false,
// //             showLabels: false,
// //             showPatchLabels: false,
// //             showRemainingPatchLabels: false
// //           }
// //         },
// //         locate: true,
// //         numOfWorkers: 2,
// //         frequency: 10
// //       });

// //       Quagga.start();
// //       setScanning(true);
// //       setError(null);

// //       // Handle detection
// //       Quagga.onDetected((data) => {
// //         const code = data.codeResult.code;
// //         console.log('Barcode detected:', code);
// //         setLastCode(code);
        
// //         // Vibrate if supported
// //         if (navigator.vibrate) {
// //           navigator.vibrate(200);
// //         }

// //         // Stop scanning immediately
// //         stopScanner();

// //         // Call the callback with the detected code
// //         if (onDetected) {
// //           onDetected(code);
// //         }
// //       });

// //       // Handle errors
// //       Quagga.onProcessed((result) => {
// //         // Optional: draw bounding box
// //       });

// //     } catch (err) {
// //       console.error('Scanner error:', err);
      
// //       if (err.name === 'NotAllowedError') {
// //         setPermission('denied');
// //         setError('Camera access denied. Please enable camera permissions.');
// //         toast.error('Camera access denied');
// //       } else if (err.name === 'NotFoundError') {
// //         setError('No camera found on this device');
// //         toast.error('No camera found');
// //       } else if (err.name === 'NotReadableError') {
// //         setError('Camera is already in use by another application');
// //         toast.error('Camera in use');
// //       } else {
// //         setError('Failed to start camera: ' + err.message);
// //         toast.error('Camera error');
// //       }
// //     }
// //   };

// //   const stopScanner = () => {
// //     try {
// //       if (Quagga) {
// //         Quagga.stop();
// //       }
// //       setScanning(false);
// //     } catch (err) {
// //       console.error('Error stopping scanner:', err);
// //     }
// //   };

// //   const restartScanner = () => {
// //     stopScanner();
// //     setTimeout(() => {
// //       startScanner();
// //     }, 500);
// //   };

// //   const handleManualInput = () => {
// //     stopScanner();
// //     if (onClose) {
// //       onClose('manual');
// //     }
// //   };

// //   return (
// //     <motion.div
// //       initial={{ opacity: 0 }}
// //       animate={{ opacity: 1 }}
// //       exit={{ opacity: 0 }}
// //       className="scanner-container"
// //       style={{
// //         position: 'fixed',
// //         top: 0,
// //         left: 0,
// //         right: 0,
// //         bottom: 0,
// //         backgroundColor: 'rgba(0,0,0,0.9)',
// //         zIndex: 1000,
// //         display: 'flex',
// //         flexDirection: 'column',
// //       }}
// //     >
// //       {/* Header */}
// //       <div style={{
// //         padding: '20px',
// //         display: 'flex',
// //         justifyContent: 'space-between',
// //         alignItems: 'center',
// //         color: 'white',
// //         backgroundColor: 'rgba(0,0,0,0.5)',
// //       }}>
// //         <h3 style={{ margin: 0 }}>Scan Barcode</h3>
// //         <button
// //           onClick={() => onClose && onClose()}
// //           style={{
// //             background: 'none',
// //             border: 'none',
// //             color: 'white',
// //             fontSize: '24px',
// //             cursor: 'pointer',
// //           }}
// //         >
// //           <FaTimes />
// //         </button>
// //       </div>

// //       {/* Scanner View */}
// //       <div
// //         ref={scannerRef}
// //         style={{
// //           flex: 1,
// //           position: 'relative',
// //           overflow: 'hidden',
// //           backgroundColor: '#000',
// //         }}
// //       />

// //       {/* Scanner Overlay */}
// //       <div
// //         style={{
// //           position: 'absolute',
// //           top: '50%',
// //           left: '50%',
// //           transform: 'translate(-50%, -50%)',
// //           width: '280px',
// //           height: '200px',
// //           border: '2px solid rgba(255,255,255,0.5)',
// //           borderRadius: '10px',
// //           boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)',
// //           pointerEvents: 'none',
// //         }}
// //       />

// //       {/* Error Message */}
// //       <AnimatePresence>
// //         {error && (
// //           <motion.div
// //             initial={{ opacity: 0, y: 20 }}
// //             animate={{ opacity: 1, y: 0 }}
// //             exit={{ opacity: 0, y: 20 }}
// //             style={{
// //               position: 'absolute',
// //               bottom: '120px',
// //               left: '20px',
// //               right: '20px',
// //               backgroundColor: '#F44336',
// //               color: 'white',
// //               padding: '15px',
// //               borderRadius: '10px',
// //               textAlign: 'center',
// //               zIndex: 10,
// //             }}
// //           >
// //             {error}
// //           </motion.div>
// //         )}
// //       </AnimatePresence>

// //       {/* Last Detected Code */}
// //       <AnimatePresence>
// //         {lastCode && (
// //           <motion.div
// //             initial={{ opacity: 0, y: -20 }}
// //             animate={{ opacity: 1, y: 0 }}
// //             exit={{ opacity: 0, y: -20 }}
// //             style={{
// //               position: 'absolute',
// //               top: '100px',
// //               left: '20px',
// //               right: '20px',
// //               backgroundColor: '#4CAF50',
// //               color: 'white',
// //               padding: '10px',
// //               borderRadius: '10px',
// //               textAlign: 'center',
// //               zIndex: 10,
// //             }}
// //           >
// //             Detected: {lastCode}
// //           </motion.div>
// //         )}
// //       </AnimatePresence>

// //       {/* Controls */}
// //       <div style={{
// //         padding: '20px',
// //         display: 'flex',
// //         justifyContent: 'center',
// //         gap: '20px',
// //         backgroundColor: 'rgba(0,0,0,0.8)',
// //       }}>
// //         {permission === 'denied' ? (
// //           <button
// //             onClick={() => window.location.reload()}
// //             className="btn btn-primary"
// //             style={{
// //               display: 'flex',
// //               alignItems: 'center',
// //               gap: '10px',
// //             }}
// //           >
// //             <FaRedo />
// //             Retry Permission
// //           </button>
// //         ) : (
// //           <>
// //             {scanning ? (
// //               <button
// //                 onClick={stopScanner}
// //                 className="btn btn-outline"
// //                 style={{
// //                   color: 'white',
// //                   borderColor: 'white',
// //                   display: 'flex',
// //                   alignItems: 'center',
// //                   gap: '10px',
// //                 }}
// //               >
// //                 <FaTimes />
// //                 Stop
// //               </button>
// //             ) : (
// //               <button
// //                 onClick={restartScanner}
// //                 className="btn btn-outline"
// //                 style={{
// //                   color: 'white',
// //                   borderColor: 'white',
// //                   display: 'flex',
// //                   alignItems: 'center',
// //                   gap: '10px',
// //                 }}
// //               >
// //                 <FaRedo />
// //                 Restart
// //               </button>
// //             )}
// //             <button
// //               onClick={handleManualInput}
// //               className="btn btn-primary"
// //               style={{
// //                 display: 'flex',
// //                 alignItems: 'center',
// //                 gap: '10px',
// //               }}
// //             >
// //               <FaQrcode />
// //               Manual Entry
// //             </button>
// //           </>
// //         )}
// //       </div>

// //       {/* Instructions */}
// //       <div style={{
// //         padding: '15px',
// //         backgroundColor: 'rgba(0,0,0,0.6)',
// //         color: 'white',
// //         fontSize: '14px',
// //         textAlign: 'center',
// //       }}>
// //         <p>Position the barcode within the frame. Hold steady for best results.</p>
// //       </div>
// //     </motion.div>
// //   );
// // };

// // export default BarcodeScanner;



// import React, { useState, useEffect, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { FaCamera, FaTimes, FaRedo, FaQrcode } from 'react-icons/fa';
// import { toast } from 'react-toastify';
// import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';

// const BarcodeScanner = ({ onDetected, onClose, isActive }) => {
//   const [scanning, setScanning] = useState(false);
//   const [error, setError] = useState(null);
//   const [permission, setPermission] = useState(null);
//   const [lastCode, setLastCode] = useState(null);
//   const videoRef = useRef(null);
//   const codeReader = useRef(null);

//   useEffect(() => {
//     if (isActive) {
//       startScanner();
//     }

//     return () => {
//       stopScanner();
//     };
//   }, [isActive]);

//   const startScanner = async () => {
//     try {
//       // Check camera permission
//       const stream = await navigator.mediaDevices.getUserMedia({ 
//         video: { facingMode: "environment" } 
//       });
      
//       // Stop the test stream
//       stream.getTracks().forEach(track => track.stop());
      
//       setPermission('granted');
//       setError(null);

//       // Initialize ZXing reader
//       codeReader.current = new BrowserMultiFormatReader();
      
//       // Start decoding from video stream
//       const videoInputDevices = await codeReader.current.listVideoInputDevices();
//       console.log('Video devices:', videoInputDevices);
      
//       // Use the back camera if available
//       const selectedDeviceId = videoInputDevices.find(
//         device => device.label.toLowerCase().includes('back') || 
//                   device.label.toLowerCase().includes('environment')
//       )?.deviceId || videoInputDevices[0]?.deviceId;

//       if (!selectedDeviceId) {
//         throw new Error('No camera found');
//       }

//       // Start decoding
//       await codeReader.current.decodeFromVideoDevice(
//         selectedDeviceId,
//         videoRef.current,
//         (result, error) => {
//           if (result) {
//             // Barcode detected
//             const code = result.getText();
//             console.log('Barcode detected:', code);
//             setLastCode(code);
            
//             // Vibrate if supported
//             if (navigator.vibrate) {
//               navigator.vibrate(200);
//             }

//             // Stop scanning
//             stopScanner();

//             // Call the callback
//             if (onDetected) {
//               onDetected(code);
//             }
//           }
          
//           if (error && !(error instanceof NotFoundException)) {
//             console.error('Scan error:', error);
//           }
//         }
//       );

//       setScanning(true);

//     } catch (err) {
//       console.error('Scanner error:', err);
      
//       if (err.name === 'NotAllowedError' || err.message.includes('permission')) {
//         setPermission('denied');
//         setError('Camera access denied. Please enable camera permissions.');
//         toast.error('Camera access denied');
//       } else if (err.name === 'NotFoundError' || err.message.includes('No camera')) {
//         setError('No camera found on this device');
//         toast.error('No camera found');
//       } else if (err.name === 'NotReadableError' || err.message.includes('in use')) {
//         setError('Camera is already in use by another application');
//         toast.error('Camera in use');
//       } else {
//         setError('Failed to start camera: ' + err.message);
//         toast.error('Camera error');
//       }
//     }
//   };

//   const stopScanner = () => {
//     try {
//       if (codeReader.current) {
//         codeReader.current.reset();
//         codeReader.current = null;
//       }
//       setScanning(false);
//     } catch (err) {
//       console.error('Error stopping scanner:', err);
//     }
//   };

//   const restartScanner = () => {
//     stopScanner();
//     setTimeout(() => {
//       startScanner();
//     }, 500);
//   };

//   const handleManualInput = () => {
//     stopScanner();
//     if (onClose) {
//       onClose('manual');
//     }
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       className="scanner-container"
//       style={{
//         position: 'fixed',
//         top: 0,
//         left: 0,
//         right: 0,
//         bottom: 0,
//         backgroundColor: 'rgba(0,0,0,0.9)',
//         zIndex: 1000,
//         display: 'flex',
//         flexDirection: 'column',
//       }}
//     >
//       {/* Header */}
//       <div style={{
//         padding: '20px',
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         color: 'white',
//         backgroundColor: 'rgba(0,0,0,0.5)',
//       }}>
//         <h3 style={{ margin: 0 }}>Scan Barcode</h3>
//         <button
//           onClick={() => onClose && onClose()}
//           style={{
//             background: 'none',
//             border: 'none',
//             color: 'white',
//             fontSize: '24px',
//             cursor: 'pointer',
//           }}
//         >
//           <FaTimes />
//         </button>
//       </div>

//       {/* Scanner View */}
//       <div style={{
//         flex: 1,
//         position: 'relative',
//         overflow: 'hidden',
//         backgroundColor: '#000',
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//       }}>
//         <video
//           ref={videoRef}
//           style={{
//             width: '100%',
//             height: '100%',
//             objectFit: 'cover',
//           }}
//         />
//       </div>

//       {/* Scanner Overlay */}
//       <div
//         style={{
//           position: 'absolute',
//           top: '50%',
//           left: '50%',
//           transform: 'translate(-50%, -50%)',
//           width: '280px',
//           height: '200px',
//           border: '2px solid rgba(255,255,255,0.5)',
//           borderRadius: '10px',
//           boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)',
//           pointerEvents: 'none',
//         }}
//       />

//       {/* Scanning Line Animation */}
//       <div
//         style={{
//           position: 'absolute',
//           top: '50%',
//           left: '50%',
//           transform: 'translate(-50%, -50%)',
//           width: '280px',
//           height: '2px',
//           backgroundColor: 'rgba(255,255,255,0.8)',
//           boxShadow: '0 0 10px #fff',
//           animation: 'scan 2s linear infinite',
//           pointerEvents: 'none',
//         }}
//       />

//       {/* Error Message */}
//       <AnimatePresence>
//         {error && (
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: 20 }}
//             style={{
//               position: 'absolute',
//               bottom: '120px',
//               left: '20px',
//               right: '20px',
//               backgroundColor: '#F44336',
//               color: 'white',
//               padding: '15px',
//               borderRadius: '10px',
//               textAlign: 'center',
//               zIndex: 10,
//             }}
//           >
//             {error}
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Last Detected Code */}
//       <AnimatePresence>
//         {lastCode && (
//           <motion.div
//             initial={{ opacity: 0, y: -20 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -20 }}
//             style={{
//               position: 'absolute',
//               top: '100px',
//               left: '20px',
//               right: '20px',
//               backgroundColor: '#4CAF50',
//               color: 'white',
//               padding: '10px',
//               borderRadius: '10px',
//               textAlign: 'center',
//               zIndex: 10,
//             }}
//           >
//             Detected: {lastCode}
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Controls */}
//       <div style={{
//         padding: '20px',
//         display: 'flex',
//         justifyContent: 'center',
//         gap: '20px',
//         backgroundColor: 'rgba(0,0,0,0.8)',
//       }}>
//         {permission === 'denied' ? (
//           <button
//             onClick={() => window.location.reload()}
//             className="btn btn-primary"
//             style={{
//               display: 'flex',
//               alignItems: 'center',
//               gap: '10px',
//             }}
//           >
//             <FaRedo />
//             Retry Permission
//           </button>
//         ) : (
//           <>
//             {scanning ? (
//               <button
//                 onClick={stopScanner}
//                 className="btn btn-outline"
//                 style={{
//                   color: 'white',
//                   borderColor: 'white',
//                   display: 'flex',
//                   alignItems: 'center',
//                   gap: '10px',
//                 }}
//               >
//                 <FaTimes />
//                 Stop
//               </button>
//             ) : (
//               <button
//                 onClick={restartScanner}
//                 className="btn btn-outline"
//                 style={{
//                   color: 'white',
//                   borderColor: 'white',
//                   display: 'flex',
//                   alignItems: 'center',
//                   gap: '10px',
//                 }}
//               >
//                 <FaRedo />
//                 Restart
//               </button>
//             )}
//             <button
//               onClick={handleManualInput}
//               className="btn btn-primary"
//               style={{
//                 display: 'flex',
//                 alignItems: 'center',
//                 gap: '10px',
//               }}
//             >
//               <FaQrcode />
//               Manual Entry
//             </button>
//           </>
//         )}
//       </div>

//       {/* Instructions */}
//       <div style={{
//         padding: '15px',
//         backgroundColor: 'rgba(0,0,0,0.6)',
//         color: 'white',
//         fontSize: '14px',
//         textAlign: 'center',
//       }}>
//         <p>Position the barcode within the frame. Hold steady for best results.</p>
//       </div>

//       {/* Animation Keyframes */}
//       <style jsx>{`
//         @keyframes scan {
//           0% {
//             top: 30%;
//           }
//           50% {
//             top: 70%;
//           }
//           100% {
//             top: 30%;
//           }
//         }
//       `}</style>
//     </motion.div>
//   );
// };

// export default BarcodeScanner;



import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCamera, FaTimes, FaRedo, FaQrcode } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library';

const BarcodeScanner = ({ onDetected, onClose, isActive }) => {
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState(null);
  const [permission, setPermission] = useState(null);
  const [lastCode, setLastCode] = useState(null);
  const videoRef = useRef(null);
  const codeReader = useRef(null);

  useEffect(() => {
    if (isActive) {
      startScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isActive]);

  const startScanner = async () => {
    try {
      // Check camera permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      
      // Stop the test stream
      stream.getTracks().forEach(track => track.stop());
      
      setPermission('granted');
      setError(null);

      // Initialize ZXing reader
      codeReader.current = new BrowserMultiFormatReader();
      
      // Get available video devices
      const videoInputDevices = await codeReader.current.listVideoInputDevices();
      console.log('Video devices:', videoInputDevices);
      
      // Find back camera
      let selectedDeviceId = videoInputDevices[0]?.deviceId;
      
      // Try to find the back camera
      for (const device of videoInputDevices) {
        const label = device.label.toLowerCase();
        if (label.includes('back') || label.includes('environment') || label.includes('rear')) {
          selectedDeviceId = device.deviceId;
          break;
        }
      }

      if (!selectedDeviceId) {
        throw new Error('No camera found');
      }

      console.log('Selected camera device:', selectedDeviceId);

      // Start decoding
      await codeReader.current.decodeFromVideoDevice(
        selectedDeviceId,
        videoRef.current,
        (result, error) => {
          if (result) {
            // Barcode detected
            const code = result.getText();
            console.log('Barcode detected:', code);
            setLastCode(code);
            
            // Vibrate if supported
            if (navigator.vibrate) {
              navigator.vibrate(200);
            }

            // Stop scanning
            stopScanner();

            // Call the callback
            if (onDetected) {
              onDetected(code);
            }
          }
          
          if (error && !(error instanceof NotFoundException)) {
            // Ignore "NotFoundException" as it's just no barcode found yet
            console.log('Scanning...');
          }
        }
      );

      setScanning(true);

    } catch (err) {
      console.error('Scanner error:', err);
      
      if (err.name === 'NotAllowedError' || err.message.includes('permission')) {
        setPermission('denied');
        setError('Camera access denied. Please enable camera permissions.');
        toast.error('Camera access denied');
      } else if (err.name === 'NotFoundError' || err.message.includes('No camera')) {
        setError('No camera found on this device');
        toast.error('No camera found');
      } else if (err.name === 'NotReadableError' || err.message.includes('in use')) {
        setError('Camera is already in use by another application');
        toast.error('Camera in use');
      } else {
        setError('Failed to start camera: ' + err.message);
        toast.error('Camera error');
      }
    }
  };

  const stopScanner = () => {
    try {
      if (codeReader.current) {
        codeReader.current.reset();
        codeReader.current = null;
      }
      setScanning(false);
    } catch (err) {
      console.error('Error stopping scanner:', err);
    }
  };

  const restartScanner = () => {
    stopScanner();
    setTimeout(() => {
      startScanner();
    }, 500);
  };

  const handleManualInput = () => {
    stopScanner();
    if (onClose) {
      onClose('manual');
    }
  };

  // Add animation style
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes scan {
        0% { top: 30%; }
        50% { top: 70%; }
        100% { top: 30%; }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="scanner-container"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.9)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div style={{
        padding: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: 'white',
        backgroundColor: 'rgba(0,0,0,0.5)',
      }}>
        <h3 style={{ margin: 0 }}>Scan Barcode</h3>
        <button
          onClick={() => onClose && onClose()}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            fontSize: '24px',
            cursor: 'pointer',
          }}
        >
          <FaTimes />
        </button>
      </div>

      {/* Scanner View */}
      <div style={{
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#000',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <video
          ref={videoRef}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          autoPlay
          playsInline
        />
      </div>

      {/* Scanner Overlay */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '280px',
          height: '200px',
          border: '2px solid rgba(255,255,255,0.5)',
          borderRadius: '10px',
          boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)',
          pointerEvents: 'none',
        }}
      />

      {/* Scanning Line Animation */}
      <div
        style={{
          position: 'absolute',
          width: '280px',
          height: '2px',
          backgroundColor: 'rgba(255,255,255,0.8)',
          boxShadow: '0 0 10px #fff',
          pointerEvents: 'none',
          left: '50%',
          transform: 'translateX(-50%)',
          animation: 'scan 2s linear infinite',
        }}
      />

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            style={{
              position: 'absolute',
              bottom: '120px',
              left: '20px',
              right: '20px',
              backgroundColor: '#F44336',
              color: 'white',
              padding: '15px',
              borderRadius: '10px',
              textAlign: 'center',
              zIndex: 10,
            }}
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Last Detected Code */}
      <AnimatePresence>
        {lastCode && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: 'absolute',
              top: '100px',
              left: '20px',
              right: '20px',
              backgroundColor: '#4CAF50',
              color: 'white',
              padding: '10px',
              borderRadius: '10px',
              textAlign: 'center',
              zIndex: 10,
            }}
          >
            Detected: {lastCode}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div style={{
        padding: '20px',
        display: 'flex',
        justifyContent: 'center',
        gap: '20px',
        backgroundColor: 'rgba(0,0,0,0.8)',
      }}>
        {permission === 'denied' ? (
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <FaRedo />
            Retry Permission
          </button>
        ) : (
          <>
            {scanning ? (
              <button
                onClick={stopScanner}
                className="btn btn-outline"
                style={{
                  color: 'white',
                  borderColor: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <FaTimes />
                Stop
              </button>
            ) : (
              <button
                onClick={restartScanner}
                className="btn btn-outline"
                style={{
                  color: 'white',
                  borderColor: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <FaRedo />
                Restart
              </button>
            )}
            <button
              onClick={handleManualInput}
              className="btn btn-primary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <FaQrcode />
              Manual Entry
            </button>
          </>
        )}
      </div>

      {/* Instructions */}
      <div style={{
        padding: '15px',
        backgroundColor: 'rgba(0,0,0,0.6)',
        color: 'white',
        fontSize: '14px',
        textAlign: 'center',
      }}>
        <p>Position the barcode within the frame. Hold steady for best results.</p>
      </div>
    </motion.div>
  );
};

export default BarcodeScanner;