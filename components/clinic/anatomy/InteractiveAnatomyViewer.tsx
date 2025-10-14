import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter 
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { FaInfoCircle, FaPlus, FaEdit, FaSave, FaTimes } from 'react-icons/fa';

// Define body organ systems based on the anatomical SVG layout
const ORGAN_SYSTEMS = {
  male: [
    { id: 'integumentary', name: 'Integumentary', nameId: 'Sistem Integumen', x: 0.214, y: 0.186, width: 0.073, height: 0.171 },
    { id: 'muscular', name: 'Muscular system', nameId: 'Sistem Otot', x: 0.218, y: 0.193, width: 0.064, height: 0.157 },
    { id: 'skeletal', name: 'Skeletal system', nameId: 'Sistem Rangka', x: 0.223, y: 0.114, width: 0.055, height: 0.314 },
    { id: 'lymphatic', name: 'Lymphatic system', nameId: 'Sistem Limfatik', x: 0.227, y: 0.2, width: 0.045, height: 0.086 },
    { id: 'nervous', name: 'Nervous system', nameId: 'Sistem Saraf', x: 0.232, y: 0.086, width: 0.039, height: 0.314 },
    { id: 'circulatory', name: 'Circulatory system', nameId: 'Sistem Sirkulasi', x: 0.245, y: 0.2, width: 0.027, height: 0.114 },
    { id: 'reproductive', name: 'Reproductive system', nameId: 'Sistem Reproduksi', x: 0.241, y: 0.329, width: 0.018, height: 0.029 },
    { id: 'respiratory', name: 'Respiratory system', nameId: 'Sistem Pernapasan', x: 0.241, y: 0.193, width: 0.018, height: 0.057 },
    { id: 'endocrine', name: 'Endocrine system', nameId: 'Sistem Endokrin', x: 0.236, y: 0.129, width: 0.027, height: 0.129 },
    { id: 'digestive', name: 'Digestive system', nameId: 'Sistem Pencernaan', x: 0.227, y: 0.25, width: 0.045, height: 0.086 }
  ],
  female: [
    { id: 'integumentary', name: 'Integumentary', nameId: 'Sistem Integumen', x: 0.714, y: 0.186, width: 0.073, height: 0.171 },
    { id: 'muscular', name: 'Muscular system', nameId: 'Sistem Otot', x: 0.718, y: 0.193, width: 0.064, height: 0.157 },
    { id: 'skeletal', name: 'Skeletal system', nameId: 'Sistem Rangka', x: 0.723, y: 0.114, width: 0.055, height: 0.314 },
    { id: 'lymphatic', name: 'Lymphatic system', nameId: 'Sistem Limfatik', x: 0.727, y: 0.2, width: 0.045, height: 0.086 },
    { id: 'nervous', name: 'Nervous system', nameId: 'Sistem Saraf', x: 0.732, y: 0.086, width: 0.039, height: 0.314 },
    { id: 'circulatory', name: 'Circulatory system', nameId: 'Sistem Sirkulasi', x: 0.745, y: 0.2, width: 0.027, height: 0.114 },
    { id: 'reproductive', name: 'Reproductive system', nameId: 'Sistem Reproduksi', x: 0.741, y: 0.314, width: 0.027, height: 0.043 },
    { id: 'respiratory', name: 'Respiratory system', nameId: 'Sistem Pernapasan', x: 0.741, y: 0.193, width: 0.027, height: 0.057 },
    { id: 'endocrine', name: 'Endocrine system', nameId: 'Sistem Endokrin', x: 0.736, y: 0.129, width: 0.027, height: 0.129 },
    { id: 'digestive', name: 'Digestive system', nameId: 'Sistem Pencernaan', x: 0.727, y: 0.25, width: 0.045, height: 0.086 }
  ]
};

// Status lokalis data structure
interface StatusLokalis {
  id: string;
  organSystem: string;
  findings: string;
  date: string;
  doctor: string;
}

interface InteractiveAnatomyViewerProps {
  patientId: string | number;
  gender: 'male' | 'female';
  statusLokalis?: StatusLokalis[];
  readOnly?: boolean;
  onStatusLokalisAdd?: (data: Omit<StatusLokalis, 'id'>) => void;
  onStatusLokalisUpdate?: (id: string, data: Partial<StatusLokalis>) => void;
  onStatusLokalisDelete?: (id: string) => void;
}

const InteractiveAnatomyViewer: React.FC<InteractiveAnatomyViewerProps> = ({
  patientId,
  gender,
  statusLokalis = [],
  readOnly = false,
  onStatusLokalisAdd,
  onStatusLokalisUpdate,
  onStatusLokalisDelete
}) => {
  const [selectedSystem, setSelectedSystem] = useState<string | null>(null);
  const [hoveredSystem, setHoveredSystem] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddMode, setIsAddMode] = useState(false);
  const [currentFindings, setCurrentFindings] = useState('');
  const [selectedStatusLokalis, setSelectedStatusLokalis] = useState<StatusLokalis | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);

  useEffect(() => {
    // Load the body organ systems image
    imageRef.current = new Image();
    imageRef.current.crossOrigin = "anonymous";
    imageRef.current.src = '/assets/images/anatomy/body-organ-systems.svg';
    imageRef.current.onload = () => {
      setImageLoaded(true);
      renderCanvas();
    };
    imageRef.current.onerror = (e) => {
      console.error('Failed to load anatomy image', e);
      setImageLoadError(true);
      renderCanvas();
    };
    
    window.addEventListener('resize', renderCanvas);
    return () => {
      window.removeEventListener('resize', renderCanvas);
    };
  }, []);
  
  useEffect(() => {
    renderCanvas();
  }, [selectedSystem, hoveredSystem, statusLokalis, gender]);
  
  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    
    const containerRect = container.getBoundingClientRect();
    canvas.width = containerRect.width;
    canvas.height = containerRect.height;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (imageLoadError) {
      // Show error message
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = '#ef4444';
      ctx.textAlign = 'center';
      ctx.fillText('Gambar anatomi tidak dapat dimuat', canvas.width / 2, canvas.height / 2 - 10);
      
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#6b7280';
      ctx.fillText('Silakan periksa koneksi internet atau hubungi administrator', canvas.width / 2, canvas.height / 2 + 20);
    } else if (imageRef.current && imageRef.current.complete && imageLoaded && imageRef.current.naturalWidth !== 0) {
      // Draw the anatomy image
      const imgRatio = imageRef.current.width / imageRef.current.height;
      const canvasRatio = canvas.width / canvas.height;
      
      let drawWidth, drawHeight, offsetX = 0, offsetY = 0;
      
      if (canvasRatio > imgRatio) {
        drawHeight = canvas.height;
        drawWidth = drawHeight * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
      } else {
        drawWidth = canvas.width;
        drawHeight = drawWidth / imgRatio;
        offsetY = (canvas.height - drawHeight) / 2;
      }
      
      ctx.drawImage(imageRef.current, offsetX, offsetY, drawWidth, drawHeight);
      
      // Draw interactive overlays for organ systems
      const systems = ORGAN_SYSTEMS[gender];
      
      systems.forEach(system => {
        const x = (system.x * drawWidth) + offsetX;
        const y = (system.y * drawHeight) + offsetY;
        const width = system.width * drawWidth;
        const height = system.height * drawHeight;
        
        // Check if this system has status lokalis data
        const hasFindings = statusLokalis.some(sl => sl.organSystem === system.id);
        
        ctx.save();
        
        // Different styles based on state
        if (hoveredSystem === system.id) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.3)'; // Red hover
          ctx.fillRect(x, y, width, height);
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.strokeRect(x, y, width, height);
        } else if (selectedSystem === system.id) {
          ctx.fillStyle = 'rgba(249, 115, 22, 0.3)'; // Orange selected
          ctx.fillRect(x, y, width, height);
          ctx.strokeStyle = 'rgba(249, 115, 22, 0.8)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, width, height);
        } else if (hasFindings) {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.2)'; // Green for systems with findings
          ctx.fillRect(x, y, width, height);
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.6)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, width, height);
        } else {
          // Subtle indicator for clickable areas
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, width, height);
        }
        
        ctx.restore();
      });
    } else {
      // Loading message
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.font = '16px sans-serif';
      ctx.fillStyle = '#6b7280';
      ctx.textAlign = 'center';
      ctx.fillText('Memuat gambar anatomi...', canvas.width / 2, canvas.height / 2);
    }
  };
  
  const handleCanvasHover = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (imageRef.current && imageRef.current.complete && imageLoaded && imageRef.current.naturalWidth !== 0) {
      const imgRatio = imageRef.current.width / imageRef.current.height;
      const canvasRatio = canvas.width / canvas.height;
      
      let drawWidth, drawHeight, offsetX = 0, offsetY = 0;
      
      if (canvasRatio > imgRatio) {
        drawHeight = canvas.height;
        drawWidth = drawHeight * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
      } else {
        drawWidth = canvas.width;
        drawHeight = drawWidth / imgRatio;
        offsetY = (canvas.height - drawHeight) / 2;
      }
      
      const normalizedX = (x - offsetX) / drawWidth;
      const normalizedY = (y - offsetY) / drawHeight;
      
      if (normalizedX >= 0 && normalizedX <= 1 && normalizedY >= 0 && normalizedY <= 1) {
        const systems = ORGAN_SYSTEMS[gender];
        let found = false;
        
        for (const system of systems) {
          if (normalizedX >= system.x && normalizedX <= system.x + system.width &&
              normalizedY >= system.y && normalizedY <= system.y + system.height) {
            if (hoveredSystem !== system.id) {
              setHoveredSystem(system.id);
              canvas.style.cursor = 'pointer';
            }
            found = true;
            break;
          }
        }
        
        if (!found) {
          setHoveredSystem(null);
          canvas.style.cursor = 'default';
        }
      } else {
        setHoveredSystem(null);
        canvas.style.cursor = 'default';
      }
    }
  };
  
  const handleCanvasLeave = () => {
    setHoveredSystem(null);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = 'default';
    }
  };
  
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (readOnly || !hoveredSystem) return;
    
    const systems = ORGAN_SYSTEMS[gender];
    const clickedSystem = systems.find(s => s.id === hoveredSystem);
    
    if (clickedSystem) {
      setSelectedSystem(clickedSystem.id);
      
      // Check if there's existing status lokalis for this system
      const existingFindings = statusLokalis.find(sl => sl.organSystem === clickedSystem.id);
      
      if (existingFindings) {
        setSelectedStatusLokalis(existingFindings);
        setCurrentFindings(existingFindings.findings);
        setIsAddMode(false);
      } else {
        setSelectedStatusLokalis(null);
        setCurrentFindings('');
        setIsAddMode(true);
      }
      
      setIsDialogOpen(true);
    }
  };
  
  const handleSaveFindings = () => {
    if (!selectedSystem || !currentFindings.trim()) return;
    
    const systems = ORGAN_SYSTEMS[gender];
    const systemData = systems.find(s => s.id === selectedSystem);
    if (!systemData) return;
    
    if (isAddMode) {
      // Add new status lokalis
      const newStatusLokalis: Omit<StatusLokalis, 'id'> = {
        organSystem: selectedSystem,
        findings: currentFindings.trim(),
        date: new Date().toISOString(),
        doctor: 'Dr. Aktif' // This would come from context/props
      };
      
      if (onStatusLokalisAdd) {
        onStatusLokalisAdd(newStatusLokalis);
      }
    } else if (selectedStatusLokalis) {
      // Update existing status lokalis
      if (onStatusLokalisUpdate) {
        onStatusLokalisUpdate(selectedStatusLokalis.id, {
          findings: currentFindings.trim(),
          date: new Date().toISOString()
        });
      }
    }
    
    // Close dialog and reset state
    setIsDialogOpen(false);
    setCurrentFindings('');
    setSelectedStatusLokalis(null);
    setIsAddMode(false);
  };
  
  const handleDeleteFindings = () => {
    if (selectedStatusLokalis && onStatusLokalisDelete) {
      onStatusLokalisDelete(selectedStatusLokalis.id);
      setIsDialogOpen(false);
      setCurrentFindings('');
      setSelectedStatusLokalis(null);
      setIsAddMode(false);
    }
  };
  
  const getSystemName = (systemId: string) => {
    const systems = ORGAN_SYSTEMS[gender];
    const system = systems.find(s => s.id === systemId);
    return system ? system.nameId : systemId;
  };
  
  return (
    <Card className="border-red-100">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-lg font-bold text-gray-800">
              Viewer Anatomi Interaktif
            </CardTitle>
            <CardDescription>
              Klik pada sistem organ untuk menambahkan atau melihat status lokalis
            </CardDescription>
          </div>
          <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
            {gender === 'male' ? 'Laki-laki' : 'Perempuan'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Anatomy Image Panel */}
          <div className="flex-1">
            <div 
              ref={containerRef}
              className="relative aspect-[16/10] bg-gray-50 rounded-xl overflow-hidden border border-gray-200 shadow-sm"
            >
              <canvas
                ref={canvasRef}
                className="w-full h-full"
                onClick={handleCanvasClick}
                onMouseMove={handleCanvasHover}
                onMouseLeave={handleCanvasLeave}
              />
              
              {hoveredSystem && (
                <div className="absolute bottom-2 left-2 bg-white bg-opacity-90 p-2 rounded-md shadow-sm text-sm">
                  <span className="font-medium">{getSystemName(hoveredSystem)}</span>
                  <span className="text-gray-500 text-xs ml-1">
                    {statusLokalis.some(sl => sl.organSystem === hoveredSystem) ? '(Ada temuan)' : '(Klik untuk menambah)'}
                  </span>
                </div>
              )}
            </div>
            
            <div className="mt-4">
              <div className="flex justify-between">
                <div className="w-1/2">
                  <div className="text-sm font-medium mb-2">Keterangan:</div>
                  <div className="flex flex-wrap gap-3">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-sm bg-green-500 mr-1"></div>
                      <span className="text-xs">Ada Temuan</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-sm bg-red-500 mr-1"></div>
                      <span className="text-xs">Hover</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-sm bg-orange-500 mr-1"></div>
                      <span className="text-xs">Terpilih</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium mb-2">Petunjuk:</div>
                  <div className="text-xs text-gray-600">
                    Klik pada sistem organ untuk mencatat temuan status lokalis.
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Status Lokalis Panel */}
          <div className="w-full lg:w-1/3">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="text-sm font-medium mb-3 flex items-center">
                <FaInfoCircle className="mr-1 text-red-500" /> 
                Status Lokalis
              </div>
              
              {statusLokalis.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="mb-2">Belum ada temuan</div>
                  {!readOnly && (
                    <div className="text-xs">Klik pada sistem organ untuk menambahkan</div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {statusLokalis.map(finding => (
                    <div 
                      key={finding.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all
                        ${selectedSystem === finding.organSystem 
                          ? 'bg-red-50 border-red-200' 
                          : 'bg-white border-gray-200 hover:border-red-100'
                        }`}
                      onClick={() => {
                        setSelectedSystem(finding.organSystem);
                        setSelectedStatusLokalis(finding);
                        setCurrentFindings(finding.findings);
                        setIsAddMode(false);
                        setIsDialogOpen(true);
                      }}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div className="font-medium text-sm">
                          {getSystemName(finding.organSystem)}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {new Date(finding.date).toLocaleDateString('id-ID')}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600 line-clamp-2 mb-2">
                        {finding.findings}
                      </div>
                      <div className="text-xs text-gray-500">
                        {finding.doctor}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
      
      {/* Dialog for Status Lokalis */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              {isAddMode ? 'Tambah Status Lokalis' : 'Edit Status Lokalis'}
            </DialogTitle>
            <DialogDescription>
              {selectedSystem && (
                <span>
                  Sistem: <strong>{getSystemName(selectedSystem)}</strong>
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="findings">Temuan Pemeriksaan</Label>
              <Textarea
                id="findings"
                placeholder="Masukkan temuan pemeriksaan pada sistem organ ini..."
                value={currentFindings}
                onChange={(e) => setCurrentFindings(e.target.value)}
                className="mt-1 min-h-[120px]"
                disabled={readOnly}
              />
            </div>
            
            {!isAddMode && selectedStatusLokalis && (
              <div className="text-sm text-gray-500">
                Terakhir diperbarui: {new Date(selectedStatusLokalis.date).toLocaleString('id-ID')}
                <br />
                Oleh: {selectedStatusLokalis.doctor}
              </div>
            )}
          </div>
          
          <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-between">
            <div>
              {!isAddMode && !readOnly && (
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={handleDeleteFindings}
                >
                  <FaTimes className="mr-1" />
                  Hapus
                </Button>
              )}
            </div>
            <div className="space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setIsDialogOpen(false)}
              >
                Batal
              </Button>
              {!readOnly && (
                <Button 
                  className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  onClick={handleSaveFindings}
                  disabled={!currentFindings.trim()}
                >
                  <FaSave className="mr-1" />
                  {isAddMode ? 'Simpan' : 'Perbarui'}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default InteractiveAnatomyViewer;
