import React, { useState, useRef, useEffect } from 'react';
import { Container, Form, Button, Alert, Card, Row, Col, Nav, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../config';
import Navigation from '../components/Navigation';

const AddDocument: React.FC = () => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [keywords, setKeywords] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const [mode, setMode] = useState<'upload' | 'scan'>('upload');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleModeChange = (newMode: 'upload' | 'scan') => {
    setMode(newMode);
    setMessage('');
    // specific cleanup when switching
    if (newMode === 'upload') {
        stopCamera();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setCapturedImage(null);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(mediaStream);
      setIsCameraActive(true);
      setCapturedImage(null);
      setFile(null);
      // Wait for ref to be available
      setTimeout(() => {
        if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setMessage("Could not access camera. Ensure you gave permission.");
    }
  };

  const stopCamera = () => {
      if (stream) {
          stream.getTracks().forEach(track => track.stop());
          setStream(null);
      }
      setIsCameraActive(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        // Set canvas dimensions to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        if (context) {
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg');
            setCapturedImage(dataUrl); 
            
            // Convert dataURL to File object for upload
            fetch(dataUrl)
                .then(res => res.blob())
                .then(blob => {
                    const file = new File([blob], `scanned_doc_${Date.now()}.jpg`, { type: 'image/jpeg' });
                    setFile(file);
                });
            
            stopCamera();
        }
    }
  };

  const retake = () => {
      setCapturedImage(null);
      startCamera();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('user_id', localStorage.getItem('user_id') || '');
    formData.append('file', file);
    formData.append('name', name);
    formData.append('description', desc);
    formData.append('keywords', keywords);
    formData.append('is_public', String(isPublic));

    try {
      const response = await fetch(`${API_URL}/upload.php`, {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      if (data.status === 'success') {
        navigate('/dashboard');
      } else {
        setMessage(data.message || 'Upload failed');
      }
    } catch (err) {
      console.error(err);
      setMessage('Network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navigation />
      <Container className="layout-container">
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <div className="text-center mb-4">
               <h2 className="fw-bold">Add New Document</h2>
               <p className="text-muted">Upload a file or scan a physical document using your camera.</p>
            </div>

            <Card className="hover-shadow border-0">
              <Card.Body className="p-4">
                {message && <Alert variant="danger">{message}</Alert>}

                <Nav 
                    variant="pills" 
                    className="justify-content-center mb-4 bg-light p-1 rounded-pill"
                    style={{ width: 'fit-content', margin: '0 auto' }}
                    activeKey={mode}
                >
                  <Nav.Item>
                    <Nav.Link 
                        eventKey="upload" 
                        onClick={() => handleModeChange('upload')}
                        active={mode === 'upload'}
                    >
                      <i className="fas fa-upload me-2"></i>Upload File
                    </Nav.Link>
                  </Nav.Item>
                  <Nav.Item>
                    <Nav.Link 
                        eventKey="scan" 
                        onClick={() => handleModeChange('scan')}
                        active={mode === 'scan'}
                    >
                      <i className="fas fa-camera me-2"></i>Scan Document
                    </Nav.Link>
                  </Nav.Item>
                </Nav>

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3">
                    <Form.Label>Document Name</Form.Label>
                    <Form.Control 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)} 
                      required
                      placeholder="e.g., Annual Report 2026"
                      className="form-control-lg"
                    />
                  </Form.Group>
                  <Form.Group className="mb-4">
                    <Form.Label>Description</Form.Label>
                    <Form.Control 
                      as="textarea" 
                      rows={3}
                      value={desc} 
                      onChange={(e) => setDesc(e.target.value)}
                      placeholder="Optional description..."
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label>Keywords</Form.Label>
                    <Form.Control 
                      type="text" 
                      value={keywords} 
                      onChange={(e) => setKeywords(e.target.value)}
                      placeholder="e.g. finance, tax, 2024"
                    />
                    <Form.Text className="text-muted">
                        Comma separated tags for filtering later.
                    </Form.Text>
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label>Visibility</Form.Label>
                    <div className="d-flex align-items-center">
                        <span className={`me-2 ${!isPublic ? 'fw-bold text-dark' : 'text-muted'}`}>Private</span>
                        <Form.Check 
                            type="switch"
                            id="visibility-switch"
                            checked={isPublic}
                            onChange={(e) => setIsPublic(e.target.checked)}
                            className="fs-4 m-0"
                            style={{ minHeight: 'auto' }}
                        />
                         <span className={`ms-2 ${isPublic ? 'fw-bold text-success' : 'text-muted'}`}>Public</span>
                    </div>
                     <Form.Text className="text-muted d-block mt-1">
                        {isPublic 
                            ? "Document URL will be accessible externally."
                            : "Document URL will be restricted (cannot be accessed directly)."
                        }
                     </Form.Text>
                  </Form.Group>

                  <div className="mb-4">
                    <Form.Label className="fw-bold mb-2">
                        {mode === 'upload' ? 'Select File' : 'Capture Document'}
                    </Form.Label>
                    
                    {mode === 'upload' ? (
                      <div className="p-5 border-2 border-dashed rounded text-center" style={{ borderColor: 'var(--border-color)', backgroundColor: '#F8FAFC', borderStyle: 'dashed' }}>
                          <i className="fas fa-cloud-upload-alt fa-3x text-muted mb-3"></i>
                          <Form.Control 
                            type="file" 
                            onChange={handleFileChange} 
                            required={!file}
                            className="mt-2"
                          />
                          <small className="text-muted d-block mt-2">PDf, JPG, PNG up to 10MB</small>
                      </div>
                    ) : (
                      <div className="border rounded p-3 text-center" style={{ backgroundColor: '#F8FAFC', borderColor: 'var(--border-color)' }}>
                        {!isCameraActive && !capturedImage && (
                          <div className="py-5">
                            <Button variant="outline-primary" onClick={startCamera} className="rounded-pill px-4">
                              <i className="fas fa-camera me-2"></i> Start Camera
                            </Button>
                          </div>
                        )}

                        {isCameraActive && (
                          <div className="position-relative">
                             <video 
                                ref={videoRef} 
                                autoPlay 
                                playsInline 
                                style={{ width: '100%', maxHeight: '400px', borderRadius: '12px', objectFit: 'cover' }}
                             />
                             <Button 
                                variant="danger" 
                                className="rounded-circle position-absolute bottom-0 start-50 translate-middle-x mb-3 shadow-lg"
                                style={{ width: '64px', height: '64px', border: '4px solid white' }}
                                onClick={captureImage}
                             >
                                <div style={{width: '20px', height: '20px', background:'white', borderRadius:'4px', margin:'0 auto'}}></div>
                             </Button>
                          </div>
                        )}

                        {capturedImage && (
                          <div>
                            <img src={capturedImage} alt="Scanned" className="img-fluid rounded mb-3 shadow-sm" style={{ maxHeight: '400px' }} />
                            <div>
                              <Button variant="outline-secondary" size="sm" onClick={retake} className="me-2">
                                <i className="fas fa-redo me-1"></i> Retake
                              </Button>
                              <span className="text-success fw-bold"><i className="fas fa-check-circle me-1"></i> Ready</span>
                            </div>
                          </div>
                        )}
                        <canvas ref={canvasRef} style={{ display: 'none' }} />
                      </div>
                    )}
                  </div>

                  <div className="d-grid">
                    <Button type="submit" disabled={loading || !file} variant="primary" size="lg">
                        {loading ? (
                        <><Spinner animation="border" size="sm" className="me-2"/>Uploading...</>
                        ) : (
                        <>
                            <i className="fas fa-arrow-right me-2"></i>
                            {mode === 'scan' ? 'Upload Scan' : 'Upload Document'}
                        </>
                        )}
                    </Button>
                  </div>
                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default AddDocument;
