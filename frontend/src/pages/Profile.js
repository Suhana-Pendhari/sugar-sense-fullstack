import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaHeart, FaCalendarAlt, FaEdit, FaSave, FaDownload, FaSignOutAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { AGE_GROUP, AGE_GROUP_NOTICE, AGE_RESTRICTION_MESSAGE } from '../utils/constants';
import { validators } from '../utils/validators';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    diabetesType: user?.diabetesType || '',
    age: user?.age || '',
    dailyCarbLimit: user?.dietaryPreferences?.dailyCarbLimit || 200,
    dailySugarLimit: user?.dietaryPreferences?.dailySugarLimit || 25,
  });
  const [ageError, setAgeError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'age') {
      setAgeError(value.trim() === '' ? '' : validators.age(value, { required: true }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nameValidationError = validators.name(formData.name.trim());
    if (nameValidationError) {
      toast.error(nameValidationError);
      return;
    }

    const ageValidationError = validators.age(formData.age, { required: true });
    if (ageValidationError) {
      setAgeError(ageValidationError);
      toast.error(ageValidationError);
      return;
    }

    setLoading(true);

    try {
      const response = await userService.updateProfile({
        name: formData.name.trim(),
        diabetesType: formData.diabetesType,
        age: parseInt(formData.age, 10),
      });

      if (response.success) {
        updateUser(response.data);
        toast.success('Profile updated successfully');
        setIsEditing(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = async () => {
    try {
      const response = await userService.exportData();
      const dataStr = JSON.stringify(response.data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sugarsense-export-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      toast.success('Data exported successfully');
    } catch (error) {
      toast.error('Error exporting data');
    }
  };

  return (
    <div className="profile-page container" style={{ padding: '40px 20px' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 style={{ marginBottom: '30px', color: 'var(--primary-color)' }}>
          Your Profile
        </h1>

        <div className="profile-grid">
          {/* Profile Sidebar */}
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              backgroundColor: 'var(--primary-light)',
              margin: '0 auto 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '48px',
              color: 'white',
              fontWeight: '600',
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <h2>{user?.name}</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '10px' }}>{user?.email}</p>
            <div style={{
              display: 'inline-block',
              padding: '4px 12px',
              backgroundColor: 'var(--background-light)',
              borderRadius: '20px',
              marginBottom: '20px',
            }}>
              {user?.diabetesType || 'Not specified'}
            </div>

            <button
              className="btn btn-outline"
              onClick={handleExportData}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                marginBottom: '12px',
              }}
            >
              <FaDownload />
              Export Data
            </button>

            <button
              type="button"
              className="btn"
              onClick={() => {
                logout();
                navigate('/');
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                backgroundColor: '#FFEBEE',
                color: '#C62828',
                border: '1px solid #FFCDD2',
              }}
            >
              <FaSignOutAlt />
              Logout
            </button>
          </div>

          {/* Profile Details */}
          <div className="card">
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '30px',
            }}>
              <h2>Profile Details</h2>
              {!isEditing ? (
                <button
                  className="btn btn-outline"
                  onClick={() => setIsEditing(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <FaEdit />
                  Edit
                </button>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSubmit} noValidate>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '500',
                  }}>
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="form-control"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #ddd',
                      borderRadius: 'var(--border-radius)',
                    }}
                  />
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '500',
                  }}>
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    disabled
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #ddd',
                      borderRadius: 'var(--border-radius)',
                      backgroundColor: '#f5f5f5',
                    }}
                  />
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '500',
                  }}>
                    Diabetes Type
                  </label>
                  <select
                    name="diabetesType"
                    value={formData.diabetesType}
                    onChange={handleChange}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #ddd',
                      borderRadius: 'var(--border-radius)',
                    }}
                  >
                    <option value="">Select type</option>
                    <option value="type1">Type 1 Diabetes</option>
                    <option value="type2">Type 2 Diabetes</option>
                    <option value="gestational">Gestational Diabetes</option>
                    <option value="pre-diabetic">Pre-diabetic</option>
                    <option value="caregiver">Caregiver / Family Member</option>
                  </select>
                </div>

                <div style={{ marginBottom: '30px' }}>
                  <label htmlFor="profile-age" style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '500',
                  }}>
                    Age * (18 to 80 years)
                  </label>
                  <input
                    id="profile-age"
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    min={AGE_GROUP.min}
                    max={AGE_GROUP.max}
                    step="1"
                    required
                    aria-invalid={Boolean(ageError)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: `1px solid ${ageError ? 'var(--danger-color)' : '#ddd'}`,
                      borderRadius: 'var(--border-radius)',
                    }}
                  />
                  {ageError && (
                    <p role="alert" style={{
                      marginTop: '8px',
                      color: '#C62828',
                      fontSize: '0.9rem',
                      fontWeight: '500',
                    }}>
                      {ageError === AGE_RESTRICTION_MESSAGE
                        ? `${AGE_RESTRICTION_MESSAGE} ${AGE_GROUP_NOTICE}`
                        : ageError}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{
                    width: '100%',
                    padding: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                  }}
                >
                  <FaSave />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            ) : (
              <div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '20px',
                }}>
                  <div>
                    <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>
                      <FaUser style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                      Full Name
                    </p>
                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user?.name}</p>
                  </div>

                  <div>
                    <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>
                      <FaEnvelope style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                      Email
                    </p>
                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user?.email}</p>
                  </div>

                  <div>
                    <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>
                      <FaHeart style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                      Diabetes Type
                    </p>
                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                      {user?.diabetesType || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>
                      <FaCalendarAlt style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                      Age
                    </p>
                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                      {user?.age || 'Not specified'}
                    </p>
                  </div>

                  <div>
                    <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>Daily Carb Limit</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                      {formData.dailyCarbLimit}g
                    </p>
                  </div>

                  <div>
                    <p style={{ color: 'var(--text-light)', marginBottom: '5px' }}>Daily Sugar Limit</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: '500' }}>
                      {formData.dailySugarLimit}g
                    </p>
                  </div>
                </div>

                <div style={{
                  marginTop: '30px',
                  padding: '20px',
                  backgroundColor: 'var(--background-light)',
                  borderRadius: 'var(--border-radius)',
                }}>
                  <h3 style={{ marginBottom: '10px' }}>Account Statistics</h3>
                  <p>Member since: {new Date(user?.createdAt).toLocaleDateString()}</p>
                  <p>Last login: {new Date(user?.lastLogin).toLocaleDateString()}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
