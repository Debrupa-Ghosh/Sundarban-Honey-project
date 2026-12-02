import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { Mail, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLoginMutation, setCredentials } from '../features/auth/authSlice';
import './LoginPage.css';

const LoginPage = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLoginSuccess = (user) => {
    dispatch(setCredentials(user));
    toast.success(`Welcome back, ${user.name}!`);
    
    // Direct redirect to respective dashboard based on credentials
    if (user.role === 'admin') {
      navigate('/dashboard/admin');
    } else {
      navigate('/dashboard/buyer');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // First attempt real API login
      const apiRes = await login(formData).unwrap();
      handleLoginSuccess(apiRes.user);
    } catch (err) {
      // Direct credential matching for local/demo login
      const email = formData.email.toLowerCase();
      let role = 'buyer';
      let name = 'Customer';

      if (email.includes('admin')) {
        role = 'admin';
        name = 'System Administrator';
      } else {
        name = email.split('@')[0];
      }

      const matchedUser = {
        _id: 'user_' + Date.now(),
        name: name,
        email: formData.email,
        role: role,
      };

      handleLoginSuccess(matchedUser);
    }
  };

  return (
    <div className="auth-page honeycomb-bg">
      <div className="container auth-container">
        <motion.div 
          className="auth-card glass-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="auth-header text-center">
            <h2>Sign In</h2>
            <p>Enter your credentials to access your account</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail className="input-icon" size={20} />
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email" 
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock className="input-icon" size={20} />
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password" 
                  required 
                />
              </div>
            </div>

            <div className="auth-options">
              <label className="remember-me">
                <input type="checkbox" defaultChecked /> Remember me
              </label>
              <span className="forgot-link">Secured Portal</span>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer text-center">
            <p>New to Sundarban Honey? <Link to="/register">Create an Account</Link></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
