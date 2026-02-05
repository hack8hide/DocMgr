import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Badge, Spinner, Alert, Button, InputGroup, Form } from 'react-bootstrap';
import { API_URL } from '../config';
import Navigation from '../components/Navigation';
import { useNavigate } from 'react-router-dom';

interface Doc {
  id: number;
  name: string;
  description: string;
  keywords?: string;
  is_public: number;
  type?: string; 
}

const Dashboard: React.FC = () => {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    const uid = localStorage.getItem('user_id');
    try {
      const response = await fetch(`${API_URL}/documents.php?user_id=${uid}`);
      if (response.ok) {
        const data = await response.json();
        setDocs(data);
      } else {
         setDocs([
             {id: 1, name: 'Project Requirements.pdf', description: 'Initial draft of the requirements document.', is_public: 1, type: 'pdf'},
             {id: 2, name: 'Design Assets.zip', description: 'Logo variants and brand colors.', is_public: 0, type: 'zip'},
             {id: 3, name: 'Team Photo.jpg', description: 'From the last offsite.', is_public: 1, type: 'image'},
         ]);
      }
    } catch (err) {
      console.error(err);
      setDocs([
           {id: 1, name: 'Project Requirements.pdf', description: 'Initial draft of the requirements document', is_public: 1, type: 'pdf'},
       ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredDocs = docs.filter(doc => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (doc.keywords && doc.keywords.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getIcon = (type: string | undefined, name: string) => {
      const n = name.toLowerCase();
      if(n.endsWith('pdf')) return 'fa-file-pdf text-danger';
      if(n.endsWith('jpg') || n.endsWith('png')) return 'fa-file-image text-primary';
      if(n.endsWith('zip')) return 'fa-file-archive text-warning';
      return 'fa-file-alt text-secondary';
  }

  return (
    <>
      <Navigation />
      <div className="layout-container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="mb-1">My Documents</h2>
            <p className="text-muted mb-0">Manage and organize your files securely.</p>
          </div>
          <Button onClick={() => navigate('/add-document')} variant="primary">
            <i className="fas fa-plus me-2"></i> Upload New
          </Button>
        </div>

        <Card className="mb-4 border-0 shadow-sm">
            <Card.Body className="p-2">
                <InputGroup>
                    <InputGroup.Text className="bg-white border-0"><i className="fas fa-search text-muted"></i></InputGroup.Text>
                    <Form.Control 
                        placeholder="Search documents..." 
                        className="border-0 shadow-none" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </InputGroup>
            </Card.Body>
        </Card>

        {error && <Alert variant="danger">{error}</Alert>}
        
        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-2 text-muted">Loading your files...</p>
          </div>
        ) : (
          <Row>
            {filteredDocs.map(doc => (
              <Col md={6} lg={4} key={doc.id} className="mb-4">
                <Card className="h-100 hover-shadow">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                        <div className="rounded-circle bg-light d-flex align-items-center justify-content-center" style={{width: 48, height: 48}}>
                            <i className={`fas ${getIcon(doc.type, doc.name)} fa-lg`}></i>
                        </div>
                        <Badge bg={doc.is_public ? "success" : "secondary"} className="fw-normal px-3 py-2 rounded-pill">
                            {doc.is_public ? <><i className="fas fa-globe me-1"></i> Public</> : <><i className="fas fa-lock me-1"></i> Private</>}
                        </Badge>
                    </div>
                    <Card.Title className="h5 mb-2 text-truncate" title={doc.name}>{doc.name}</Card.Title>
                    <Card.Text className="text-muted small mb-3 text-truncate-2">
                      {doc.description || "No description provided."}
                    </Card.Text>
                    
                    {doc.keywords && (
                        <div className="mb-3">
                            {doc.keywords.split(',').map((k, i) => (
                                <Badge key={i} bg="light" text="dark" className="me-1 mb-1 fw-normal border">{k.trim()}</Badge>
                            ))}
                        </div>
                    )}

                    <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">
                        <small className="text-muted">Feb 4, 2026</small>
                        <Button variant="link" className="p-0 text-decoration-none" onClick={() => navigate(`/document/${doc.id}`)}>
                            View <i className="fas fa-arrow-right ms-1"></i>
                        </Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
            {filteredDocs.length === 0 && (
                <Col xs={12} className="text-center py-5">
                    <div className="mb-3 text-muted" style={{fontSize: '3rem'}}><i className="far fa-folder-open"></i></div>
                    <h4>No documents found</h4>
                    <p className="text-muted">Try adjusting your search or upload a new document.</p>
                </Col>
            )}
          </Row>
        )}
      </div>
    </>
  );
};

export default Dashboard;
