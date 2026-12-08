import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password || (isRegister && !name)) {
      setError('Please fill in all required fields.');
      return;
    }
    login({ name: name || email.split('@')[0], email, role: 'customer' }, 'demo-token');
    navigate('/my-parcels');
  }

  return (
    <div className="page-container auth-container">
      <h2>{isRegister ? 'Create Customer Account' : 'Sign In to SwiftParcel'}</h2>
      {error && <p className="error-msg">{error}</p>}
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
        <button type="submit" className="btn-primary">
          {isRegister ? 'Register' : 'Login'}
        </button>
      </form>
      <p className="toggle-auth">
        {isRegister ? 'Already have an account?' : 'New to SwiftParcel?'}{' '}
        <button type="button" className="btn-link" onClick={() => setIsRegister((v) => !v)}>
          {isRegister ? 'Login' : 'Register'}
        </button>
      </p>
    </div>
  );
}
