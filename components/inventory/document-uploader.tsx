import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  FaFilePdf, 
  FaFileImage, 
  FaFileAlt, 
  FaFileWord, 
  FaFileExcel, 
  FaTrash, 
  FaPlus, 
  FaSpinner, 
  FaPaperclip, 
  FaDownload, 
  FaEye,
  FaTags,
  FaEdit,
  FaExclamationTriangle,
  FaCheck
} from 'react-icons/fa';
import { useToast } from '@/components/ui/use-toast';
import { nanoid } from 'nanoid';
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DocumentCategory } from '@/types/Document';
import { validateFile, SUPPORTED_FILE_TYPES, MAX_FILE_SIZE, uploadDocuments, deleteDocument } from '@/utils/document-utils';

// Kategori dokumen untuk UI
const DOCUMENT_CATEGORIES = [
  { value: 'invoice', label: 'Faktur', description: 'Nota atau faktur pembelian' },
  { value: 'delivery-note', label: 'Surat Jalan', description: 'Dokumen pengiriman barang' },
  { value: 'quality-check', label: 'Laporan QC', description: 'Laporan pemeriksaan kualitas' },
  { value: 'product-specification', label: 'Spesifikasi Produk', description: 'Detail spesifikasi produk' },
  { value: 'certificate', label: 'Sertifikat', description: 'Sertifikat atau dokumen lisensi' },
  { value: 'other', label: 'Lainnya', description: 'Dokumen lain yang tidak masuk kategori di atas' },
];

/**
 * Interface untuk dokumen yang diunggah (kompatibel dengan tipe Document dari API)
 */
export interface UploadedDocument {
  id: string;                  // ID unik dokumen
  file?: File;                 // File dokumen (opsional, tidak ada untuk dokumen server)
  name: string;                // Nama file
  type: string;                // Tipe MIME
  size: number;                // Ukuran dalam bytes
  uploadDate?: Date;           // Tanggal unggah
  url: string;                 // URL untuk akses dokumen
  preview?: string;            // URL preview (untuk gambar)
  thumbnailUrl?: string;       // URL thumbnail (untuk dokumen)
  category?: DocumentCategory; // Kategori dokumen
  description?: string;        // Deskripsi dokumen
  tags?: string[];             // Tag/label untuk pencarian
  isUploaded?: boolean;        // Sudah diunggah ke server
  isUploading?: boolean;       // Sedang dalam proses unggah
  uploadProgress?: number;     // Persentase kemajuan unggah (0-100)
  receiptId?: string;          // ID penerimaan terkait
  returnId?: string;           // ID pengembalian terkait
  // Fields untuk kompatibilitas dengan Document API
  filename?: string;
  originalName?: string;
  fileType?: string;
  path?: string;
  tenantId?: string;
  isFromMock?: boolean;
}

// Props for DocumentUploader component
interface DocumentUploaderProps {
  documents: UploadedDocument[];
  onAddDocuments: (docs: UploadedDocument[]) => void;
  onRemoveDocument: (id: string) => void;
}

export default function DocumentUploader(props: DocumentUploaderProps) {
  const { documents, onAddDocuments, onRemoveDocument } = props;
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // States
  const [dragActive, setDragActive] = useState(false);
  const [documentCategory, setDocumentCategory] = useState<DocumentCategory>('delivery-note');
  const [documentDescription, setDocumentDescription] = useState('');
  const [documentTags, setDocumentTags] = useState<string[]>([]);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewDocument, setPreviewDocument] = useState<UploadedDocument | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Generate thumbnail atau preview untuk file
  const generatePreview = (file: File): string | null => {
    if (file.type.startsWith('image/')) {
      return URL.createObjectURL(file);
    }
    return null;
  };

  // Validasi dan proses file yang diupload
  const processFiles = async (files: FileList) => {
    if (files.length === 0) return;
    
    setIsUploading(true);
    const validFiles: File[] = [];
    const localPreviewDocs: UploadedDocument[] = [];
    
    // Tentukan kategori yang paling sesuai berdasarkan dokumen pertama
    const firstFileName = files[0]?.name?.toLowerCase() || '';
    let suggestedCategory: DocumentCategory = documentCategory;
    
    // Deteksi kategori otomatis
    if (firstFileName.includes('faktur') || firstFileName.includes('invoice')) {
      suggestedCategory = 'invoice';
    } else if (firstFileName.includes('jalan') || firstFileName.includes('delivery')) {
      suggestedCategory = 'delivery-note';
    } else if (firstFileName.includes('qc') || firstFileName.includes('quality')) {
      suggestedCategory = 'quality-check';
    } else if (firstFileName.includes('spec') || firstFileName.includes('spesifikasi')) {
      suggestedCategory = 'product-specification';
    } else if (firstFileName.includes('cert') || firstFileName.includes('sertifikat')) {
      suggestedCategory = 'certificate';
    }
    
    // Generate tags dari nama file pertama
    const autoTags = firstFileName
      .split(/[\s,-_.]+/)
      .filter(word => word.length > 3)
      .slice(0, 3);
    
    // Gabungkan tags manual dan otomatis
    const combinedTags = [...new Set([...documentTags, ...autoTags])];
    
    // Proses setiap file
    Array.from(files).forEach(file => {
      const validation = validateFile(file);
      if (validation.valid) {
        validFiles.push(file);
        const preview = generatePreview(file);
        localPreviewDocs.push({
          id: nanoid(),
          file,
          name: file.name,
          type: file.type,
          size: file.size,
          url: preview || '',
          preview: preview,
          category: suggestedCategory,
          description: documentDescription,
          isUploading: true,
          uploadProgress: 0,
          uploadDate: new Date(),
          tags: combinedTags
        });
      } else {
        // Tampilkan toast error untuk file yang tidak valid
        toast({
          title: `File tidak valid: ${file.name}`,
          description: validation.reason,
          variant: "destructive",
        });
      }
    });
    
    if (validFiles.length === 0) {
      setIsUploading(false);
      return;
    }
    
    // Tambahkan dokumen ke state (menunjukkan progres upload)
    onAddDocuments(localPreviewDocs);
    
    try {
      // Upload dokumen ke server
      const uploadedDocs = await uploadDocuments(validFiles, {
        category: suggestedCategory,
        description: documentDescription,
        tags: combinedTags
      });
      
      // Update dokumen dengan data dari server
      const updatedLocalDocs = localPreviewDocs.map(localDoc => {
        const serverDoc = uploadedDocs.find(doc => 
          doc.originalName === localDoc.name || 
          doc.filename === localDoc.name
        );
        
        if (serverDoc) {
          return {
            ...localDoc,
            ...serverDoc,
            isUploading: false,
            uploadProgress: 100,
            isUploaded: true
          };
        }
        
        // Jika tidak ada dokumen server yang cocok, tandai sebagai gagal
        return {
          ...localDoc,
          isUploading: false,
          uploadProgress: 0,
          isUploaded: false
        };
      });
      
      // Update dokumen di state
      onAddDocuments(updatedLocalDocs);
      
      // Reset form
      setDocumentDescription('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      // Tampilkan toast sukses
      toast({
        title: "Dokumen berhasil diunggah",
        description: `${validFiles.length} dokumen telah berhasil diunggah.`,
        variant: "default",
      });
    } catch (error) {
      console.error('Error uploading documents:', error);
      
      // Update dokumen sebagai gagal
      const failedDocs = localPreviewDocs.map(doc => ({
        ...doc,
        isUploading: false,
        uploadProgress: 0,
        isUploaded: false
      }));
      
      // Update dokumen di state
      onAddDocuments(failedDocs);
      
      // Tampilkan toast error
      toast({
        title: "Gagal mengunggah dokumen",
        description: "Terjadi kesalahan saat mengunggah dokumen. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Handle file upload from input
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  // Handle drag events
  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  // Handle drop event
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  // Format file size helper
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get file icon based on type
  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return <FaFilePdf className="h-10 w-10" />;
    if (fileType.includes('image')) return <FaFileImage className="h-10 w-10" />;
    if (fileType.includes('word')) return <FaFileWord className="h-10 w-10" />;
    if (fileType.includes('excel') || fileType.includes('sheet')) return <FaFileExcel className="h-10 w-10" />;
    return <FaFileAlt className="h-10 w-10" />;
  };

  // Get document category label
  const getDocumentCategoryLabel = (category?: DocumentCategory): string => {
    return DOCUMENT_CATEGORIES.find(c => c.value === category)?.label || 'Lainnya';
  };

  // Handle document removal - with server integration
  const handleRemoveDocumentServer = async (id: string) => {
    try {
      // Cari dokumen dari state
      const docToRemove = documents.find(doc => doc.id === id);
      if (!docToRemove) return;
      
      // Konfirmasi penghapusan jika sudah terupload
      if (docToRemove.isUploaded) {
        const deleteResponse = await deleteDocument(id);
        
        if (!deleteResponse.success) {
          toast({
            title: "Gagal menghapus dokumen",
            description: deleteResponse.message || "Terjadi kesalahan saat menghapus dokumen.",
            variant: "destructive",
          });
          return;
        }
      }
      
      // Panggil callback untuk menghapus dari state
      onRemoveDocument(id);
      
      // Tampilkan toast sukses
      toast({
        title: "Dokumen dihapus",
        description: "Dokumen berhasil dihapus.",
        variant: "default",
      });
    } catch (error) {
      console.error('Error removing document:', error);
      
      // Tampilkan toast error
      toast({
        title: "Gagal menghapus dokumen",
        description: "Terjadi kesalahan saat menghapus dokumen.",
        variant: "destructive",
      });
    }
  };

  // Show preview of document
  const handleShowPreview = (document: UploadedDocument) => {
    setPreviewDocument(document);
    setShowPreviewModal(true);
  };

  return (
    <div className="space-y-4">
      <Card className="border-red-100 shadow-sm">
        <CardContent className="p-4">
          {/* Document form */}
          <div className="mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="document-category">Kategori Dokumen</Label>
                <select
                  id="document-category"
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm ring-offset-background"
                  value={documentCategory}
                  onChange={(e) => setDocumentCategory(e.target.value as DocumentCategory)}
                >
                  {DOCUMENT_CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">{DOCUMENT_CATEGORIES.find(c => c.value === documentCategory)?.description}</p>
              </div>
              <div>
                <Label htmlFor="document-description">Deskripsi</Label>
                <Input
                  id="document-description"
                  placeholder="Tambahkan deskripsi untuk dokumen ini"
                  value={documentDescription}
                  onChange={(e) => setDocumentDescription(e.target.value)}
                />
              </div>
            </div>
          </div>
          
          {/* Upload area */}
          <div 
            className={`border-2 border-dashed p-6 rounded-md text-center ${dragActive ? 'border-red-600 bg-red-50' : 'border-gray-300'}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <FaPaperclip className="h-8 w-8 text-red-500 mb-2" />
              <h3 className="text-sm font-medium">Tarik dan lepas dokumen di sini</h3>
              <p className="text-xs text-gray-500">
                atau{" "}
                <Button 
                  variant="link" 
                  className="text-red-600 p-0 h-auto text-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  pilih file
                </Button>
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Maksimal 5MB (PDF, JPG, PNG, DOC, XLS)
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileUpload}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
              />
            </div>
          </div>

          {/* Document list */}
          {documents.length > 0 && (
            <div className="mt-6 space-y-2">
              <h3 className="text-sm font-medium text-gray-700">Dokumen Terunggah</h3>
              <div className="divide-y divide-gray-200 border rounded-md">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-3 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getFileIcon(doc.type || doc.fileType || '')}
                      <div>
                        <h4 className="text-sm font-medium">{doc.name || doc.originalName}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs text-gray-500">{formatFileSize(doc.size)}</span>
                          <Badge variant="outline" className="text-xs">
                            {getDocumentCategoryLabel(doc.category)}
                          </Badge>
                          {doc.tags && doc.tags.length > 0 && (
                            <div className="flex items-center space-x-1">
                              <FaTags className="h-3 w-3 text-gray-400" />
                              <span className="text-xs text-gray-500">
                                {doc.tags.slice(0, 2).join(', ')}
                                {doc.tags.length > 2 && ` +${doc.tags.length - 2}`}
                              </span>
                            </div>
                          )}
                        </div>
                        {doc.isUploading && (
                          <div className="mt-1 w-full max-w-xs">
                            <Progress value={doc.uploadProgress} className="h-1 bg-gray-100" indicatorClassName="bg-red-500" />
                          </div>
                        )}
                        {doc.description && (
                          <p className="text-xs text-gray-500 mt-1 max-w-md line-clamp-1">{doc.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {doc.isUploading ? (
                        <div className="flex items-center text-amber-500">
                          <FaSpinner className="h-4 w-4 animate-spin mr-2" />
                          <span className="text-xs">Sedang diunggah...</span>
                        </div>
                      ) : doc.isUploaded ? (
                        <div className="flex items-center text-green-500 mr-2">
                          <FaCheck className="h-3 w-3 mr-1" />
                          <span className="text-xs">Terunggah</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-red-500 mr-2">
                          <FaExclamationTriangle className="h-3 w-3 mr-1" />
                          <span className="text-xs">Gagal</span>
                        </div>
                      )}
                      {(doc.preview || doc.url) && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleShowPreview(doc)}
                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                disabled={doc.isUploading}
                              >
                                <FaEye className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Lihat Dokumen</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveDocumentServer(doc.id)}
                              className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                              disabled={doc.isUploading}
                            >
                              <FaTrash className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Hapus Dokumen</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Image Preview Modal */}
      <Dialog open={showPreviewModal} onOpenChange={setShowPreviewModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Preview Dokumen</DialogTitle>
            <DialogDescription>
              {previewDocument?.name || previewDocument?.originalName} ({formatFileSize(previewDocument?.size || 0)})
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center p-4 bg-gray-50 rounded-md">
            {previewDocument?.preview && (
              <img
                src={previewDocument.preview}
                alt={previewDocument.name || previewDocument.originalName || ''}
                className="max-h-[60vh] object-contain"
              />
            )}
            {!previewDocument?.preview && previewDocument?.thumbnailUrl && (
              <img
                src={previewDocument.thumbnailUrl}
                alt={previewDocument.name || previewDocument.originalName || ''}
                className="max-h-[60vh] object-contain"
              />
            )}
            {!previewDocument?.preview && !previewDocument?.thumbnailUrl && (
              <div className="flex flex-col items-center justify-center p-8 text-gray-500">
                {getFileIcon(previewDocument?.type || previewDocument?.fileType || '')}
                <p className="mt-4">Tidak ada preview untuk dokumen ini</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreviewModal(false)}>
              Tutup
            </Button>
            {previewDocument?.url && (
              <Button 
                variant="default" 
                className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600"
                onClick={() => window.open(previewDocument.url, '_blank')}
              >
                <FaDownload className="mr-2 h-4 w-4" /> Download
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
