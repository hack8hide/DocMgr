import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AddDocument from './pages/AddDocument';
import ViewDocument from './pages/ViewDocument';
import './App.css';

function App() {
  const PrivateRoute = ({ children }: { children: JSX.Element }) => {
    const userId = localStorage.getItem('user_id');
    return userId ? children : <Navigate to="/login" />;
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route 
          path="/dashboard" 
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/profile" 
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/add-document" 
          element={
            <PrivateRoute>
              <AddDocument />
            </PrivateRoute>
          } 
        />
        <Route 
          path="/document/:id" 
          element={
            <PrivateRoute>
              <ViewDocument />
            </PrivateRoute>
          } 
        />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
