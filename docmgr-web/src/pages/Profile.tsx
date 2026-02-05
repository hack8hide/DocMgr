import React, { useState, useEffect } from 'react';
import { Container, Form, Button, Alert, Card, Row, Col, Spinner, Image } from 'react-bootstrap';
import { API_URL } from '../config';
import Navigation from '../components/Navigation';
import { regions, provinces, cities, barangays } from 'phil-address';

interface JobInfo {
  workName: string;
  natureOfWork: string;
  companyName: string;
  companyAddress: string;
  companyContact: string;
  yearStarted: string;
}

interface Address {
  country: string;
  region?: string;
  province: string;
  city: string;
  barangay: string;
  street: string;
}

interface ProfileData {
  user_id?: number;
  phone: string;
  address: Address;
  job_info: JobInfo;
  photo_url: string;
}

const Profile: React.FC = () => {
  const [data, setData] = useState<ProfileData>({ 
      phone: '', 
      address: { country: 'Philippines', region: '', province: '', city: '', barangay: '', street: '' }, 
      job_info: { 
          workName: '', 
          natureOfWork: 'Student', 
          companyName: '', 
          companyAddress: '', 
          companyContact: '', 
          yearStarted: '' 
      }, 
      photo_url: '' 
  });
  
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const userId = localStorage.getItem('user_id');

  // Address Lists
  const [listRegions, setListRegions] = useState<any[]>([]);
  const [listProvinces, setListProvinces] = useState<any[]>([]);
  const [listCities, setListCities] = useState<any[]>([]);
  const [listBarangays, setListBarangays] = useState<any[]>([]);

  // Selected Codes (to maintain dropdown state)
  const [codes, setCodes] = useState({
      region: '',
      province: '',
      city: ''
  });

  useEffect(() => {
    initRegions();
    if (userId) loadProfile();
  }, [userId]);

  const initRegions = async () => {
      try {
        const r = await regions();
        console.log('Regions loaded:', r); // Debug
        if (Array.isArray(r)) {
            setListRegions(r);
        } else {
            console.warn("Regions data is not an array:", r);
            setListRegions([]);
        }
      } catch (err) {
        console.error("Failed to load regions", err);
        setListRegions([]);
      }
  };

  const loadProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/profile.php?user_id=${userId}`);
      if (res.ok) {
        const result = await res.json();
        if (result.user_id) {
            // Parse JSON fields
            let parsedAddr = data.address;
            try {
                if (result.address && result.address.startsWith('{')) {
                    parsedAddr = JSON.parse(result.address);
                    if (!parsedAddr.country) parsedAddr.country = 'Philippines';
                }
            } catch (e) {}

            let parsedJob = data.job_info;
            try {
                if (result.job_info && result.job_info.startsWith('{')) {
                    parsedJob = JSON.parse(result.job_info);
                }
            } catch (e) {}

            const newData = {
                ...result,
                address: parsedAddr,
                job_info: parsedJob
            };
            setData(newData);

            // Rehydrate Codes if Philippines
            if(parsedAddr.country === 'Philippines' && parsedAddr.region) {
                // We need to fetch regions first (already fetching in initRegions, but might race)
                // Let's rely on listRegions being populated or fetch specific rehydration logic
                rehydrateAddress(parsedAddr);
            }
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const rehydrateAddress = async (addr: Address) => {
      try {
          // Fetch regions
          const rList = await regions();
          if(!Array.isArray(rList)) return; // Safety check
          setListRegions(rList);
          
          // Match Region
          const region = rList.find((r: any) => r.name === addr.region);
          
          if(region) {
              const rCode = region.code;
              setCodes(prev => ({...prev, region: rCode}));

              const pList = await provinces(rCode);
              if(!Array.isArray(pList)) return;
              setListProvinces(pList);

              // Match Province
              const prov = pList.find((p: any) => p.name === addr.province);
              if(prov) {
                  const pCode = prov.code;
                  setCodes(prev => ({...prev, province: pCode}));
                  
                  const cList = await cities(pCode);
                  if(!Array.isArray(cList)) return;
                  setListCities(cList);

                  // Match City
                  const city = cList.find((c: any) => c.name === addr.city);
                  if(city) {
                      const cCode = city.code;
                      setCodes(prev => ({...prev, city: cCode}));
                      const bList = await barangays(cCode);
                      if(Array.isArray(bList)) setListBarangays(bList);
                  }
              }
          }
      } catch (e) {
          console.error("Error rehydrating address:", e);
      }
  };

  // Custom handlers for Address selection
  const selectRegion = async (e: React.ChangeEvent<HTMLSelectElement>) => {
      const code = e.target.value;
      const region = listRegions.find(r => r.code === code);
      
      setCodes({ region: code, province: '', city: '' });
      setListProvinces([]);
      setListCities([]);
      setListBarangays([]);
      
      setData(prev => ({
          ...prev, 
          address: { 
              ...prev.address, 
              region: region?.name || '', 
              province: '', city: '', barangay: '' 
          }
      }));

      if(code) {
          try {
            const p = await provinces(code);
            if(Array.isArray(p)) setListProvinces(p);
            else setListProvinces([]);
          } catch(err) { console.error(err); setListProvinces([]); }
      }
  };

  const selectProvince = async (e: React.ChangeEvent<HTMLSelectElement>) => {
      const code = e.target.value;
      const prov = listProvinces.find(p => p.code === code);
      
      setCodes(prev => ({ ...prev, province: code, city: '' }));
      setListCities([]);
      setListBarangays([]);

      setData(prev => ({
          ...prev, 
          address: { 
              ...prev.address, 
              province: prov?.name || '', 
              city: '', barangay: '' 
          }
      }));

      if(code) {
          try {
            const c = await cities(code);
            if(Array.isArray(c)) setListCities(c);
            else setListCities([]);
          } catch(err) { console.error(err); setListCities([]); }
      }
  };

  const selectCity = async (e: React.ChangeEvent<HTMLSelectElement>) => {
      const code = e.target.value;
      const city = listCities.find(c => c.code === code);
      
      setCodes(prev => ({ ...prev, city: code }));
      setListBarangays([]);
      
      setData(prev => ({
          ...prev, 
          address: { 
              ...prev.address, 
              city: city?.name || '', 
              barangay: '' 
          }
      }));

      if(code) {
          try {
             const b = await barangays(code);
             if(Array.isArray(b)) setListBarangays(b);
             else setListBarangays([]);
          } catch(err) { console.error(err); setListBarangays([]); }
      }
  };

  const handleAddressChange = (field: keyof Address, value: string) => {
      setData(prev => ({
          ...prev,
          address: { ...prev.address, [field]: value }
      }));
  };

  const handleJobChange = (field: keyof JobInfo, value: string) => {
      setData(prev => ({
          ...prev,
          job_info: { ...prev.job_info, [field]: value }
      }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          setUploading(true);
          const formData = new FormData();
          formData.append('file', e.target.files[0]);

          try {
              const res = await fetch(`${API_URL}/upload_profile.php`, {
                  method: 'POST',
                  body: formData
              });
              const result = await res.json();
              if (result.status === 'success') {
                  setData(prev => ({ ...prev, photo_url: result.url }));
              } else {
                  setError(result.message || 'Upload failed');
              }
          } catch (err) {
              setError('Error uploading photo');
          } finally {
              setUploading(false);
          }
      }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    // Prepare payload (stringify objects)
    const payload = {
        ...data,
        user_id: userId,
        address: JSON.stringify(data.address),
        job_info: JSON.stringify(data.job_info)
    };

    try {
      const response = await fetch(`${API_URL}/profile.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const resData = await response.json();

      if (response.ok) {
        setMessage('Profile updated successfully');
      } else {
        setError(resData.message || 'Error updating profile');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  // derived lists for address (Removed old derived lists)
  // const provinceList = Object.keys(addressData); 
  
  return (
    <>
      <Navigation />
      <Container className="layout-container">
        <Row className="justify-content-center">
          <Col lg={8}>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-white border-bottom-0 pb-0">
                  <h3 className="fw-bold mt-2">Edit Profile</h3>
              </Card.Header>
              <Card.Body className="p-4">
                {message && <Alert variant="success">{message}</Alert>}
                {error && <Alert variant="danger">{error}</Alert>}
                
                <Form onSubmit={handleSave}>
                  {/* Photo Section */}
                  <div className="text-center mb-5">
                      <div className="position-relative d-inline-block">
                          {data.photo_url ? (
                              <Image 
                                src={data.photo_url.startsWith('http') ? data.photo_url : `${API_URL}/${data.photo_url}`} 
                                roundedCircle 
                                style={{ width: '150px', height: '150px', objectFit: 'cover', border: '4px solid var(--primary-light)' }} 
                              />
                          ) : (
                              <div className="avatar-placeholder mx-auto" style={{ width: '150px', height: '150px', fontSize: '3rem' }}>
                                  <i className="fas fa-user"></i>
                              </div>
                          )}
                          <div className="position-absolute bottom-0 end-0">
                                <label htmlFor="profile-upload" className="btn btn-primary rounded-circle shadow-sm" style={{width: '40px', height: '40px', padding: '0.375rem', cursor: 'pointer'}}>
                                    <i className="fas fa-camera"></i>
                                </label>
                                <input 
                                    id="profile-upload" 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handlePhotoUpload} 
                                    style={{ display: 'none' }} 
                                />
                          </div>
                      </div>
                      <div className="mt-2 text-muted small">{uploading && <Spinner size="sm" animation="border" />}</div>
                  </div>

                  <Row className="mb-4">
                      <Col>
                          <h5 className="text-primary mb-3">Contact Information</h5>
                          <Form.Group className="mb-3">
                            <Form.Label>Phone Number</Form.Label>
                            <Form.Control type="text" value={data.phone} onChange={handlePhoneChange} placeholder="0912 345 6789" />
                          </Form.Group>
                          
                          <Row>
                             <Col md={12} className="mb-3">
                                 <Form.Group>
                                    <Form.Label>Country</Form.Label>
                                    <Form.Control 
                                        type="text" 
                                        value={data.address.country} 
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setData(prev => ({
                                                ...prev,
                                                address: { ...prev.address, country: val }
                                            }));
                                        }}
                                        placeholder="Philippines"
                                    />
                                 </Form.Group>
                             </Col>
                        
                             {(!data.address.country || data.address.country.trim().toLowerCase() === 'philippines') ? (
                                 /* Philippines Address Selection */
                                 <>
                                     <Col md={3}>
                                         <Form.Group className="mb-3">
                                            <Form.Label>Region</Form.Label>
                                            <Form.Select 
                                                value={codes.region} 
                                                onChange={selectRegion}
                                            >
                                                <option value="">Select Region</option>
                                                {listRegions.map((r: any) => (
                                                    <option key={r.code} value={r.code}>{r.name}</option>
                                                ))}
                                            </Form.Select>
                                         </Form.Group>
                                     </Col>
                                     <Col md={3}>
                                         <Form.Group className="mb-3">
                                            <Form.Label>Province</Form.Label>
                                            <Form.Select 
                                                value={codes.province} 
                                                onChange={selectProvince}
                                                disabled={!codes.region}
                                            >
                                                <option value="">Select Province</option>
                                                {listProvinces.map((p: any) => (
                                                    <option key={p.code} value={p.code}>{p.name}</option>
                                                ))}
                                            </Form.Select>
                                         </Form.Group>
                                     </Col>
                                     <Col md={3}>
                                         <Form.Group className="mb-3">
                                            <Form.Label>City/Town</Form.Label>
                                            <Form.Select 
                                                value={codes.city} 
                                                onChange={selectCity}
                                                disabled={!codes.province}
                                            >
                                                <option value="">Select City</option>
                                                {listCities.map((c: any) => (
                                                    <option key={c.code} value={c.code}>{c.name}</option>
                                                ))}
                                            </Form.Select>
                                         </Form.Group>
                                     </Col>
                                     <Col md={3}>
                                         <Form.Group className="mb-3">
                                            <Form.Label>Barangay</Form.Label>
                                            <Form.Select 
                                                value={data.address.barangay} 
                                                onChange={(e) => handleAddressChange('barangay', e.target.value)}
                                                disabled={!codes.city}
                                            >
                                                <option value="">Select Barangay</option>
                                                {listBarangays.map((b: any) => (
                                                    <option key={b.name} value={b.name}>{b.name}</option>
                                                ))}
                                            </Form.Select>
                                         </Form.Group>
                                     </Col>
                                 </>
                             ) : (
                                 /* International Address Inputs */
                                 <>
                                     <Col md={4}>
                                         <Form.Group className="mb-3">
                                            <Form.Label>State / Province</Form.Label>
                                            <Form.Control 
                                                type="text"
                                                value={data.address.province} 
                                                onChange={(e) => handleAddressChange('province', e.target.value)}
                                            />
                                         </Form.Group>
                                     </Col>
                                     <Col md={4}>
                                         <Form.Group className="mb-3">
                                            <Form.Label>City / Town</Form.Label>
                                            <Form.Control 
                                                type="text"
                                                value={data.address.city} 
                                                onChange={(e) => handleAddressChange('city', e.target.value)}
                                            />
                                         </Form.Group>
                                     </Col>
                                     <Col md={4}>
                                         <Form.Group className="mb-3">
                                            <Form.Label>Barangay / District</Form.Label>
                                            <Form.Control 
                                                type="text"
                                                value={data.address.barangay} 
                                                onChange={(e) => handleAddressChange('barangay', e.target.value)}
                                            />
                                         </Form.Group>
                                     </Col>
                                 </>
                             )}
                          </Row>
                          <Form.Group className="mb-3">
                                <Form.Label>Street / House No.</Form.Label>
                                <Form.Control 
                                    type="text" 
                                    value={data.address.street} 
                                    onChange={(e) => handleAddressChange('street', e.target.value)} 
                                    placeholder="Lot 1 Blk 2, Street Name"
                                />
                          </Form.Group>
                      </Col>
                  </Row>

                  <Row>
                      <Col>
                          <h5 className="text-primary mb-3">Employment Information</h5>
                          <Form.Group className="mb-3">
                             <Form.Label>Nature of Work</Form.Label>
                             <Form.Select 
                                value={data.job_info.natureOfWork} 
                                onChange={(e) => handleJobChange('natureOfWork', e.target.value)}
                             >
                                 <option value="Student">Student</option>
                                 <option value="Employed-Government">Employed-Government</option>
                                 <option value="Employed-Private">Employed-Private</option>
                                 <option value="Self Employed">Self Employed</option>
                                 <option value="Others">Others</option>
                             </Form.Select>
                          </Form.Group>

                          <Form.Group className="mb-3">
                             <Form.Label>Name of Work / Position</Form.Label>
                             <Form.Control 
                                type="text" 
                                value={data.job_info.workName} 
                                onChange={(e) => handleJobChange('workName', e.target.value)} 
                                placeholder="e.g. Software Engineer"
                             />
                          </Form.Group>

                          {data.job_info.natureOfWork !== 'Student' && (
                             <Card className="bg-light border-0 p-3">
                                 <h6 className="fw-bold mb-3">Company Details</h6>
                                 <Form.Group className="mb-2">
                                     <Form.Label className="small">Company Name</Form.Label>
                                     <Form.Control size="sm" type="text" value={data.job_info.companyName} onChange={(e) => handleJobChange('companyName', e.target.value)} />
                                 </Form.Group>
                                 <Row>
                                     <Col md={6}>
                                        <Form.Group className="mb-2">
                                            <Form.Label className="small">Contact Number</Form.Label>
                                            <Form.Control size="sm" type="text" value={data.job_info.companyContact} onChange={(e) => handleJobChange('companyContact', e.target.value)} />
                                        </Form.Group>
                                     </Col>
                                     <Col md={6}>
                                        <Form.Group className="mb-2">
                                            <Form.Label className="small">Year Started</Form.Label>
                                            <Form.Control size="sm" type="text" value={data.job_info.yearStarted} onChange={(e) => handleJobChange('yearStarted', e.target.value)} />
                                        </Form.Group>
                                     </Col>
                                 </Row>
                                 <Form.Group className="mb-2">
                                     <Form.Label className="small">Company Address</Form.Label>
                                     <Form.Control size="sm" type="text" value={data.job_info.companyAddress} onChange={(e) => handleJobChange('companyAddress', e.target.value)} />
                                 </Form.Group>
                             </Card>
                          )}
                      </Col>
                  </Row>

                  <div className="d-grid mt-4">
                    <Button variant="primary" size="lg" type="submit" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Profile'}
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

export default Profile;
