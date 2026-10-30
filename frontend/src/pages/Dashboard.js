import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaCamera, FaHistory, FaChartLine, FaLeaf, FaExclamationTriangle } from 'react-icons/fa';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { scanService } from '../services/scanService';
import { toast } from 'react-toastify';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalScans: 0,
    greenCount: 0,
    yellowCount: 0,
    redCount: 0,
    recentScans: [],
    weeklyData: [],
    categoryData: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const historyResponse = await scanService.getScanHistory(1, 50);
      const scans = historyResponse.data || [];

      // Calculate statistics
      const greenCount = scans.filter(s => s.classification === 'green').length;
      const yellowCount = scans.filter(s => s.classification === 'yellow').length;
      const redCount = scans.filter(s => s.classification === 'red').length;

      // Get recent scans
      const recentScans = scans.slice(0, 5);

      // Prepare weekly data
      const last7Days = [...Array(7)].map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return date.toISOString().split('T')[0];
      }).reverse();

      const weeklyData = last7Days.map(date => {
        const dayScans = scans.filter(s => 
          new Date(s.scannedAt).toISOString().split('T')[0] === date
        );
        return {
          date,
          count: dayScans.length,
          green: dayScans.filter(s => s.classification === 'green').length,
          yellow: dayScans.filter(s => s.classification === 'yellow').length,
          red: dayScans.filter(s => s.classification === 'red').length,
        };
      });

      // Category distribution
      const categoryData = scans.reduce((acc, scan) => {
        const category = scan.category || 'Other';
        if (!acc[category]) acc[category] = 0;
        acc[category]++;
        return acc;
      }, {});

      setStats({
        totalScans: scans.length,
        greenCount,
        yellowCount,
        redCount,
        recentScans,
        weeklyData,
        categoryData,
      });
    } catch (error) {
      toast.error('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const lineChartData = {
    labels: stats.weeklyData.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    }),
    datasets: [
      {
        label: 'Green',
        data: stats.weeklyData.map(d => d.green),
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Yellow',
        data: stats.weeklyData.map(d => d.yellow),
        borderColor: '#FFC107',
        backgroundColor: 'rgba(255, 193, 7, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Red',
        data: stats.weeklyData.map(d => d.red),
        borderColor: '#F44336',
        backgroundColor: 'rgba(244, 67, 54, 0.1)',
        tension: 0.4,
      },
    ],
  };

  const doughnutData = {
    labels: ['Green', 'Yellow', 'Red'],
    datasets: [
      {
        data: [stats.greenCount, stats.yellowCount, stats.redCount],
        backgroundColor: ['#4CAF50', '#FFC107', '#F44336'],
        borderWidth: 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '400px',
      }}>
        <div className="loader">Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard container" style={{ padding: '40px 20px' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 style={{ marginBottom: '30px', color: 'var(--primary-color)' }}>
          Your Dashboard
        </h1>

        {/* Quick Actions */}
        <div style={{ marginBottom: '30px' }}>
          <Link to="/scan" className="btn btn-primary" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            padding: '15px 30px',
          }}>
            <FaCamera />
            Scan New Product
          </Link>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '40px',
        }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <FaHistory size={30} color="var(--primary-color)" />
            <h3 style={{ margin: '10px 0', fontSize: '2rem' }}>{stats.totalScans}</h3>
            <p style={{ color: 'var(--text-light)' }}>Total Scans</p>
          </div>
          
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#4CAF50', margin: '0 auto' }} />
            <h3 style={{ margin: '10px 0', fontSize: '2rem' }}>{stats.greenCount}</h3>
            <p style={{ color: 'var(--text-light)' }}>Safe Foods</p>
          </div>
          
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#FFC107', margin: '0 auto' }} />
            <h3 style={{ margin: '10px 0', fontSize: '2rem' }}>{stats.yellowCount}</h3>
            <p style={{ color: 'var(--text-light)' }}>Moderate Foods</p>
          </div>
          
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#F44336', margin: '0 auto' }} />
            <h3 style={{ margin: '10px 0', fontSize: '2rem' }}>{stats.redCount}</h3>
            <p style={{ color: 'var(--text-light)' }}>Avoid Foods</p>
          </div>
        </div>

        {/* Charts */}
        <div className="chart-grid" style={{ marginBottom: '40px' }}>
          <div className="card">
            <h3 style={{ marginBottom: '20px' }}>Weekly Scan Trends</h3>
            <div style={{ height: '300px' }}>
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '20px' }}>Food Choices Distribution</h3>
            <div style={{ height: '300px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {stats.totalScans === 0 ? (
                <p style={{ color: 'var(--text-light)' }}>No scan data yet. Charts will appear after you scan foods.</p>
              ) : (
                <div style={{ width: '300px' }}>
                  <Doughnut data={doughnutData} options={chartOptions} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Scans */}
        <div className="card">
          <h3 style={{ marginBottom: '20px' }}>Recent Scans</h3>
          {stats.recentScans.length > 0 ? (
            <div className="table-wrap">
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #eee' }}>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Product</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Date</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'left' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentScans.map((scan, index) => (
                    <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {scan.imageUrl && (
                            <img src={scan.imageUrl} alt={scan.productName} style={{ width: '40px', height: '40px', objectFit: 'cover' }} />
                          )}
                          <span>{scan.productName}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {new Date(scan.scannedAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '4px 12px',
                          borderRadius: '20px',
                          backgroundColor: 
                            scan.classification === 'green' ? '#4CAF50' :
                            scan.classification === 'yellow' ? '#FFC107' : '#F44336',
                          color: 'white',
                          fontSize: '12px',
                          fontWeight: '600',
                        }}>
                          {scan.classification ? scan.classification.toUpperCase() : 'UNKNOWN'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <Link to={`/results/${scan.barcode}`} style={{
                          color: 'var(--primary-color)',
                          textDecoration: 'none',
                        }}>
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: 'var(--text-light)',
            }}>
              <FaLeaf size={50} style={{ marginBottom: '20px', opacity: 0.5 }} />
              <p>No scans yet. Start scanning foods to see your history!</p>
              <Link to="/scan" className="btn btn-primary" style={{ marginTop: '20px' }}>
                Scan Now
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
