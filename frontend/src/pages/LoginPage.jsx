import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (isRegister) {
        await api.post('/auth/register', { name, email, password, phone });
        setInfo('Account created. Signing you in...');
      }
      const res = await api.post('/auth/login', { email, password });
      const { customer, token } = res.data;
      login(customer, token);
      navigate(customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container auth-container">
      <h2>{isRegister ? 'Create Customer Account' : 'Sign In to SwiftParcel'}</h2>
      {error && <p className="error-msg">{error}</p>}
      {info && <p className="success-msg">{info}</p>}
      <form onSubmit={handleSubmit} className="form-card">
        {isRegister && (
          <>
            <label>
              Full Name
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
            </label>
            <label>
              Phone
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>
          </>
        )}
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
        </button>
      </form>
      <p className="toggle-auth">
        {isRegister ? 'Already have an account?' : 'New to SwiftParcel?'}{' '}
        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setIsRegister((v) => !v);
            setError('');
          }}
        >
          {isRegister ? 'Login' : 'Register'}
        </button>
      </p>
    </div>
  );
}
