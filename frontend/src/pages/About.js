import React from 'react';
import { motion } from 'framer-motion';
import { FaUsers, FaGraduationCap, FaFlask, FaHeartbeat, FaMobile, FaShieldAlt } from 'react-icons/fa';

const About = () => {
  const team = [
    { name: 'Pendhari Suhana Mirasab', urn: '23031031', department: 'CSE' },
    { name: 'Sutar Gayatri Suresh', urn: '1024032113', department: 'CSE' },
    { name: 'Kamble Sanchita Rahul', urn: '23031036', department: 'CSE' },
    { name: 'Jalihale Ashwini Prakash', urn: '23031006', department: 'CSE' },
    { name: 'Gajbhiye Kshitija Rajkumar', urn: '23071047', department: 'Aero' },
  ];

  const features = [
    {
      icon: <FaFlask size={30} />,
      title: 'Food Technology',
      description: 'Scientifically validated classification algorithms based on glycemic index, sugar content, and fiber analysis.',
    },
    {
      icon: <FaMobile size={30} />,
      title: 'Smart Scanning',
      description: 'Instant barcode scanning with real-time nutritional analysis and traffic-light guidance.',
    },
    {
      icon: <FaHeartbeat size={30} />,
      title: 'Diabetes-Focused',
      description: 'Specifically designed for diabetic patients with personalized serving recommendations.',
    },
    {
      icon: <FaShieldAlt size={30} />,
      title: 'Evidence-Based',
      description: 'Following ADA and IDF guidelines with 92% accuracy in food classification.',
    },
  ];

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--primary-light) 100%)',
        color: 'white',
        padding: '80px 20px',
        textAlign: 'center',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="container"
        >
          <h1 className="hero-title" style={{ marginBottom: '20px' }}>About SugarSense</h1>
          <p style={{ fontSize: '1.2rem', maxWidth: '800px', margin: '0 auto' }}>
            A Web-Based Dietary Decision Support System for Diabetic Adults (Ages 18–80)
          </p>
        </motion.div>
      </section>

      {/* Mission Section */}
      <section className="container" style={{ padding: '60px 20px' }}>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="card"
          style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}
        >
          <h2 style={{ color: 'var(--primary-color)', marginBottom: '20px' }}>Our Mission</h2>
          <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--text-dark)' }}>
            Diabetes management requires precise dietary control, yet interpreting complex nutritional labels 
            poses significant challenges for patients. Designed exclusively for adults aged 18 to 80 years, SugarSense addresses this gap by providing instant, 
            diabetes-specific guidance through an intuitive traffic-light system, empowering individuals to 
            make confident food choices that support long-term glycemic control.
          </p>
        </motion.div>
      </section>

      {/* Features */}
      <section style={{ backgroundColor: 'var(--background-light)', padding: '60px 20px' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '40px', color: 'var(--primary-color)' }}>
            Key Features
          </h2>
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

      {/* How It Works */}
      <section className="container" style={{ padding: '60px 20px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '40px', color: 'var(--primary-color)' }}>
          How It Works
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '30px',
        }}>
          {[1, 2, 3, 4].map((step) => (
            <motion.div
              key={step}
              className="card"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ delay: step * 0.1 }}
              style={{ textAlign: 'center' }}
            >
              <div style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: 'var(--primary-color)',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                margin: '0 auto 20px',
              }}>
                {step}
              </div>
              <h3 style={{ marginBottom: '10px' }}>
                {step === 1 && 'Scan Barcode'}
                {step === 2 && 'Analyze Nutrition'}
                {step === 3 && 'Get Traffic Light'}
                {step === 4 && 'Make Informed Choice'}
              </h3>
              <p style={{ color: 'var(--text-light)' }}>
                {step === 1 && 'Use your phone camera to scan any food product barcode'}
                {step === 2 && 'Instant analysis of sugars, carbs, fiber, and glycemic impact'}
                {step === 3 && 'Clear visual guidance with personalized serving recommendations'}
                {step === 4 && 'Make better dietary decisions for optimal blood sugar control'}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Team Section */}
      <section style={{ backgroundColor: 'var(--background-light)', padding: '60px 20px' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '40px', color: 'var(--primary-color)' }}>
            <FaUsers style={{ marginRight: '10px' }} />
            Project Team
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '30px',
          }}>
            {team.map((member, index) => (
              <motion.div
                key={index}
                className="card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                style={{ textAlign: 'center' }}
              >
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--primary-light)',
                  margin: '0 auto 15px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '36px',
                  color: 'white',
                  fontWeight: '600',
                }}>
                  {member.name.charAt(0)}
                </div>
                <h3 style={{ fontSize: '16px', marginBottom: '5px' }}>{member.name}</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-light)' }}>URN: {member.urn}</p>
                <p style={{
                  display: 'inline-block',
                  padding: '4px 12px',
                  backgroundColor: 'var(--background-light)',
                  borderRadius: '20px',
                  fontSize: '12px',
                  marginTop: '5px',
                }}>
                  {member.department}
                </p>
              </motion.div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '30px' }}>
            <p style={{ color: 'var(--text-light)' }}>
              Under the guidance of <strong>Ms. Nikita B. Chougule</strong>
            </p>
            <p style={{ color: 'var(--text-light)', marginTop: '10px' }}>
              Academic Year: 2025-2026
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="container" style={{ padding: '60px 20px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '30px',
          textAlign: 'center',
        }}>
          <div>
            <h2 style={{ fontSize: '3rem', color: 'var(--primary-color)' }}>92%</h2>
            <p>Classification Accuracy</p>
          </div>
          <div>
            <h2 style={{ fontSize: '3rem', color: 'var(--primary-color)' }}>2M+</h2>
            <p>Products in Database</p>
          </div>
          <div>
            <h2 style={{ fontSize: '3rem', color: 'var(--primary-color)' }}>250</h2>
            <p>Validation Products</p>
          </div>
          <div>
            <h2 style={{ fontSize: '3rem', color: 'var(--primary-color)' }}>5</h2>
            <p>Team Members</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary-color) 100%)',
        color: 'white',
        padding: '60px 20px',
        textAlign: 'center',
      }}>
        <div className="container">
          <h2 style={{ fontSize: '2rem', marginBottom: '20px' }}>
            Ready to Take Control of Your Diet?
          </h2>
          <p style={{ marginBottom: '30px', fontSize: '1.1rem' }}>
            Join thousands of users managing their diabetes effectively with SugarSense
          </p>
          <a href="/register" className="btn" style={{ backgroundColor: 'white', color: 'var(--primary-color)', fontSize: '1.2rem' }}>
            Get Started Free
          </a>
        </div>
      </section>
    </div>
  );
};

export default About;
