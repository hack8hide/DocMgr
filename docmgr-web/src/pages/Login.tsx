import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Form, Button, Alert, Card, Row, Col } from 'react-bootstrap';
import { API_URL } from '../config';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/login.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('user_id', data.user_id.toString());
        navigate('/dashboard');
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Network error');
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center bg-light" style={{ minHeight: '100vh', background: 'var(--background-body)' }} fluid>
      <Card className="hover-shadow" style={{ width: '100%', maxWidth: '400px', border: '1px solid var(--border-color)' }}>
        <Card.Body className="p-5">
          <div className="text-center mb-4">
            <div className="avatar-placeholder mx-auto mb-3" style={{width: '60px', height: '60px', fontSize: '1.5rem'}}>
                <i className="fas fa-fingerprint"></i>
            </div>
            <h2 className="fw-bold mb-1">Welcome Back</h2>
            <p className="text-muted">Enter your credentials to access your documents.</p>
          </div>
          
          {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
          
          <Form onSubmit={handleLogin}>
            <Form.Group id="email" className="mb-3">
              <Form.Label>Email Address</Form.Label>
              <Form.Control 
                type="email" 
                placeholder="name@company.com"
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                size="lg"
              />
            </Form.Group>
            <Form.Group id="password" className="mb-4">
              <Form.Label>Password</Form.Label>
              <Form.Control 
                type="password" 
                placeholder="••••••••"
                required 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                size="lg"
              />
            </Form.Group>
            <Button className="w-100 mb-3" size="lg" type="submit" variant="primary">Log In</Button>
          </Form>
          <div className="w-100 text-center mt-4">
            <span className="text-muted">New to DocMgr? </span>
            <span onClick={() => navigate('/register')} className="text-decoration-none fw-bold text-primary" style={{ cursor: 'pointer' }}>Create Account</span>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Login;
