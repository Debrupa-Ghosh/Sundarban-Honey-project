import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Phone, MapPin, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import { useRegisterMutation } from '../features/auth/authSlice';
import './LoginPage.css'; // Reusing auth styles
import './RegisterPage.css';

const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'seller' ? 'seller' : 'buyer';
  
  const [role, setRole] = useState(initialRole);
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '',
    village: '', forestZone: '', experience: '', description: ''
  });
  
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Mock successful register
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-page honeycomb-bg">
      <div className="container auth-container">
        <motion.div 
          className="auth-card glass-card register-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="auth-header text-center">
            <h2>Create Account</h2>
            <p>Join the Sundarban Honey community</p>
          </div>

          <div className="role-toggle">
            <button 
              className={`role-btn ${role === 'buyer' ? 'active' : ''}`}
              onClick={() => setRole('buyer')}
              type="button"
            >
              Customer
            </button>
            <button 
              className={`role-btn ${role === 'seller' ? 'active' : ''}`}
              onClick={() => setRole('seller')}
              type="button"
            >
              Honey Collector
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <User className="input-icon" size={20} />
                <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" required />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail className="input-icon" size={20} />
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" required />
              </div>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <div className="input-with-icon">
                <Phone className="input-icon" size={20} />
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+91 9876543210" required />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock className="input-icon" size={20} />
                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Min 6 characters" required minLength="6" />
              </div>
            </div>

            {role === 'seller' && (
              <motion.div 
                className="seller-fields"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
              >
                <div className="form-group">
                  <label>Village Name</label>
                  <div className="input-with-icon">
                    <MapPin className="input-icon" size={20} />
                    <input type="text" name="village" value={formData.village} onChange={handleChange} placeholder="E.g. Gosaba" required={role === 'seller'} />
                  </div>
                </div>

                <div className="form-group">
                  <label>Forest Zone</label>
                  <div className="input-with-icon">
                    <TreePine className="input-icon" size={20} />
                    <input type="text" name="forestZone" value={formData.forestZone} onChange={handleChange} placeholder="E.g. Basirhat Range" required={role === 'seller'} />
                  </div>
                </div>

                <div className="form-group">
                  <label>Years of Experience</label>
                  <div className="input-with-icon">
                    <Briefcase className="input-icon" size={20} />
                    <input type="number" name="experience" value={formData.experience} onChange={handleChange} placeholder="E.g. 10" required={role === 'seller'} />
                  </div>
                </div>
              </motion.div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={isLoading} style={{ marginTop: '1.5rem' }}>
              {isLoading ? 'Creating Account...' : 'Register'}
            </button>
          </form>

          <div className="auth-footer text-center">
            <p>Already have an account? <Link to="/login">Login here</Link></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// Simple TreePine icon since it might not be imported correctly in my earlier snippet
const TreePine = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.8 1.7H17z"/>
    <path d="M12 22v-3"/>
  </svg>
);

export default RegisterPage;
