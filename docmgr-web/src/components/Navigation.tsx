import React from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';

const Navigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = localStorage.getItem('user_id');

  const handleLogout = () => {
    localStorage.removeItem('user_id');
    navigate('/login');
  };

  if (!userId) return null;

  return (
    <Navbar expand="lg" sticky="top" className="mb-4" variant="dark">
      <Container>
        <Navbar.Brand onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
          <i className="fas fa-folder-open me-2"></i>DocMgr
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link onClick={() => navigate('/dashboard')} active={location.pathname === '/dashboard'}>Dashboard</Nav.Link>
            <Nav.Link onClick={() => navigate('/profile')} active={location.pathname === '/profile'}>Profile</Nav.Link>
            <Nav.Link onClick={() => navigate('/add-document')} active={location.pathname === '/add-document'}>Add Document</Nav.Link>
          </Nav>
          <Button variant="outline-danger" size="sm" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt me-1"></i> Logout
          </Button>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;
