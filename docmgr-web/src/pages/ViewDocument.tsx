import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, Badge, Nav, InputGroup, Spinner, Alert } from 'react-bootstrap';
import Navigation from '../components/Navigation';
import { API_URL } from '../config';

interface DocData {
    id: number;
    name: string;
    description: string;
    keywords: string;
    created_at: string;
    file_path: string;
    user_id: string; // to check owner for "Created by"
}

const ViewDocument: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [doc, setDoc] = useState<DocData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [scale, setScale] = useState(1);

    useEffect(() => {
        if (id) fetchDocument(id);
    }, [id]);

    const fetchDocument = async (docId: string) => {
        const uid = localStorage.getItem('user_id');
        try {
            const res = await fetch(`${API_URL}/documents.php?id=${docId}&user_id=${uid}`);
            if (res.ok) {
                const data = await res.json();
                setDoc(data);
            } else {
                setError('Document not found or access denied.');
            }
        } catch (err) {
            setError('Failed to load document.');
        } finally {
            setLoading(false);
        }
    };

    const getFileUrl = (path: string) => {
        // Convert local file path to URL if needed, or if API returns relative path
        // Assuming file_path is something like "uploads/public/filename.ext" or "uploads/private/filename.ext"
        // And assuming we are serving static files or have a download script. 
        // Providing direct link might work for public, but private needs a proxy script.
        // For this demo, let's assume we link relative to API root.
        // Adjust logic based on your serve configuration.
        // e.g. path = "uploads/..."
        const fileName = path.split('/').pop();
        // Since we blocked direct access to private, we might need a "serve.php" or similar.
        // But let's assume public for now or that we are logged in.
        // Actually, I put .htaccess Deny from All in private. So <embed> won't work for private docs directly.
        // I'll create a serve.php helper for this in the next step.
        return `${API_URL}/serve.php?id=${id}&user_id=${localStorage.getItem('user_id')}`; 
    };

    if (loading) return <div className="text-center p-5"><Spinner animation="border" /></div>;
    if (error) return <div className="p-5"><Alert variant="danger">{error}</Alert><Button onClick={() => navigate(-1)}>Back</Button></div>;
    if (!doc) return null;

    return (
        <div style={{ backgroundColor: '#F3F4F6', minHeight: '100vh' }}>
            <Navigation />
            
            <Container fluid className="px-4">
                {/* Header Section */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="fw-bold mb-1">DOCUMENTS</h2>
                        <div className="text-muted small">
                            <span className="me-2" style={{cursor:'pointer'}} onClick={() => navigate('/dashboard')}>My Documents</span> 
                            <i className="fas fa-chevron-right mx-2" style={{fontSize:'0.7em'}}></i> 
                            <span className="fw-bold text-dark">{doc.name}</span>
                        </div>
                    </div>
                    <div>
                         <Button variant="outline-secondary" className="me-2" onClick={() => navigate('/dashboard')}>
                            <i className="fas fa-arrow-left me-2"></i> Back
                         </Button>
                         <Button variant="primary">
                            <i className="fas fa-cloud-download-alt me-2"></i> Download
                         </Button>
                    </div>
                </div>

                {/* Main Content Card */}
                <Card className="border-0 shadow-sm" style={{borderRadius: '12px', overflow:'hidden'}}>
                     {/* Toolbar / Tabs */}
                     <div className="d-flex align-items-center border-bottom px-4 py-2 bg-white justify-content-between">
                        <Nav variant="pills" defaultActiveKey="preview" className="nav-custom-tabs">
                             <Nav.Item>
                                 <Nav.Link eventKey="preview" className="rounded-pill px-4 py-1 small fw-bold" style={{backgroundColor:'#FEF3C7', color:'#D97706'}}>PREVIEW</Nav.Link>
                             </Nav.Item>
                             <Nav.Item>
                                 <Nav.Link eventKey="version" disabled className="px-4 py-1 small text-muted">NEW VERSION</Nav.Link>
                             </Nav.Item>
                             <Nav.Item>
                                 <Nav.Link eventKey="sign" disabled className="px-4 py-1 small text-muted">SIGN DOCUMENT</Nav.Link>
                             </Nav.Item>
                        </Nav>
                        <Button variant="outline-success" size="sm" className="rounded-pill px-3">
                            SIGN DOCUMENT
                        </Button>
                     </div>

                     <Row className="g-0">
                         {/* Left Pane - Preview */}
                         <Col md={8} className="border-end bg-light position-relative" style={{minHeight: '600px'}}>
                             {/* Preview Controls */}
                             <div className="d-flex align-items-center justify-content-center p-2 border-bottom bg-white">
                                 <Button variant="link" className="text-muted p-1"><i className="fas fa-search-minus"></i></Button>
                                 <Button variant="link" className="text-muted p-1"><i className="fas fa-search-plus"></i></Button>
                                 <div className="mx-3 text-muted small">1 of 3</div>
                                 <Button variant="link" className="text-muted p-1"><i className="fas fa-minus-circle"></i></Button>
                                 <span className="mx-2 small text-muted">Actual size</span>
                                 <Button variant="link" className="text-muted p-1"><i className="fas fa-plus-circle"></i></Button>
                             </div>

                             {/* Document Content */}
                             <div className="p-4 h-100 d-flex justify-content-center bg-secondary bg-opacity-10 align-items-start overflow-auto">
                                 {/* Using iframe/embed for preview */}
                                 <div className="bg-white shadow-sm" style={{width: '90%', height: '800px', transform: `scale(${scale})`}}>
                                     <iframe 
                                        src={getFileUrl(doc.file_path)} 
                                        width="100%" 
                                        height="100%" 
                                        title="Preview" 
                                        style={{border:'none'}}
                                     />
                                 </div>
                             </div>
                         </Col>

                         {/* Right Pane - Details */}
                         <Col md={4} className="bg-white">
                             <div className="p-4">
                                 <div className="d-flex justify-content-between align-items-center mb-4">
                                     <h6 className="fw-bold mb-0">DETAILED INFORMATION</h6>
                                     <div>
                                         <Button variant="link" className="text-muted text-decoration-none small p-0 me-3">CANCEL</Button>
                                         <Button variant="link" className="text-success text-decoration-none small p-0 fw-bold">SAVE</Button>
                                     </div>
                                 </div>

                                 <Form>
                                     <Form.Group className="mb-3">
                                         <Form.Label className="small text-muted fw-bold">Document name</Form.Label>
                                         <Form.Control type="text" defaultValue={doc.name} className="bg-light" />
                                     </Form.Group>
                                     <Form.Group className="mb-3">
                                         <Form.Label className="small text-muted fw-bold">Date created</Form.Label>
                                         <Form.Control type="text" defaultValue={new Date(doc.created_at).toLocaleDateString()} readOnly className="bg-light" />
                                     </Form.Group>
                                     <Form.Group className="mb-3">
                                         <Form.Label className="small text-muted fw-bold">Created by</Form.Label>
                                         <Form.Control type="text" defaultValue="Me" readOnly className="bg-light" />
                                     </Form.Group>
                                     <Form.Group className="mb-3">
                                         <Form.Label className="small text-muted fw-bold">Size</Form.Label>
                                         <Form.Control type="text" defaultValue="--" readOnly className="bg-light" />
                                     </Form.Group>
                                     <Form.Group className="mb-4">
                                         <Form.Label className="small text-muted fw-bold">Tags</Form.Label>
                                         <div className="form-control bg-light h-auto">
                                             {doc.keywords ? doc.keywords.split(',').map((tag, i) => (
                                                 <Badge key={i} bg="white" text="dark" className="border me-1 mb-1">{tag}</Badge>
                                             )) : <span className="text-muted small">No tags</span>}
                                             <i className="fas fa-edit float-end text-muted small mt-1"></i>
                                         </div>
                                     </Form.Group>
                                 </Form>

                                 <hr />
                                 <h6 className="fw-bold mb-3 mt-4">HISTORY</h6>
                                 <div className="bg-light rounded p-2">
                                     <div className="d-flex justify-content-between small px-2 py-2 border-bottom">
                                         <span className="text-muted fw-bold">DATE & TIME</span>
                                         <span className="text-muted fw-bold">USER</span>
                                         <span className="text-muted fw-bold">ACTION</span>
                                     </div>
                                     <div className="d-flex justify-content-between small px-2 py-3 align-items-center">
                                         <span className="text-dark">{new Date(doc.created_at).toLocaleString()}</span>
                                         <div className="d-flex align-items-center">
                                             <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center me-2" style={{width: 24, height: 24, fontSize: 10}}>ME</div>
                                             <span>Me</span>
                                         </div>
                                         <span className="text-dark">Uploaded doc.</span>
                                     </div>
                                 </div>
                             </div>
                         </Col>
                     </Row>
                </Card>
            </Container>
        </div>
    );
};

export default ViewDocument;
