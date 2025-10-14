import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter 
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { FaInfoCircle, FaPlus, FaEdit, FaSave, FaTimes, FaBone, FaDumbbell } from 'react-icons/fa';

// Define anatomy system types
export type AnatomySystemType = 'skeletal' | 'muscular' | 'general';

// Define anatomy system configurations
const ANATOMY_SYSTEMS = {
  skeletal: {
    name: 'Sistem Rangka',
    icon: FaBone,
    imagePath: '/assets/images/anatomy/skeletal-system.svg',
    regions: [
      { id: 'skull', name: 'Tengkorak', nameId: 'Tengkorak', x: 0.375, y: 0.08, width: 0.25, height: 0.12 },
      { id: 'spine', name: 'Tulang Belakang', nameId: 'Tulang Belakang', x: 0.475, y: 0.16, width: 0.05, height: 0.32 },
      { id: 'ribs', name: 'Tulang Rusuk', nameId: 'Tulang Rusuk', x: 0.375, y: 0.2, width: 0.25, height: 0.18 },
      { id: 'left-arm', name: 'Lengan Kiri', nameId: 'Lengan Kiri', x: 0.31, y: 0.21, width: 0.09, height: 0.25 },
      { id: 'right-arm', name: 'Lengan Kanan', nameId: 'Lengan Kanan', x: 0.6, y: 0.21, width: 0.09, height: 0.25 },
      { id: 'pelvis', name: 'Panggul', nameId: 'Panggul', x: 0.375, y: 0.47, width: 0.25, height: 0.08 },
      { id: 'left-leg', name: 'Kaki Kiri', nameId: 'Kaki Kiri', x: 0.41, y: 0.52, width: 0.09, height: 0.35 },
      { id: 'right-leg', name: 'Kaki Kanan', nameId: 'Kaki Kanan', x: 0.5, y: 0.52, width: 0.09, height: 0.35 }
    ]
  },
  muscular: {
    name: 'Sistem Otot',
    icon: FaDumbbell,
    imagePath: '/assets/images/anatomy/muscular-system.svg',
    regions: [
      { id: 'head-neck', name: 'Kepala & Leher', nameId: 'Otot Kepala & Leher', x: 0.375, y: 0.08, width: 0.25, height: 0.14 },
      { id: 'chest', name: 'Dada', nameId: 'Otot Dada', x: 0.35, y: 0.2, width: 0.3, height: 0.1 },
      { id: 'abs', name: 'Perut', nameId: 'Otot Perut', x: 0.41, y: 0.29, width: 0.18, height: 0.13 },
      { id: 'left-arm', name: 'Lengan Kiri', nameId: 'Otot Lengan Kiri', x: 0.29, y: 0.21, width: 0.1, height: 0.19 },
      { id: 'right-arm', name: 'Lengan Kanan', nameId: 'Otot Lengan Kanan', x: 0.61, y: 0.21, width: 0.1, height: 0.19 },
      { id: 'back', name: 'Punggung', nameId: 'Otot Punggung', x: 0.375, y: 0.24, width: 0.25, height: 0.11 },
      { id: 'glutes', name: 'Bokong', nameId: 'Otot Bokong', x: 0.375, y: 0.42, width: 0.25, height: 0.09 },
      { id: 'left-leg', name: 'Kaki Kiri', nameId: 'Otot Kaki Kiri', x: 0.39, y: 0.45, width: 0.1, height: 0.36 },
      { id: 'right-leg', name: 'Kaki Kanan', nameId: 'Otot Kaki Kanan', x: 0.51, y: 0.45, width: 0.1, height: 0.36 }
    ]
  },
  general: {
    name: 'Sistem Umum',
    icon: FaInfoCircle,
    imagePath: '/assets/images/anatomy/body-organ-systems.svg',
    regions: [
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
    ]
  }
};

// Status lokalis data structure
interface StatusLokalis {
  id: string;
  organSystem: string;
  findings: string;
  date: string;
  doctor: string;
}

interface DynamicAnatomyViewerProps {
  patientId: string;
  gender: 'male' | 'female';
  statusLokalis: StatusLokalis[];
  readOnly?: boolean;
  initialSystemType?: AnatomySystemType;
  diagnosisType?: string; // Used to auto-select system type
  onStatusLokalisAdd?: (data: Omit<StatusLokalis, 'id'>) => void;
  onStatusLokalisUpdate?: (id: string, data: Partial<StatusLokalis>) => void;
  onStatusLokalisDelete?: (id: string) => void;
}

const DynamicAnatomyViewer: React.FC<DynamicAnatomyViewerProps> = ({
  patientId,
  gender,
  statusLokalis,
  readOnly = false,
  initialSystemType = 'general',
  diagnosisType,
  onStatusLokalisAdd,
  onStatusLokalisUpdate,
  onStatusLokalisDelete
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogFindings, setDialogFindings] = useState('');
  const [currentSystemType, setCurrentSystemType] = useState<AnatomySystemType>(
    // Auto-select system based on diagnosis type
    diagnosisType?.toLowerCase().includes('tulang') || diagnosisType?.toLowerCase().includes('fraktur') ? 'skeletal' :
    diagnosisType?.toLowerCase().includes('otot') || diagnosisType?.toLowerCase().includes('muscle') ? 'muscular' :
    initialSystemType
  );

  const currentSystem = ANATOMY_SYSTEMS[currentSystemType];
  const currentRegions = currentSystem.regions;

  // Load and draw anatomy image
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      setImageLoaded(true);
      drawOverlays();
    };
    
    img.onerror = () => {
      console.error('Failed to load anatomy image:', currentSystem.imagePath);
      setImageLoaded(false);
    };
    
    img.src = currentSystem.imagePath;
  }, [currentSystemType]);

  // Draw overlays for interactive regions
  const drawOverlays = () => {
    const canvas = canvasRef.current;
    if (!canvas || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear previous overlays
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      // Draw region overlays
      currentRegions.forEach(region => {
        const x = region.x * canvas.width;
        const y = region.y * canvas.height;
        const width = region.width * canvas.width;
        const height = region.height * canvas.height;

        const hasFindings = statusLokalis.some(finding => finding.organSystem === region.id);
        const isSelected = selectedRegion === region.id;
        const isHovered = hoveredRegion === region.id;

        if (hasFindings) {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.3)'; // Green for findings
          ctx.strokeStyle = '#22c55e';
        } else if (isSelected) {
          ctx.fillStyle = 'rgba(249, 115, 22, 0.3)'; // Orange for selected
          ctx.strokeStyle = '#f97316';
        } else if (isHovered) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'; // Red for hover
          ctx.strokeStyle = '#ef4444';
        } else {
          ctx.fillStyle = 'rgba(156, 163, 175, 0.1)'; // Gray for normal
          ctx.strokeStyle = '#9ca3af';
        }

        ctx.lineWidth = 2;
        ctx.fillRect(x, y, width, height);
        ctx.strokeRect(x, y, width, height);
      });
    };
    img.src = currentSystem.imagePath;
  };

  // Redraw overlays when state changes
  useEffect(() => {
    drawOverlays();
  }, [selectedRegion, hoveredRegion, statusLokalis, imageLoaded]);

  // Handle canvas click
  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (readOnly) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const clickedRegion = currentRegions.find(region => 
      x >= region.x && x <= region.x + region.width &&
      y >= region.y && y <= region.y + region.height
    );

    if (clickedRegion) {
      setSelectedRegion(clickedRegion.id);
      
      // Check if there are existing findings for this region
      const existingFindings = statusLokalis.find(finding => finding.organSystem === clickedRegion.id);
      if (existingFindings) {
        setDialogFindings(existingFindings.findings);
      } else {
        setDialogFindings('');
      }
      
      setIsDialogOpen(true);
    }
  };

  // Handle canvas mouse move
  const handleCanvasMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const hoveredRegion = currentRegions.find(region => 
      x >= region.x && x <= region.x + region.width &&
      y >= region.y && y <= region.y + region.height
    );

    setHoveredRegion(hoveredRegion?.id || null);
    canvas.style.cursor = hoveredRegion ? 'pointer' : 'default';
  };

  // Handle save findings
  const handleSaveFindings = () => {
    if (!selectedRegion || !dialogFindings.trim()) return;

    const existingFindings = statusLokalis.find(finding => finding.organSystem === selectedRegion);
    
    if (existingFindings) {
      // Update existing findings
      if (onStatusLokalisUpdate) {
        onStatusLokalisUpdate(existingFindings.id, {
          findings: dialogFindings,
          date: new Date().toISOString()
        });
      }
    } else {
      // Add new findings
      if (onStatusLokalisAdd) {
        onStatusLokalisAdd({
          organSystem: selectedRegion,
          findings: dialogFindings,
          date: new Date().toISOString(),
          doctor: 'dr. Current Doctor' // This should come from auth context
        });
      }
    }

    setIsDialogOpen(false);
    setDialogFindings('');
    setSelectedRegion(null);
  };

  // Get region name
  const getRegionName = (regionId: string) => {
    const region = currentRegions.find(r => r.id === regionId);
    return region?.nameId || regionId;
  };

  return (
    <Card className="border-red-100">
      <CardHeader className="pb-4">
        <div className="flex justify-between items-center">
          <CardTitle className="text-xl font-semibold">Viewer Anatomi Dinamis</CardTitle>
          <div className="flex items-center gap-4">
            <Select value={currentSystemType} onValueChange={(value: AnatomySystemType) => setCurrentSystemType(value)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(ANATOMY_SYSTEMS).map(([key, system]) => {
                  const IconComponent = system.icon;
                  return (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <IconComponent size={16} />
                        {system.name}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>
        <CardDescription>
          Klik pada bagian anatomi untuk menambah atau melihat temuan status lokalis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          {!imageLoaded && (
            <div className="flex items-center justify-center h-96 w-full border-2 border-dashed border-gray-300 rounded-lg">
              <div className="text-center">
                <FaInfoCircle className="mx-auto text-gray-400 text-4xl mb-2" />
                <p className="text-gray-500">Memuat diagram anatomi...</p>
              </div>
            </div>
          )}
          
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            onMouseMove={handleCanvasMouseMove}
            onMouseLeave={() => setHoveredRegion(null)}
            className={`max-w-full h-auto border border-gray-200 rounded-lg ${imageLoaded ? 'block' : 'hidden'}`}
            style={{ maxHeight: '600px' }}
          />

          {hoveredRegion && (
            <div className="mt-4 p-2 bg-gray-100 rounded-lg">
              <p className="text-sm font-medium">{getRegionName(hoveredRegion)}</p>
            </div>
          )}
        </div>

        {/* Status Lokalis List */}
        {statusLokalis.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-3">Temuan Status Lokalis</h3>
            <div className="space-y-3">
              {statusLokalis.map(finding => (
                <div key={finding.id} className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <Badge className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                      {getRegionName(finding.organSystem)}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {new Date(finding.date).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{finding.findings}</p>
                  <p className="text-xs text-gray-500">Oleh: {finding.doctor}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      {/* Dialog for adding/editing findings */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              {statusLokalis.find(f => f.organSystem === selectedRegion) ? 'Edit' : 'Tambah'} Status Lokalis
            </DialogTitle>
            <DialogDescription>
              {selectedRegion && (
                <span>
                  Bagian: <strong>{getRegionName(selectedRegion)}</strong>
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="findings">Temuan Pemeriksaan</Label>
              <Textarea
                id="findings"
                placeholder="Masukkan temuan pemeriksaan..."
                value={dialogFindings}
                onChange={(e) => setDialogFindings(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              <FaTimes className="mr-2" size={14} />
              Batal
            </Button>
            <Button onClick={handleSaveFindings} disabled={!dialogFindings.trim()}>
              <FaSave className="mr-2" size={14} />
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default DynamicAnatomyViewer;
