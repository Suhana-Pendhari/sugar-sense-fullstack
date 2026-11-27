import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaLock, FaHeart, FaCalendarAlt, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { AGE_GROUP, AGE_GROUP_NOTICE, AGE_RESTRICTION_MESSAGE } from '../utils/constants';
import { validators } from '../utils/validators';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    diabetesType: '',
    age: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'age') {
      const ageError = value.trim() === '' ? '' : validators.age(value, { required: true });
      setErrors((prev) => ({
        ...prev,
        age: ageError,
      }));
    } else if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    const nameError = validators.name(formData.name.trim());
    if (nameError) nextErrors.name = nameError;

    const emailError = validators.email(formData.email.trim());
    if (emailError) nextErrors.email = emailError;

    if (!formData.password) {
      nextErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }

    const confirmError = validators.confirmPassword(formData.password, formData.confirmPassword);
    if (confirmError) nextErrors.confirmPassword = confirmError;

    const ageError = validators.age(formData.age, { required: true });
    if (ageError) nextErrors.age = ageError;

    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const primaryError =
        validationErrors.age ||
        validationErrors.name ||
        validationErrors.email ||
        validationErrors.password ||
        validationErrors.confirmPassword;
      toast.error(primaryError);
      return;
    }

    setLoading(true);

    try {
      const result = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        diabetesType: formData.diabetesType,
        age: parseInt(formData.age, 10),
      });

      if (result.success) {
        toast.success('Registration successful!');
        navigate('/dashboard');
      } else {
        toast.error(result.error || 'Registration failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{
      minHeight: 'calc(100vh - 200px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="card"
        style={{
          maxWidth: '500px',
          width: '100%',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h1 style={{ color: 'var(--primary-color)', marginBottom: '10px' }}>Join SugarSense</h1>
          <p style={{ color: 'var(--text-light)' }}>Create your account to start your journey</p>
          <div style={{
            marginTop: '14px',
            padding: '10px 14px',
            backgroundColor: '#E8F5E9',
            border: '1px solid #C8E6C9',
            borderRadius: 'var(--border-radius)',
            color: 'var(--primary-dark)',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}>
            <FaInfoCircle />
            <span>{AGE_GROUP_NOTICE}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
            }}>
              Full Name *
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid #ddd',
              borderRadius: 'var(--border-radius)',
              overflow: 'hidden',
            }}>
              <span style={{
                padding: '12px',
                backgroundColor: 'var(--background-light)',
                color: 'var(--text-light)',
              }}>
                <FaUser />
              </span>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                style={{
                  flex: 1,
                  padding: '12px',
                  border: 'none',
                  outline: 'none',
                }}
              />
            </div>
            {errors.name && (
              <p role="alert" style={{ marginTop: '6px', color: '#C62828', fontSize: '0.85rem' }}>
                {errors.name}
              </p>
            )}
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
            }}>
              Email Address *
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid #ddd',
              borderRadius: 'var(--border-radius)',
              overflow: 'hidden',
            }}>
              <span style={{
                padding: '12px',
                backgroundColor: 'var(--background-light)',
                color: 'var(--text-light)',
              }}>
                <FaEnvelope />
              </span>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                style={{
                  flex: 1,
                  padding: '12px',
                  border: 'none',
                  outline: 'none',
                }}
              />
            </div>
            {errors.email && (
              <p role="alert" style={{ marginTop: '6px', color: '#C62828', fontSize: '0.85rem' }}>
                {errors.email}
              </p>
            )}
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
            }}>
              Password *
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid #ddd',
              borderRadius: 'var(--border-radius)',
              overflow: 'hidden',
            }}>
              <span style={{
                padding: '12px',
                backgroundColor: 'var(--background-light)',
                color: 'var(--text-light)',
              }}>
                <FaLock />
              </span>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                required
                minLength="6"
                style={{
                  flex: 1,
                  padding: '12px',
                  border: 'none',
                  outline: 'none',
                }}
              />
            </div>
            {errors.password && (
              <p role="alert" style={{ marginTop: '6px', color: '#C62828', fontSize: '0.85rem' }}>
                {errors.password}
              </p>
            )}
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
            }}>
              Confirm Password *
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid #ddd',
              borderRadius: 'var(--border-radius)',
              overflow: 'hidden',
            }}>
              <span style={{
                padding: '12px',
                backgroundColor: 'var(--background-light)',
                color: 'var(--text-light)',
              }}>
                <FaLock />
              </span>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                required
                style={{
                  flex: 1,
                  padding: '12px',
                  border: 'none',
                  outline: 'none',
                }}
              />
            </div>
            {errors.confirmPassword && (
              <p role="alert" style={{ marginTop: '6px', color: '#C62828', fontSize: '0.85rem' }}>
                {errors.confirmPassword}
              </p>
            )}
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
            }}>
              Diabetes Type
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid #ddd',
              borderRadius: 'var(--border-radius)',
              overflow: 'hidden',
            }}>
              <span style={{
                padding: '12px',
                backgroundColor: 'var(--background-light)',
                color: 'var(--text-light)',
              }}>
                <FaHeart />
              </span>
              <select
                name="diabetesType"
                value={formData.diabetesType}
                onChange={handleChange}
                style={{
                  flex: 1,
                  padding: '12px',
                  border: 'none',
                  outline: 'none',
                  backgroundColor: 'white',
                }}
              >
                <option value="">Select type (optional)</option>
                <option value="type1">Type 1 Diabetes</option>
                <option value="type2">Type 2 Diabetes</option>
                <option value="gestational">Gestational Diabetes</option>
                <option value="pre-diabetic">Pre-diabetic</option>
                <option value="caregiver">Caregiver / Family Member</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: '30px' }}>
            <label htmlFor="register-age" style={{
              display: 'block',
              marginBottom: '8px',
              fontWeight: '500',
            }}>
              Age * (18 to 80 years)
            </label>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              border: `1px solid ${errors.age ? 'var(--danger-color)' : '#ddd'}`,
              borderRadius: 'var(--border-radius)',
              overflow: 'hidden',
            }}>
              <span style={{
                padding: '12px',
                backgroundColor: 'var(--background-light)',
                color: errors.age ? 'var(--danger-color)' : 'var(--text-light)',
              }}>
                <FaCalendarAlt />
              </span>
              <input
                id="register-age"
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder={`Enter your age (${AGE_GROUP.min}-${AGE_GROUP.max})`}
                min={AGE_GROUP.min}
                max={AGE_GROUP.max}
                step="1"
                required
                aria-invalid={Boolean(errors.age)}
                aria-describedby="age-helper age-error"
                style={{
                  flex: 1,
                  padding: '12px',
                  border: 'none',
                  outline: 'none',
                }}
              />
            </div>
            <p id="age-helper" style={{
              marginTop: '6px',
              fontSize: '0.82rem',
              color: 'var(--text-light)',
            }}>
              Eligible age group: {AGE_GROUP.min} to {AGE_GROUP.max} years only.
            </p>
            {errors.age && (
              <div
                id="age-error"
                role="alert"
                style={{
                  marginTop: '8px',
                  padding: '10px 12px',
                  backgroundColor: '#FFEBEE',
                  border: '1px solid #FFCDD2',
                  borderRadius: '8px',
                  color: '#C62828',
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                }}
              >
                <FaExclamationTriangle style={{ marginTop: '3px', flexShrink: 0 }} />
                <span>
                  {errors.age === AGE_RESTRICTION_MESSAGE
                    ? `${AGE_RESTRICTION_MESSAGE} ${AGE_GROUP_NOTICE}`
                    : errors.age}
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '16px',
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={{
          textAlign: 'center',
          marginTop: '30px',
          color: 'var(--text-light)',
        }}>
          Already have an account?{' '}
          <Link to="/login" style={{
            color: 'var(--primary-color)',
            textDecoration: 'none',
            fontWeight: '600',
          }}>
            Login here
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
