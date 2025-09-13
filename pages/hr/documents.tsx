import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import { 
  FaFileAlt, FaUpload, FaDownload, FaEye, FaEdit, FaTrash,
  FaFolder, FaSearch, FaFilter, FaPlus, FaCalendarAlt,
  FaUser, FaFileContract, FaIdCard, FaCertificate,
  FaExclamationTriangle, FaCheckCircle, FaClock
} from 'react-icons/fa';
import FarmanesiaDashboardLayout from '@/components/layouts/farmanesia-dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface HRDocument {
  id: string;
  employeeId: string;
  employeeName: string;
  documentType: 'contract' | 'id_card' | 'certificate' | 'performance_review' | 'warning_letter' | 'resignation' | 'other';
  title: string;
  description: string;
  fileName: string;
  fileSize: number;
  uploadDate: string;
  expiryDate?: string;
  status: 'active' | 'expired' | 'pending_renewal' | 'archived';
  uploadedBy: string;
  category: string;
  isConfidential: boolean;
}

interface DocumentTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  fileName: string;
  category: string;
  createdDate: string;
  lastModified: string;
}

const DocumentManagement: NextPage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<HRDocument[]>([]);
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [activeTab, setActiveTab] = useState('documents');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Check authentication and role-based access
  useEffect(() => {
    if (status === 'loading') {
      setLoading(true);
      return;
    }

    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER'];
    
    if (session?.user?.role && allowedRoles.includes(session.user.role)) {
      setLoading(false);
      loadDocumentData();
    } else {
      router.push('/dashboard');
    }
  }, [session, status, router]);

  const loadDocumentData = () => {
    // Mock HR documents
    const mockDocuments: HRDocument[] = [
      {
        id: '1',
        employeeId: 'EMP001',
        employeeName: 'Dr. Sarah Johnson',
        documentType: 'contract',
        title: 'Kontrak Kerja Apoteker Senior',
        description: 'Kontrak kerja periode 2023-2025',
        fileName: 'kontrak_sarah_johnson_2023.pdf',
        fileSize: 2048576,
        uploadDate: '2023-01-15',
        expiryDate: '2025-01-15',
        status: 'active',
        uploadedBy: 'HR Manager',
        category: 'Kontrak',
        isConfidential: true
      },
      {
        id: '2',
        employeeId: 'EMP002',
        employeeName: 'Ahmad Rizki',
        documentType: 'certificate',
        title: 'Sertifikat Pelatihan Customer Service',
        description: 'Sertifikat pelatihan customer service excellence',
        fileName: 'sertifikat_ahmad_cs_2024.pdf',
        fileSize: 1024000,
        uploadDate: '2024-06-20',
        expiryDate: '2026-06-20',
        status: 'active',
        uploadedBy: 'Training Manager',
        category: 'Sertifikat',
        isConfidential: false
      },
      {
        id: '3',
        employeeId: 'EMP003',
        employeeName: 'Siti Nurhaliza',
        documentType: 'id_card',
        title: 'Kartu Identitas Karyawan',
        description: 'ID Card karyawan dengan foto dan informasi dasar',
        fileName: 'id_card_siti_nurhaliza.pdf',
        fileSize: 512000,
        uploadDate: '2022-11-10',
        expiryDate: '2024-11-10',
        status: 'pending_renewal',
        uploadedBy: 'HR Admin',
        category: 'Identitas',
        isConfidential: false
      },
      {
        id: '4',
        employeeId: 'EMP004',
        employeeName: 'Dr. Budi Santoso',
        documentType: 'performance_review',
        title: 'Performance Review Q2 2024',
        description: 'Evaluasi kinerja triwulan kedua 2024',
        fileName: 'performance_budi_q2_2024.pdf',
        fileSize: 1536000,
        uploadDate: '2024-07-01',
        status: 'active',
        uploadedBy: 'Kepala Klinik',
        category: 'Evaluasi',
        isConfidential: true
      },
      {
        id: '5',
        employeeId: 'EMP005',
        employeeName: 'Maya Indira',
        documentType: 'warning_letter',
        title: 'Surat Peringatan Pertama',
        description: 'SP1 terkait keterlambatan berulang',
        fileName: 'sp1_maya_indira_2024.pdf',
        fileSize: 768000,
        uploadDate: '2024-03-15',
        status: 'active',
        uploadedBy: 'HR Manager',
        category: 'Disiplin',
        isConfidential: true
      }
    ];

    // Mock document templates
    const mockTemplates: DocumentTemplate[] = [
      {
        id: '1',
        name: 'Template Kontrak Kerja',
        type: 'contract',
        description: 'Template standar untuk kontrak kerja karyawan baru',
        fileName: 'template_kontrak_kerja.docx',
        category: 'Kontrak',
        createdDate: '2023-01-01',
        lastModified: '2024-01-15'
      },
      {
        id: '2',
        name: 'Template Surat Peringatan',
        type: 'warning_letter',
        description: 'Template untuk surat peringatan (SP1, SP2, SP3)',
        fileName: 'template_surat_peringatan.docx',
        category: 'Disiplin',
        createdDate: '2023-02-01',
        lastModified: '2024-02-10'
      },
      {
        id: '3',
        name: 'Template Performance Review',
        type: 'performance_review',
        description: 'Template evaluasi kinerja karyawan',
        fileName: 'template_performance_review.docx',
        category: 'Evaluasi',
        createdDate: '2023-03-01',
        lastModified: '2024-03-05'
      },
      {
        id: '4',
        name: 'Template Surat Resign',
        type: 'resignation',
        description: 'Template surat pengunduran diri karyawan',
        fileName: 'template_surat_resign.docx',
        category: 'Resign',
        createdDate: '2023-04-01',
        lastModified: '2024-04-01'
      }
    ];

    setDocuments(mockDocuments);
    setTemplates(mockTemplates);
  };

  const getDocumentTypeIcon = (type: string) => {
    switch (type) {
      case 'contract':
        return <FaFileContract className="text-blue-600" />;
      case 'id_card':
        return <FaIdCard className="text-green-600" />;
      case 'certificate':
        return <FaCertificate className="text-yellow-600" />;
      case 'performance_review':
        return <FaFileAlt className="text-purple-600" />;
      case 'warning_letter':
        return <FaExclamationTriangle className="text-red-600" />;
      case 'resignation':
        return <FaFileAlt className="text-gray-600" />;
      default:
        return <FaFileAlt className="text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Aktif</Badge>;
      case 'expired':
        return <Badge className="bg-red-100 text-red-800 border-red-200">Expired</Badge>;
      case 'pending_renewal':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Perlu Diperbaharui</Badge>;
      case 'archived':
        return <Badge className="bg-gray-100 text-gray-800 border-gray-200">Diarsipkan</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const documentStats = {
    totalDocuments: documents.length,
    activeDocuments: documents.filter(d => d.status === 'active').length,
    expiredDocuments: documents.filter(d => d.status === 'expired').length,
    pendingRenewal: documents.filter(d => d.status === 'pending_renewal').length,
    confidentialDocs: documents.filter(d => d.isConfidential).length,
    totalTemplates: templates.length
  };

  if (loading) {
    return (
      <FarmanesiaDashboardLayout>
        <div className="flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin h-12 w-12 mx-auto border-4 border-red-600 border-t-transparent rounded-full"></div>
            <p className="mt-4 text-gray-700">Loading Document Data...</p>
          </div>
        </div>
      </FarmanesiaDashboardLayout>
    );
  }

  return (
    <FarmanesiaDashboardLayout>
      <Head>
        <title>Document Management | FARMANESIA-EVO</title>
      </Head>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <Card className="border-red-100 bg-white shadow-sm">
          <CardContent className="py-6">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
              <div>
                <div className="flex items-center">
                  <div className="mr-3 h-8 w-8 rounded-full bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center">
                    <FaFileAlt className="text-white text-sm" />
                  </div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-500 text-transparent bg-clip-text">
                    Document Management
                  </h1>
                </div>
                <p className="text-gray-600 mt-1 ml-11">
                  Kelola dokumen HR, kontrak, sertifikat, dan surat menyurat
                </p>
              </div>
              
              <div className="flex space-x-2">
                <Button className="bg-gradient-to-r from-red-600 to-orange-500 text-white hover:from-red-700 hover:to-orange-600">
                  <FaUpload className="mr-2 h-4 w-4" />
                  Upload Document
                </Button>
                <Button variant="outline" className="border-red-200 hover:bg-red-50">
                  <FaPlus className="mr-2 h-4 w-4" />
                  New Template
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Document Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-700">{documentStats.totalDocuments}</div>
              <div className="text-sm text-gray-600">Total Dokumen</div>
            </CardContent>
          </Card>
          <Card className="border-green-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-700">{documentStats.activeDocuments}</div>
              <div className="text-sm text-gray-600">Aktif</div>
            </CardContent>
          </Card>
          <Card className="border-yellow-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-700">{documentStats.pendingRenewal}</div>
              <div className="text-sm text-gray-600">Perlu Renewal</div>
            </CardContent>
          </Card>
          <Card className="border-red-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-red-700">{documentStats.expiredDocuments}</div>
              <div className="text-sm text-gray-600">Expired</div>
            </CardContent>
          </Card>
          <Card className="border-purple-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-700">{documentStats.confidentialDocs}</div>
              <div className="text-sm text-gray-600">Confidential</div>
            </CardContent>
          </Card>
          <Card className="border-blue-100 shadow-sm">
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-700">{documentStats.totalTemplates}</div>
              <div className="text-sm text-gray-600">Templates</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="documents" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 mb-6">
            <TabsTrigger value="documents" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Documents
            </TabsTrigger>
            <TabsTrigger value="templates" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Templates
            </TabsTrigger>
            <TabsTrigger value="archive" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white">
              Archive
            </TabsTrigger>
          </TabsList>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-6">
            {/* Filters */}
            <Card className="border-red-100 shadow-sm">
              <CardContent className="py-4">
                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                  <div className="flex-1">
                    <div className="relative">
                      <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Cari dokumen atau karyawan..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 border-red-200 focus:border-red-400"
                      />
                    </div>
                  </div>
                  
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full md:w-48 border-red-200">
                      <SelectValue placeholder="Semua Tipe" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Tipe</SelectItem>
                      <SelectItem value="contract">Kontrak</SelectItem>
                      <SelectItem value="certificate">Sertifikat</SelectItem>
                      <SelectItem value="id_card">ID Card</SelectItem>
                      <SelectItem value="performance_review">Performance Review</SelectItem>
                      <SelectItem value="warning_letter">Surat Peringatan</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-full md:w-48 border-red-200">
                      <SelectValue placeholder="Semua Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Semua Status</SelectItem>
                      <SelectItem value="active">Aktif</SelectItem>
                      <SelectItem value="pending_renewal">Perlu Renewal</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Documents List */}
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center text-red-700">
                    <FaFolder className="mr-2" />
                    HR Documents ({documents.length})
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {documents.map((doc) => (
                    <div key={doc.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        <div className="flex items-start space-x-4 flex-1">
                          <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center">
                            {getDocumentTypeIcon(doc.documentType)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <h3 className="font-semibold text-gray-900">{doc.title}</h3>
                              {getStatusBadge(doc.status)}
                              {doc.isConfidential && (
                                <Badge variant="outline" className="border-red-200 text-red-700">
                                  Confidential
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center">
                                  <FaUser className="mr-1 h-3 w-3" />
                                  {doc.employeeName}
                                </span>
                                <span>{doc.category}</span>
                                <span>{formatFileSize(doc.fileSize)}</span>
                              </div>
                              <div className="flex items-center space-x-4">
                                <span className="flex items-center">
                                  <FaCalendarAlt className="mr-1 h-3 w-3" />
                                  Upload: {new Date(doc.uploadDate).toLocaleDateString('id-ID')}
                                </span>
                                {doc.expiryDate && (
                                  <span className="flex items-center">
                                    <FaClock className="mr-1 h-3 w-3" />
                                    Expire: {new Date(doc.expiryDate).toLocaleDateString('id-ID')}
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-gray-500">{doc.description}</div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="border-blue-200 hover:bg-blue-50">
                            <FaEye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="border-green-200 hover:bg-green-50">
                            <FaDownload className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="border-yellow-200 hover:bg-yellow-50">
                            <FaEdit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="border-red-200 hover:bg-red-50">
                            <FaTrash className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center text-red-700">
                    <FaFileAlt className="mr-2" />
                    Document Templates ({templates.length})
                  </span>
                  <Button size="sm" className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                    <FaPlus className="mr-2 h-4 w-4" />
                    New Template
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {templates.map((template) => (
                    <Card key={template.id} className="border-gray-200 hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                            <FaFileAlt className="text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1">{template.name}</h3>
                            <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                            <div className="text-xs text-gray-500 space-y-1">
                              <div>Category: {template.category}</div>
                              <div>Modified: {new Date(template.lastModified).toLocaleDateString('id-ID')}</div>
                            </div>
                            <div className="flex space-x-2 mt-3">
                              <Button size="sm" variant="outline" className="text-xs">
                                <FaEye className="mr-1 h-3 w-3" />
                                View
                              </Button>
                              <Button size="sm" variant="outline" className="text-xs">
                                <FaDownload className="mr-1 h-3 w-3" />
                                Download
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Archive Tab */}
          <TabsContent value="archive" className="space-y-6">
            <Card className="border-red-100 shadow-sm">
              <CardContent className="p-8 text-center">
                <FaFolder className="h-16 w-16 mx-auto text-red-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Document Archive</h3>
                <p className="text-gray-600">Fitur arsip dokumen akan segera tersedia</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </FarmanesiaDashboardLayout>
  );
};

export default DocumentManagement;
