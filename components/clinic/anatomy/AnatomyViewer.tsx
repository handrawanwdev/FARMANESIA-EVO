import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, DialogContent, DialogDescription, DialogHeader, 
  DialogTitle, DialogFooter, DialogTrigger 
} from '@/components/ui/dialog';
import { FaInfoCircle, FaHistory, FaEdit, FaCalendarAlt, FaExclamationTriangle } from 'react-icons/fa';
import { BODY_PARTS, getBodyPartForPoint, BodyPart, isPointInRegion, ClickableRegion } from './AnatomyRegions';
import OrganDetail from './OrganDetail';

// Tipe data untuk anotasi anatomi
interface AnatomyAnnotation {
  id: string;
  x: number;
  y: number;
  radius: number;
  type: 'injury' | 'treatment' | 'surgery' | 'pain';
  description: string;
  date: string;
  doctor: string;
  severity?: 'low' | 'medium' | 'high';
  status: 'active' | 'healed' | 'improving';
  images?: string[];
  notes?: string;
}

// Props komponen
interface AnatomyViewerProps {
  patientId: string | number;
  annotations?: AnatomyAnnotation[];
  readOnly?: boolean;
  onAnnotationAdd?: (annotation: Omit<AnatomyAnnotation, 'id'>) => void;
  onAnnotationUpdate?: (id: string, annotation: Partial<AnatomyAnnotation>) => void;
  onAnnotationDelete?: (id: string) => void;
}

const getAnnotationColor = (type: string, status: string) => {
  // Warna berdasarkan tipe dan status anotasi
  if (status === 'healed') return 'rgba(34, 197, 94, 0.7)'; // hijau untuk yang sembuh
  
  switch (type) {
    case 'injury':
      return 'rgba(239, 68, 68, 0.7)'; // merah untuk cedera
    case 'treatment':
      return 'rgba(59, 130, 246, 0.7)'; // biru untuk perawatan
    case 'surgery':
      return 'rgba(168, 85, 247, 0.7)'; // ungu untuk operasi
    case 'pain':
      return 'rgba(249, 115, 22, 0.7)'; // oranye untuk nyeri
    default:
      return 'rgba(107, 114, 128, 0.7)'; // abu-abu default
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'active':
      return <Badge className="bg-red-500">Aktif</Badge>;
    case 'improving':
      return <Badge className="bg-amber-500">Membaik</Badge>;
    case 'healed':
      return <Badge className="bg-green-500">Sembuh</Badge>;
    default:
      return <Badge className="bg-gray-500">Tidak Diketahui</Badge>;
  }
};

const getAnnotationLabel = (type: string) => {
  switch (type) {
    case 'injury':
      return 'Cedera/Luka';
    case 'treatment':
      return 'Penanganan';
    case 'surgery':
      return 'Operasi';
    case 'pain':
      return 'Nyeri';
    default:
      return 'Anotasi';
  }
};

const AnatomyViewer: React.FC<AnatomyViewerProps> = ({
  patientId,
  annotations = [],
  readOnly = false,
  onAnnotationAdd,
  onAnnotationUpdate,
  onAnnotationDelete
}) => {
  const [selectedView, setSelectedView] = useState<'front' | 'back'>('front');
  const [selectedAnnotation, setSelectedAnnotation] = useState<AnatomyAnnotation | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddMode, setIsAddMode] = useState(false);
  const [newAnnotationPos, setNewAnnotationPos] = useState<{x: number, y: number} | null>(null);
  
  // State for interactive body parts
  const [selectedBodyPart, setSelectedBodyPart] = useState<BodyPart | null>(null);
  const [hoveredBodyPart, setHoveredBodyPart] = useState<BodyPart | null>(null);
  const [isBodyPartDialogOpen, setIsBodyPartDialogOpen] = useState(false);
  const [selectedBodyPartData, setSelectedBodyPartData] = useState<{symptoms: string[], diagnoses: string[]}>({symptoms: [], diagnoses: []});
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Memuat gambar anatomi
  const frontImage = useRef<HTMLImageElement | null>(null);
  const backImage = useRef<HTMLImageElement | null>(null);
  
  // State untuk mengetahui apakah gambar sudah dimuat
  const [imagesLoaded, setImagesLoaded] = useState({
    front: false,
    back: false
  });
  const [imageLoadError, setImageLoadError] = useState({
    front: false,
    back: false
  });

  useEffect(() => {
    // Inisialisasi gambar dengan path yang benar dan penanganan error
    frontImage.current = new Image();
    frontImage.current.crossOrigin = "anonymous";
    frontImage.current.src = '/assets/images/Anatomy/Skin System/With Contours.png';
    frontImage.current.onload = () => {
      setImagesLoaded(prev => ({ ...prev, front: true }));
      renderCanvas();
    };
    frontImage.current.onerror = (e) => {
      console.error('Failed to load front anatomy image', e);
      setImageLoadError(prev => ({ ...prev, front: true }));
      renderCanvas(); // Re-render to show error message
    };
    
    backImage.current = new Image();
    backImage.current.crossOrigin = "anonymous";
    backImage.current.src = '/assets/images/Anatomy/Skin System/Silhouette.png';
    backImage.current.onload = () => {
      setImagesLoaded(prev => ({ ...prev, back: true }));
      renderCanvas();
    };
    backImage.current.onerror = (e) => {
      console.error('Failed to load back anatomy image', e);
      setImageLoadError(prev => ({ ...prev, back: true }));
      renderCanvas(); // Re-render to show error message
    };
    
    // Event listener untuk resize
    window.addEventListener('resize', renderCanvas);
    return () => {
      window.removeEventListener('resize', renderCanvas);
    };
  }, []);
  
  // Re-render saat anotasi atau tampilan berubah
  useEffect(() => {
    renderCanvas();
  }, [annotations, selectedView]);
  
  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    
    // Set ukuran canvas sesuai container
    const containerRect = container.getBoundingClientRect();
    canvas.width = containerRect.width;
    canvas.height = containerRect.height;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Gambar anatomi yang sedang dipilih
    const currentImage = selectedView === 'front' ? frontImage.current : backImage.current;
    const isCurrentImageLoaded = selectedView === 'front' ? imagesLoaded.front : imagesLoaded.back;
    const hasCurrentImageError = selectedView === 'front' ? imageLoadError.front : imageLoadError.back;
    
    if (hasCurrentImageError) {
      // Tampilkan pesan error jika gambar gagal dimuat
      ctx.fillStyle = '#f8fafc'; // Warna background terang
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = '#ef4444'; // Red-600
      ctx.textAlign = 'center';
      ctx.fillText('Gambar anatomi tidak dapat dimuat', canvas.width / 2, canvas.height / 2 - 10);
      
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#6b7280'; // Gray-500
      ctx.fillText('Silakan periksa koneksi internet atau hubungi administrator', canvas.width / 2, canvas.height / 2 + 20);
    } else if (currentImage && currentImage.complete && isCurrentImageLoaded && currentImage.naturalWidth !== 0) {
      // Gambar dengan proporsi yang benar (hanya jika gambar benar-benar telah dimuat)
      const imgRatio = currentImage.width / currentImage.height;
      const canvasRatio = canvas.width / canvas.height;
      
      let drawWidth, drawHeight, offsetX = 0, offsetY = 0;
      
      if (canvasRatio > imgRatio) {
        // Canvas lebih lebar dari gambar
        drawHeight = canvas.height;
        drawWidth = drawHeight * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
      } else {
        // Canvas lebih tinggi dari gambar
        drawWidth = canvas.width;
        drawHeight = drawWidth / imgRatio;
        offsetY = (canvas.height - drawHeight) / 2;
      }
      
      // Draw the anatomy image
      ctx.drawImage(currentImage, offsetX, offsetY, drawWidth, drawHeight);
      
      // Draw interactive body parts
      const relevantBodyParts = BODY_PARTS.filter(part => part.regions[selectedView] && part.regions[selectedView]!.length > 0);
      
      relevantBodyParts.forEach(bodyPart => {
        const regions = bodyPart.regions[selectedView]!;
        
        regions.forEach(region => {
          ctx.save();
          
          // Visual indicator for the region based on shape
          if (region.shape === 'circle') {
            const [centerX, centerY, radius] = region.coordinates;
            const x = (centerX * drawWidth) + offsetX;
            const y = (centerY * drawHeight) + offsetY;
            const adjustedRadius = radius * Math.min(drawWidth, drawHeight);
            
            ctx.beginPath();
            ctx.arc(x, y, adjustedRadius, 0, Math.PI * 2);
            
            // Different styles for hovered, selected, or normal state
            if (hoveredBodyPart && hoveredBodyPart.id === bodyPart.id) {
              ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'; // Red with transparency
              ctx.fill();
              ctx.lineWidth = 2;
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
              ctx.setLineDash([3, 3]);
              ctx.stroke();
            } else if (selectedBodyPart && selectedBodyPart.id === bodyPart.id) {
              ctx.fillStyle = 'rgba(249, 115, 22, 0.2)'; // Orange with transparency
              ctx.fill();
              ctx.lineWidth = 2;
              ctx.strokeStyle = 'rgba(249, 115, 22, 0.8)';
              ctx.stroke();
            } else {
              // Just a subtle indicator for clickable regions
              ctx.lineWidth = 1;
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
              ctx.stroke();
            }
          } else if (region.shape === 'rectangle') {
            const [rectX, rectY, width, height] = region.coordinates;
            const x = (rectX * drawWidth) + offsetX;
            const y = (rectY * drawHeight) + offsetY;
            const adjustedWidth = width * drawWidth;
            const adjustedHeight = height * drawHeight;
            
            // Different styles for hovered, selected, or normal state
            if (hoveredBodyPart && hoveredBodyPart.id === bodyPart.id) {
              ctx.fillStyle = 'rgba(239, 68, 68, 0.2)'; // Red with transparency
              ctx.fillRect(x, y, adjustedWidth, adjustedHeight);
              ctx.lineWidth = 2;
              ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
              ctx.setLineDash([3, 3]);
              ctx.strokeRect(x, y, adjustedWidth, adjustedHeight);
            } else if (selectedBodyPart && selectedBodyPart.id === bodyPart.id) {
              ctx.fillStyle = 'rgba(249, 115, 22, 0.2)'; // Orange with transparency
              ctx.fillRect(x, y, adjustedWidth, adjustedHeight);
              ctx.lineWidth = 2;
              ctx.strokeStyle = 'rgba(249, 115, 22, 0.8)';
              ctx.strokeRect(x, y, adjustedWidth, adjustedHeight);
            } else {
              // Just a subtle indicator for clickable regions
              ctx.lineWidth = 1;
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
              ctx.strokeRect(x, y, adjustedWidth, adjustedHeight);
            }
          }
          
          ctx.restore();
        });
      });
      
      // Draw annotations on top of everything
      annotations.filter(a => a.type).forEach(annotation => {
        const x = (annotation.x * drawWidth) + offsetX;
        const y = (annotation.y * drawHeight) + offsetY;
        const radius = annotation.radius || 10;
        
        // Draw annotation circle
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = getAnnotationColor(annotation.type, annotation.status);
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Draw selection indicator if this annotation is selected
        if (selectedAnnotation && selectedAnnotation.id === annotation.id) {
          ctx.beginPath();
          ctx.arc(x, y, radius + 4, 0, Math.PI * 2);
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 2]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });
    } else {
      // Tampilkan loading message jika gambar belum dimuat
      ctx.fillStyle = '#f8fafc'; // Light background
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.font = '16px sans-serif';
      ctx.fillStyle = '#6b7280'; // Gray-500
      ctx.textAlign = 'center';
      ctx.fillText('Memuat gambar anatomi...', canvas.width / 2, canvas.height / 2);
    }
  };
  
  // Handler for canvas hover (for identifying body parts)
  const handleCanvasHover = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate normalized coordinates
    const currentImage = selectedView === 'front' ? frontImage.current : backImage.current;
    
    if (currentImage && currentImage.complete && currentImage.naturalWidth !== 0) {
      const imgRatio = currentImage.width / currentImage.height;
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
      
      // Normalize coordinates (0-1 range)
      const normalizedX = (x - offsetX) / drawWidth;
      const normalizedY = (y - offsetY) / drawHeight;
      
      // Check if hover is within image bounds
      if (normalizedX >= 0 && normalizedX <= 1 && normalizedY >= 0 && normalizedY <= 1) {
        // Find the body part at this position
        let found = false;
        
        for (const bodyPart of BODY_PARTS) {
          const regions = bodyPart.regions[selectedView];
          if (!regions) continue;
          
          for (const region of regions) {
            if (isPointInRegion(normalizedX, normalizedY, region)) {
              if (hoveredBodyPart?.id !== bodyPart.id) {
                setHoveredBodyPart(bodyPart);
                canvas.style.cursor = 'pointer';
              }
              found = true;
              break;
            }
          }
          
          if (found) break;
        }
        
        if (!found) {
          setHoveredBodyPart(null);
          canvas.style.cursor = 'default';
        }
      } else {
        setHoveredBodyPart(null);
        canvas.style.cursor = 'default';
      }
    }
  };
  
  // Handler when mouse leaves the canvas
  const handleCanvasLeave = () => {
    setHoveredBodyPart(null);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = 'default';
    }
  };

  // Handler for selecting a symptom or diagnosis
  const handleSelectSymptomOrDiagnosis = (item: string, type: 'symptoms' | 'diagnoses') => {
    setSelectedBodyPartData(prev => {
      // Check if the item is already selected
      if (prev[type].includes(item)) {
        // Remove it from the selection
        return {
          ...prev,
          [type]: prev[type].filter(i => i !== item)
        };
      } else {
        // Add it to the selection
        return {
          ...prev,
          [type]: [...prev[type], item]
        };
      }
    });
  };
  
  // Handler for saving selected body part data
  const handleSaveBodyPartData = () => {
    if (!selectedBodyPart) return;
    
    // Here you would typically save to a database or call an API
    // For now, we'll just log the data and close the dialog
    console.log('Saving data for body part:', selectedBodyPart.name);
    console.log('Selected symptoms:', selectedBodyPartData.symptoms);
    console.log('Selected diagnoses:', selectedBodyPartData.diagnoses);
    
    // If you have onAnnotationAdd callback, you could use it to save this data
    if (onAnnotationAdd) {
      // Convert body part selection to annotation format
      const newAnnotation: Omit<AnatomyAnnotation, 'id'> = {
        x: 0.5, // Default position - these would come from the actual click position
        y: 0.5,
        radius: 10,
        type: 'pain', // Default type
        description: `${selectedBodyPart.nameId}: ${selectedBodyPartData.symptoms.join(', ')}`,
        date: new Date().toISOString(),
        doctor: 'Dr. Aktif', // This would come from a prop or context
        status: 'active',
        notes: JSON.stringify({
          bodyPart: selectedBodyPart.id,
          symptoms: selectedBodyPartData.symptoms,
          diagnoses: selectedBodyPartData.diagnoses
        })
      };
      
      onAnnotationAdd(newAnnotation);
    }
    
    // Close the dialog and reset state
    setIsBodyPartDialogOpen(false);
    setSelectedBodyPartData({symptoms: [], diagnoses: []});
  };

  // Handler klik pada canvas
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || readOnly) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if user clicked on an annotation
    const currentImage = selectedView === 'front' ? frontImage.current : backImage.current;
    
    if (currentImage && currentImage.complete && currentImage.naturalWidth !== 0) {
      const imgRatio = currentImage.width / currentImage.height;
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
      
      // Normalisasi koordinat untuk disimpan (dalam rentang 0-1)
      const normalizedX = (x - offsetX) / drawWidth;
      const normalizedY = (y - offsetY) / drawHeight;
      
      // Cek apakah klik berada dalam batas gambar
      if (normalizedX >= 0 && normalizedX <= 1 && normalizedY >= 0 && normalizedY <= 1) {
        // First, check if we clicked on a body part
        const clickedBodyPart = getBodyPartForPoint(normalizedX, normalizedY, selectedView);
        
        if (clickedBodyPart) {
          // User clicked on a predefined body part - show the body part dialog
          setSelectedBodyPart(clickedBodyPart);
          setSelectedBodyPartData({symptoms: [], diagnoses: []});
          setIsBodyPartDialogOpen(true);
          // Reset annotation selection
          setSelectedAnnotation(null);
          setIsAddMode(false);
          return;
        }
        
        // If no body part was clicked, check for annotations
        const clickedAnnotation = annotations.find(a => {
          const annotationX = (a.x * drawWidth) + offsetX;
          const annotationY = (a.y * drawHeight) + offsetY;
          const radius = a.radius || 10;
          
          const distance = Math.sqrt(
            Math.pow(x - annotationX, 2) + Math.pow(y - annotationY, 2)
          );
          
          return distance <= radius;
        });
        
        if (clickedAnnotation) {
          setSelectedAnnotation(clickedAnnotation);
          setIsAddMode(false);
          setIsDialogOpen(true);
          // Reset body part selection
          setSelectedBodyPart(null);
        } else {
          // Tambah anotasi baru
          setNewAnnotationPos({ x: normalizedX, y: normalizedY });
          setSelectedAnnotation(null);
          setIsAddMode(true);
          setIsDialogOpen(true);
          // Reset body part selection
          setSelectedBodyPart(null);
        }
      }
    }
  };
  
  return (
    <Card className="border-red-100">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-lg font-bold text-gray-800">
              Viewer Anatomi Pasien
            </CardTitle>
            <CardDescription>
              Klik pada gambar untuk menambahkan atau melihat detail anotasi
            </CardDescription>
          </div>
          {!readOnly && (
            <Button 
              variant="outline"
              className="text-xs h-8 bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
            >
              <FaHistory className="mr-1" /> Riwayat
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row gap-6">
          {/* Panel Anatomi */}
          <div className="flex-1">
            <div className="mb-4 flex justify-between items-center">
              <Tabs value={selectedView} onValueChange={(v) => setSelectedView(v as 'front' | 'back')}>
                <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger 
                  value="front"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                >
                  Tampak Depan
                </TabsTrigger>
                <TabsTrigger 
                  value="back"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                >
                  Tampak Belakang
                </TabsTrigger>
                </TabsList>
              </Tabs>
              
              {selectedBodyPart && (
                <Badge className="bg-gradient-to-r from-red-600 to-orange-500">
                  {selectedBodyPart.nameId}
                </Badge>
              )}
            </div>
              
            <div 
              ref={containerRef}
              className="relative aspect-[3/4] bg-gray-50 rounded-xl overflow-hidden border border-gray-200 shadow-sm"
            >
                <canvas
                  ref={canvasRef}
                  className="w-full h-full"
                  onClick={handleCanvasClick}
                  onMouseMove={handleCanvasHover}
                  onMouseLeave={handleCanvasLeave}
                />
                
                {hoveredBodyPart && (
                  <div className="absolute bottom-2 left-2 bg-white bg-opacity-80 p-2 rounded-md shadow-sm text-sm">
                    <span className="font-medium">{hoveredBodyPart.nameId}</span>
                    <span className="text-gray-500 text-xs ml-1">({hoveredBodyPart.name})</span>
                  </div>
                )}
              </div>
            
            <div className="mt-4">
              <div className="flex justify-between">
                <div className="w-1/2">
                  <div className="text-sm font-medium mb-2">Keterangan:</div>
                  <div className="flex flex-wrap gap-3">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-red-500 mr-1"></div>
                      <span className="text-xs">Cedera</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-blue-500 mr-1"></div>
                      <span className="text-xs">Penanganan</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-purple-500 mr-1"></div>
                      <span className="text-xs">Operasi</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-orange-500 mr-1"></div>
                      <span className="text-xs">Nyeri</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-green-500 mr-1"></div>
                      <span className="text-xs">Sembuh</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="text-sm font-medium mb-2">Petunjuk:</div>
                  <div className="text-xs text-gray-600">
                    Klik pada bagian tubuh untuk melihat detail organ dan mencatat gejala.
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Panel Informasi Anotasi */}
          <div className="w-full md:w-2/5 lg:w-1/3">
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="text-sm font-medium mb-3 flex items-center">
                <FaInfoCircle className="mr-1 text-red-500" /> 
                Informasi Anotasi
              </div>
              
              {annotations.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <div className="mb-2">Belum ada anotasi</div>
                  {!readOnly && (
                    <div className="text-xs">Klik pada gambar untuk menambahkan</div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {annotations.map(annotation => (
                    <div 
                      key={annotation.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-all
                        ${selectedAnnotation?.id === annotation.id 
                          ? 'bg-red-50 border-red-200' 
                          : 'bg-white border-gray-200 hover:border-red-100'
                        }`}
                      onClick={() => {
                        setSelectedAnnotation(annotation);
                        setIsAddMode(false);
                        setIsDialogOpen(true);
                      }}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div className="font-medium">
                          {getAnnotationLabel(annotation.type)}
                        </div>
                        {getStatusBadge(annotation.status)}
                      </div>
                      <div className="text-sm text-gray-600 line-clamp-2 mb-2">
                        {annotation.description}
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <div className="flex items-center">
                          <FaCalendarAlt className="mr-1" />
                          {new Date(annotation.date).toLocaleDateString('id-ID')}
                        </div>
                        {!readOnly && (
                          <div className="text-red-500 hover:underline flex items-center">
                            <FaEdit className="mr-1" /> Edit
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
      
      {/* Dialog untuk detail anotasi */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              {isAddMode ? 'Tambah Anotasi Baru' : `Detail ${getAnnotationLabel(selectedAnnotation?.type || '')}`}
            </DialogTitle>
            <DialogDescription>
              {isAddMode
                ? 'Tambahkan detail untuk anotasi baru pada anatomi pasien'
                : 'Lihat atau edit detail anotasi anatomi pasien'}
            </DialogDescription>
          </DialogHeader>
          
          {selectedAnnotation && !isAddMode && (
            <div className="space-y-4">
              <div>
                <div className="text-sm font-medium mb-1">Deskripsi</div>
                <div className="p-3 bg-gray-50 rounded-lg text-gray-700">
                  {selectedAnnotation.description}
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div>
                  <div className="text-sm font-medium mb-1">Tipe</div>
                  <div className="p-2 bg-gray-50 rounded-lg">{getAnnotationLabel(selectedAnnotation.type)}</div>
                </div>
                <div>
                  <div className="text-sm font-medium mb-1">Status</div>
                  <div>{getStatusBadge(selectedAnnotation.status)}</div>
                </div>
              </div>
              
              {/* Dummy Images */}
              <div>
                <div className="text-sm font-medium mb-1">Foto/Dokumentasi</div>
                <div className="grid grid-cols-3 gap-2">
                  {selectedAnnotation.type === 'injury' && (
                    <>
                      <div className="aspect-square bg-gray-200 rounded-md overflow-hidden">
                        <img src="/assets/images/Anatomy/Skin System/With Contours.png" className="w-full h-full object-cover" />
                      </div>
                      <div className="aspect-square bg-gray-200 rounded-md overflow-hidden">
                        <img src="/assets/images/Anatomy/Muscular system/Muscular System.png" className="w-full h-full object-cover" />
                      </div>
                    </>
                  )}
                  {selectedAnnotation.type === 'surgery' && (
                    <div className="aspect-square bg-gray-200 rounded-md overflow-hidden">
                      <img src="/assets/images/Anatomy/Skeletal System/Skeleton.png" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium mb-1">Tanggal</div>
                  <div className="p-2 bg-gray-50 rounded-lg">{new Date(selectedAnnotation.date).toLocaleDateString('id-ID')}</div>
                </div>
                <div>
                  <div className="text-sm font-medium mb-1">Dokter</div>
                  <div className="p-2 bg-gray-50 rounded-lg">{selectedAnnotation.doctor}</div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-between">
            <div>
              {!isAddMode && !readOnly && (
                <Button variant="destructive" size="sm">
                  Hapus Anotasi
                </Button>
              )}
            </div>
            <div className="space-x-2">
              <Button 
                variant="outline" 
                onClick={() => setIsDialogOpen(false)}
              >
                {isAddMode ? 'Batal' : 'Tutup'}
              </Button>
              {!readOnly && (
                <Button className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600">
                  {isAddMode ? 'Simpan Anotasi' : 'Edit Anotasi'}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Dialog for body part information and data selection */}
      <Dialog open={isBodyPartDialogOpen} onOpenChange={setIsBodyPartDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <span className="mr-2">{selectedBodyPart?.nameId}</span>
              <Badge className="bg-gradient-to-r from-red-600 to-orange-500">{selectedBodyPart?.name}</Badge>
            </DialogTitle>
            <DialogDescription>
              {selectedBodyPart?.descriptionId}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {selectedBodyPart?.relatedSymptoms && selectedBodyPart.relatedSymptoms.length > 0 && (
              <div>
                <div className="flex items-center text-sm font-medium mb-2">
                  <FaExclamationTriangle className="text-amber-500 mr-1" /> Gejala Umum
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedBodyPart.relatedSymptoms.map((symptom, idx) => (
                    <Badge 
                      key={idx}
                      className={`cursor-pointer ${selectedBodyPartData.symptoms.includes(symptom) 
                        ? 'bg-red-100 text-red-600 border border-red-200' 
                        : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-red-50 hover:text-red-500 hover:border-red-200'}`}
                      onClick={() => handleSelectSymptomOrDiagnosis(symptom, 'symptoms')}
                    >
                      {symptom}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {selectedBodyPart?.relatedDiagnoses && selectedBodyPart.relatedDiagnoses.length > 0 && (
              <div>
                <div className="flex items-center text-sm font-medium mb-2">
                  <FaInfoCircle className="text-blue-500 mr-1" /> Kemungkinan Diagnosis
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedBodyPart.relatedDiagnoses.map((diagnosis, idx) => (
                    <Badge 
                      key={idx}
                      className={`cursor-pointer ${selectedBodyPartData.diagnoses.includes(diagnosis) 
                        ? 'bg-orange-100 text-orange-600 border border-orange-200' 
                        : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-orange-50 hover:text-orange-500 hover:border-orange-200'}`}
                      onClick={() => handleSelectSymptomOrDiagnosis(diagnosis, 'diagnoses')}
                    >
                      {diagnosis}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            <div>
              <div className="text-sm font-medium mb-2">Pilihan Anda</div>
              <div className="p-3 bg-gray-50 rounded-lg">
                {selectedBodyPartData.symptoms.length === 0 && selectedBodyPartData.diagnoses.length === 0 ? (
                  <div className="text-sm text-gray-500 text-center py-2">
                    Klik pada gejala atau diagnosis di atas untuk menambahkan
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedBodyPartData.symptoms.length > 0 && (
                      <div>
                        <div className="text-xs font-medium text-gray-500 mb-1">Gejala:</div>
                        <div className="flex flex-wrap gap-1">
                          {selectedBodyPartData.symptoms.map((symptom, idx) => (
                            <Badge key={idx} className="bg-red-100 text-red-600 text-xs">{symptom}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {selectedBodyPartData.diagnoses.length > 0 && (
                      <div>
                        <div className="text-xs font-medium text-gray-500 mb-1">Diagnosis:</div>
                        <div className="flex flex-wrap gap-1">
                          {selectedBodyPartData.diagnoses.map((diagnosis, idx) => (
                            <Badge key={idx} className="bg-orange-100 text-orange-600 text-xs">{diagnosis}</Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsBodyPartDialogOpen(false)}
            >
              Batal
            </Button>
            <Button 
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
              onClick={handleSaveBodyPartData}
              disabled={selectedBodyPartData.symptoms.length === 0 && selectedBodyPartData.diagnoses.length === 0}
            >
              Simpan Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default AnatomyViewer;
