import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileText, Eye, Pen, Trash2, Download, X, Check } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';

type DocStatus = 'draft' | 'in-review' | 'signed';

interface ChamberDoc {
  id: string;
  name: string;
  type: string;
  size: string;
  uploadedAt: string;
  status: DocStatus;
  hasSignature: boolean;
  ownerId: string;
}

const initialDocs: ChamberDoc[] = [
  { id: 'd1', name: 'Term Sheet – TechWave AI.pdf', type: 'PDF', size: '1.2 MB', uploadedAt: '2025-04-01', status: 'in-review', hasSignature: false, ownerId: 'i1' },
  { id: 'd2', name: 'NDA – GreenLife Solutions.pdf', type: 'PDF', size: '0.8 MB', uploadedAt: '2025-03-28', status: 'signed', hasSignature: true, ownerId: 'i2' },
  { id: 'd3', name: 'Investment Agreement Draft.docx', type: 'DOCX', size: '2.1 MB', uploadedAt: '2025-04-05', status: 'draft', hasSignature: false, ownerId: 'e1' },
  { id: 'd4', name: 'Due Diligence Checklist.pdf', type: 'PDF', size: '0.5 MB', uploadedAt: '2025-04-08', status: 'draft', hasSignature: false, ownerId: 'i3' },
];

const statusConfig: Record<DocStatus, { label: string; variant: 'gray'|'warning'|'success'; badge: string }> = {
  draft: { label: 'Draft', variant: 'gray', badge: 'Draft' },
  'in-review': { label: 'In Review', variant: 'warning', badge: 'In Review' },
  signed: { label: 'Signed', variant: 'success', badge: 'Signed ✓' },
};

export const DocumentChamberPage: React.FC = () => {
  const { user } = useAuth();
  const [docs, setDocs] = useState<ChamberDoc[]>(initialDocs);
  const [previewDoc, setPreviewDoc] = useState<ChamberDoc | null>(null);
  const [signingDoc, setSigningDoc] = useState<ChamberDoc | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [filterStatus, setFilterStatus] = useState<DocStatus | 'all'>('all');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const lastPos = useRef<{x: number; y: number} | null>(null);

  const filteredDocs = docs.filter(d => filterStatus === 'all' || d.status === filterStatus);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    files.forEach(f => {
      const newDoc: ChamberDoc = {
        id: `d${docs.length + Math.random()}`, name: f.name, type: f.name.split('.').pop()?.toUpperCase() || 'FILE',
        size: `${(f.size / 1024 / 1024).toFixed(1)} MB`, uploadedAt: new Date().toISOString().split('T')[0],
        status: 'draft', hasSignature: false, ownerId: user?.id || ''
      };
      setDocs(p => [...p, newDoc]);
    });
  };

  const updateStatus = (id: string, status: DocStatus) => setDocs(p => p.map(d => d.id === id ? {...d, status} : d));
  const deleteDoc = (id: string) => setDocs(p => p.filter(d => d.id !== id));

  // Signature pad
  const getPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const startDraw = (e: React.MouseEvent<HTMLCanvasElement>) => { isDrawing.current = true; lastPos.current = getPos(e); };
  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d')!;
    const pos = getPos(e);
    ctx.beginPath(); ctx.moveTo(lastPos.current!.x, lastPos.current!.y);
    ctx.lineTo(pos.x, pos.y); ctx.strokeStyle = '#1D4ED8'; ctx.lineWidth = 2.5;
    ctx.lineCap = 'round'; ctx.stroke();
    lastPos.current = pos;
  };
  const stopDraw = () => { isDrawing.current = false; lastPos.current = null; };
  const clearCanvas = () => { const ctx = canvasRef.current?.getContext('2d'); if (ctx && canvasRef.current) ctx.clearRect(0,0,canvasRef.current.width,canvasRef.current.height); };
  const applySignature = () => {
    if (!signingDoc) return;
    setDocs(p => p.map(d => d.id === signingDoc.id ? {...d, hasSignature: true, status: 'signed'} : d));
    setSigningDoc(null);
  };

  if (!user) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Document Chamber</h1>
          <p className="text-gray-600">Secure deal documents, contracts, and e-signatures</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4">
        {(['draft','in-review','signed'] as DocStatus[]).map(s => (
          <Card key={s} className={`cursor-pointer transition-all ${filterStatus === s ? 'ring-2 ring-primary-500' : ''}`} onClick={() => setFilterStatus(p => p === s ? 'all' : s)}>
            <CardBody>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600 capitalize">{statusConfig[s].label}</span>
                <Badge variant={statusConfig[s].variant}>{docs.filter(d => d.status === s).length}</Badge>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {/* Upload zone */}
      <div onDragOver={e => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${isDragging ? 'border-primary-400 bg-primary-50' : 'border-gray-300 bg-gray-50 hover:border-primary-300'}`}>
        <Upload size={36} className={`mx-auto mb-3 ${isDragging ? 'text-primary-500' : 'text-gray-400'}`}/>
        <p className="text-gray-700 font-medium">Drop files here or <span className="text-primary-600 cursor-pointer">browse</span></p>
        <p className="text-sm text-gray-500 mt-1">PDF, DOCX, XLSX — up to 25MB</p>
      </div>

      {/* Document list */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Documents ({filteredDocs.length})</h2>
          <Button variant="ghost" size="sm" onClick={() => setFilterStatus('all')}>Show all</Button>
        </CardHeader>
        <CardBody>
          {filteredDocs.length === 0 && <p className="text-gray-400 text-center py-8">No documents match the filter.</p>}
          <div className="space-y-2">
            {filteredDocs.map(doc => (
              <div key={doc.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all">
                <div className="p-2 bg-primary-50 rounded-lg flex-shrink-0">
                  <FileText size={20} className="text-primary-600"/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-gray-900 truncate">{doc.name}</span>
                    <Badge variant={statusConfig[doc.status].variant} size="sm">{statusConfig[doc.status].badge}</Badge>
                    {doc.hasSignature && <Badge variant="success" size="sm">E-Signed</Badge>}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{doc.type} • {doc.size} • {doc.uploadedAt}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {doc.status === 'draft' && (
                    <Button size="xs" variant="outline" onClick={() => updateStatus(doc.id, 'in-review')}>Send for Review</Button>
                  )}
                  {doc.status === 'in-review' && !doc.hasSignature && (
                    <Button size="xs" leftIcon={<Pen size={12}/>} onClick={() => setSigningDoc(doc)}>Sign</Button>
                  )}
                  <Button size="xs" variant="ghost" onClick={() => setPreviewDoc(doc)}><Eye size={16}/></Button>
                  <Button size="xs" variant="ghost"><Download size={16}/></Button>
                  <Button size="xs" variant="ghost" className="text-error-600" onClick={() => deleteDoc(doc.id)}><Trash2 size={16}/></Button>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4">
            <CardHeader className="flex justify-between items-center">
              <div>
                <h2 className="font-semibold text-gray-900">{previewDoc.name}</h2>
                <Badge variant={statusConfig[previewDoc.status].variant} size="sm" className="mt-1">{statusConfig[previewDoc.status].badge}</Badge>
              </div>
              <button onClick={() => setPreviewDoc(null)}><X size={20}/></button>
            </CardHeader>
            <CardBody>
              <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center border border-gray-200">
                <div className="text-center">
                  <FileText size={48} className="text-gray-400 mx-auto mb-3"/>
                  <p className="text-gray-600 font-medium">{previewDoc.name}</p>
                  <p className="text-sm text-gray-500 mt-1">{previewDoc.type} • {previewDoc.size}</p>
                  <p className="text-xs text-gray-400 mt-3">Preview available after upload to server</p>
                </div>
              </div>
              <div className="flex justify-between mt-4">
                <div className="flex gap-2">
                  {previewDoc.status !== 'signed' && (
                    <Button size="sm" variant="outline" onClick={() => { updateStatus(previewDoc.id, previewDoc.status === 'draft' ? 'in-review' : 'signed'); setPreviewDoc(null); }}>
                      {previewDoc.status === 'draft' ? 'Send for Review' : 'Mark as Signed'}
                    </Button>
                  )}
                </div>
                <Button size="sm" leftIcon={<Download size={14}/>}>Download</Button>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Signature Modal */}
      {signingDoc && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <Card className="w-full max-w-lg mx-4">
            <CardHeader className="flex justify-between items-center">
              <h2 className="font-semibold">E-Signature — {signingDoc.name}</h2>
              <button onClick={() => setSigningDoc(null)}><X size={20}/></button>
            </CardHeader>
            <CardBody className="space-y-4">
              <p className="text-sm text-gray-600">Draw your signature below. This serves as your electronic signature.</p>
              <div className="border-2 border-dashed border-gray-300 rounded-lg overflow-hidden">
                <canvas ref={canvasRef} width={460} height={180} className="w-full cursor-crosshair bg-white"
                  onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw}/>
              </div>
              <p className="text-xs text-gray-400 text-center">Sign with your mouse or trackpad</p>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-600">
                By signing, I confirm I have read and agree to the terms in <strong>{signingDoc.name}</strong>. This electronic signature is legally binding.
              </div>
              <div className="flex gap-2 justify-between">
                <Button variant="outline" size="sm" onClick={clearCanvas}>Clear</Button>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setSigningDoc(null)}>Cancel</Button>
                  <Button size="sm" leftIcon={<Check size={14}/>} onClick={applySignature}>Apply Signature</Button>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  );
};
