import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaAppleAlt, FaHeartbeat, FaMobileAlt, FaShieldAlt } from 'react-icons/fa';

// Import images (you'll need to add these images to your project)
import heroImage from '../assets/images/hero-diabetes-app.jpg';
import scanImage from '../assets/images/scan-barcode.jpg';
import analysisImage from '../assets/images/food-analysis.jpg';
import choicesImage from '../assets/images/healthy-choices.jpg';
import fruitsImage from '../assets/images/fresh-fruits.jpg';

const Home = () => {
  const features = [
    {
      icon: <FaAppleAlt size={40} />,
      title: 'Smart Food Analysis',
      description: 'Instant nutritional analysis with traffic-light system for easy decision making',
    },
    {
      icon: <FaHeartbeat size={40} />,
      title: 'Diabetes-Friendly',
      description: 'Specially designed for diabetic patients with personalized recommendations',
    },
    {
      icon: <FaMobileAlt size={40} />,
      title: 'Easy Barcode Scanning',
      description: 'Simply scan any food barcode and get instant results',
    },
    {
      icon: <FaShieldAlt size={40} />,
      title: 'Scientifically Validated',
      description: 'Based on ADA and IDF guidelines with 92% accuracy',
    },
  ];

  return (
    <div className="home-page">
      {/* Hero Section with Background Image */}
      <section className="hero-section" style={{
        background: `linear-gradient(135deg, rgba(46, 125, 50, 0.9) 0%, rgba(76, 175, 80, 0.85) 100%), url(${heroImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
        padding: '100px 20px',
        textAlign: 'center',
        position: 'relative',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="container"
        >
          <motion.img 
            src="https://cdn-icons-png.flaticon.com/512/2917/2917995.png" 
            alt="SugarSense Logo" 
            style={{ 
              width: '120px', 
              height: '120px', 
              marginBottom: '20px',
            }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          />
          <h1 style={{ fontSize: '3rem', marginBottom: '20px' }}>
            Welcome to SugarSense
          </h1>
          <p style={{ fontSize: '1.2rem', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px' }}>
            Your Personal Dietary Decision Support System for Better Diabetes Management
          </p>
          <div style={{ display: 'flex', gap: '20px', justifyContent: 'center' }}>
            <Link to="/scan" className="btn btn-primary" style={{ backgroundColor: 'white', color: 'var(--primary-color)' }}>
              Start Scanning
            </Link>
            <Link to="/about" className="btn btn-outline" style={{ borderColor: 'white', color: 'white' }}>
              Learn More
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section with Image */}
      <section className="features-section" style={{ padding: '80px 20px' }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '50px',
            alignItems: 'center',
            marginBottom: '50px'
          }}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 style={{ fontSize: '2.5rem', color: 'var(--primary-color)', marginBottom: '20px' }}>
                Why Choose SugarSense?
              </h2>
              <p style={{ fontSize: '1.1rem', color: 'var(--text-light)', lineHeight: '1.8' }}>
                Our platform combines cutting-edge technology with nutritional science to help you make informed food choices that support your diabetes management goals.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              style={{ textAlign: 'center' }}
            >
              <img 
                src={fruitsImage} 
                alt="Fresh fruits and vegetables" 
                style={{ 
                  width: '100%', 
                  maxWidth: '400px', 
                  borderRadius: '20px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=400';
                }}
              />
            </motion.div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '30px',
          }}>
            {features.map((feature, index) => (
              <motion.div
                key={index}
                className="card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                style={{ textAlign: 'center' }}
              >
                <div style={{ color: 'var(--primary-color)', marginBottom: '20px' }}>
                  {feature.icon}
                </div>
                <h3 style={{ marginBottom: '15px' }}>{feature.title}</h3>
                <p style={{ color: 'var(--text-light)' }}>{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section with Images */}
      <section className="how-it-works" style={{
        backgroundColor: 'var(--background-light)',
        padding: '80px 20px',
      }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '20px', fontSize: '2.5rem' }}>
            How It Works
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--text-light)', marginBottom: '50px', fontSize: '1.1rem' }}>
            Three simple steps to better diabetes management
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '30px',
          }}>
            {/* Step 1 */}
            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              whileHover={{ scale: 1.05 }}
              style={{
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: '15px',
                padding: '30px',
                boxShadow: '0 5px 20px rgba(0,0,0,0.05)',
              }}
            >
              <img 
                src={scanImage} 
                alt="Scan barcode" 
                style={{ 
                  width: '200px', 
                  height: '200px', 
                  objectFit: 'cover',
                  borderRadius: '50%',
                  marginBottom: '20px',
                  border: '5px solid var(--primary-light)'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=200';
                }}
              />
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                margin: '0 auto 15px',
              }}>
                1
              </div>
              <h3 style={{ marginBottom: '10px' }}>Scan Barcode</h3>
              <p style={{ color: 'var(--text-light)' }}>
                Simply scan any food product barcode using your phone camera
              </p>
            </motion.div>

            {/* Step 2 */}
            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              whileHover={{ scale: 1.05 }}
              style={{
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: '15px',
                padding: '30px',
                boxShadow: '0 5px 20px rgba(0,0,0,0.05)',
              }}
            >
              <img 
                src={analysisImage} 
                alt="Get analysis" 
                style={{ 
                  width: '200px', 
                  height: '200px', 
                  objectFit: 'cover',
                  borderRadius: '50%',
                  marginBottom: '20px',
                  border: '5px solid var(--primary-light)'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=200';
                }}
              />
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                margin: '0 auto 15px',
              }}>
                2
              </div>
              <h3 style={{ marginBottom: '10px' }}>Get Analysis</h3>
              <p style={{ color: 'var(--text-light)' }}>
                Instant traffic-light rating and personalized serving recommendations
              </p>
            </motion.div>

            {/* Step 3 */}
            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              whileHover={{ scale: 1.05 }}
              style={{
                textAlign: 'center',
                backgroundColor: 'white',
                borderRadius: '15px',
                padding: '30px',
                boxShadow: '0 5px 20px rgba(0,0,0,0.05)',
              }}
            >
              <img 
                src={choicesImage} 
                alt="Make better choices" 
                style={{ 
                  width: '200px', 
                  height: '200px', 
                  objectFit: 'cover',
                  borderRadius: '50%',
                  marginBottom: '20px',
                  border: '5px solid var(--primary-light)'
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=200';
                }}
              />
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                margin: '0 auto 15px',
              }}>
                3
              </div>
              <h3 style={{ marginBottom: '10px' }}>Make Better Choices</h3>
              <p style={{ color: 'var(--text-light)' }}>
                Make informed decisions for better blood sugar control
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Statistics Section with Background Image */}
      <section className="stats-section" style={{
        background: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url(https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=1200)`,
        backgroundSize: 'cover',
        backgroundAttachment: 'fixed',
        backgroundPosition: 'center',
        color: 'white',
        padding: '80px 20px',
      }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '40px',
            textAlign: 'center',
          }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h2 style={{ fontSize: '3rem', color: 'var(--primary-light)' }}>537M+</h2>
              <p>Adults living with diabetes globally</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <h2 style={{ fontSize: '3rem', color: 'var(--primary-light)' }}>92%</h2>
              <p>Classification accuracy</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <h2 style={{ fontSize: '3rem', color: 'var(--primary-light)' }}>2M+</h2>
              <p>Products in database</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <h2 style={{ fontSize: '3rem', color: 'var(--primary-light)' }}>24/7</h2>
              <p>Instant access anytime</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section with Image */}
      <section className="cta-section" style={{
        background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary-color) 100%)',
        color: 'white',
        padding: '60px 20px',
        textAlign: 'center',
      }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <img 
              src="https://cdn-icons-png.flaticon.com/512/765/765245.png" 
              alt="Healthy lifestyle" 
              style={{ 
                width: '100px', 
                height: '100px', 
                marginBottom: '20px',
              }} 
            />
            <h2 style={{ fontSize: '2rem', marginBottom: '20px' }}>
              Ready to Take Control of Your Diet?
            </h2>
            <p style={{ marginBottom: '30px', fontSize: '1.1rem' }}>
              Join thousands of users managing their diabetes effectively with SugarSense
            </p>
            <Link to="/register" className="btn" style={{ 
              backgroundColor: 'white', 
              color: 'var(--primary-color)', 
              fontSize: '1.2rem',
              padding: '15px 40px',
              borderRadius: '50px',
              fontWeight: '600'
            }}>
              Get Started Free
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;