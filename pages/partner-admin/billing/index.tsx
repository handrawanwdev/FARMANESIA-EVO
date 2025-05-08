import React, { useState, useEffect, useCallback, ReactElement } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import axios from 'axios';
import Link from 'next/link';
import { FiDownload, FiCheck, FiDollarSign, FiClock, FiAlertTriangle, FiCalendar, FiSearch, FiFilter } from 'react-icons/fi';
import { FaChevronLeft, FaChevronRight, FaTimes, FaCalendarCheck, FaArrowRight, FaStore } from 'react-icons/fa';

// Chakra UI components
import {
  Container, Box, Flex, VStack, Heading, Text, HStack, Button, useToast, 
  useDisclosure, Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter,
  ModalCloseButton, ModalBody, FormControl, FormLabel, NumberInput,
  NumberInputField, NumberInputStepper, NumberIncrementStepper, NumberDecrementStepper,
  Tabs, TabList, Tab, TabPanels, TabPanel, Input, Select, Table, Thead, Tbody, Tr, Th, Td,
  Stack, Skeleton, Badge, Icon, Card, CardBody, CardHeader, SimpleGrid, ButtonGroup, Spinner,
  Stat, StatLabel, StatNumber, StatHelpText, Center, Divider, IconButton, Progress
} from '@chakra-ui/react';

// Import layout and types
import AdminLayout from '../../../components/layouts/AdminLayout';
import type { BillingStats, Invoice, FreeTrialPharmacy, TabType } from './types';

// Page type definition
type NextPageWithLayout = NextPage & {
  getLayout: (page: ReactElement) => ReactElement;
};



// Helper function to format currency as Rupiah
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Component to display status badges with appropriate colors
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  switch (status) {
    case 'paid':
    case 'active':
    case 'converted':
      return (
        <Badge colorScheme="green" display="flex" alignItems="center">
          <Icon as={FiCheck} mr={1} />
          {status === 'paid' ? 'Lunas' : status === 'active' ? 'Aktif' : 'Sudah Berlangganan'}
        </Badge>
      );
    case 'pending':
    case 'expiring':
      return (
        <Badge colorScheme="yellow" display="flex" alignItems="center">
          <Icon as={FiClock} mr={1} />
          {status === 'pending' ? 'Menunggu Pembayaran' : 'Segera Berakhir'}
        </Badge>
      );
    case 'overdue':
    case 'expired':
      return (
        <Badge colorScheme="red" display="flex" alignItems="center">
          <Icon as={FaTimes} mr={1} />
          {status === 'overdue' ? 'Pembayaran Terlambat' : 'Masa Uji Coba Berakhir'}
        </Badge>
      );
    default:
      return (
        <Badge colorScheme="gray">{status}</Badge>
      );
  }
};

// Fallback data to ensure UI works if API fails
const fallbackStats: BillingStats = {
  totalPaid: 25000000,
  countPaid: 120,
  totalPending: 7500000,
  countPending: 30,
  totalOverdue: 2000000,
  countOverdue: 5,
  activeTrials: 45
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-001',
    partnerId: 'PTR-001',
    partnerName: 'Apotek Sehat Jakarta',
    subscriptionPackage: 'Premium',
    amount: 500000,
    status: 'paid',
    createdAt: new Date('2023-01-15'),
    paidAt: new Date('2023-01-16'),
    dueDate: new Date('2023-01-20')
  },
  {
    id: 'INV-002',
    partnerId: 'PTR-002',
    partnerName: 'Apotek Bina Sehat',
    subscriptionPackage: 'Basic',
    amount: 250000,
    status: 'pending',
    createdAt: new Date('2023-01-20'),
    dueDate: new Date('2023-02-01')
  },
  {
    id: 'INV-003',
    partnerId: 'PTR-003',
    partnerName: 'Apotek Sahabat',
    subscriptionPackage: 'Premium',
    amount: 500000,
    status: 'overdue',
    createdAt: new Date('2023-01-05'),
    dueDate: new Date('2023-01-20')
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT-001',
    partnerId: 'PTR-004',
    partnerName: 'Apotek Baru',
    planType: 'Premium',
    startDate: new Date('2023-01-15'),
    endDate: new Date('2023-02-15'),
    daysLeft: 20,
    status: 'active'
  },
  {
    id: 'FT-002',
    partnerId: 'PTR-005',
    partnerName: 'Apotek Keluarga',
    planType: 'Basic',
    startDate: new Date('2023-01-20'),
    endDate: new Date('2023-02-20'),
    daysLeft: 5,
    status: 'expiring'
  },
  {
    id: 'FT-003',
    partnerId: 'PTR-006',
    partnerName: 'Apotek Sentosa',
    planType: 'Premium',
    startDate: new Date('2022-12-15'),
    endDate: new Date('2023-01-15'),
    daysLeft: 0,
    status: 'expired'
  }
];







// Fallback data to ensure UI works if API fails
const fallbackStats: BillingStats = {
  totalPaid: 25000000,
  countPaid: 15,
  totalPending: 5000000,
  countPending: 3,
  totalOverdue: 2000000,
  countOverdue: 2,
  activeTrials: 5
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-001',
    partnerId: 'PRT-001',
    partnerName: 'Apotek Sehat Selalu',
    subscriptionPackage: 'Premium',
    amount: 2500000,
    status: 'paid',
    createdAt: new Date(2023, 5, 15),
    paidAt: new Date(2023, 5, 18),
    dueDate: new Date(2023, 5, 25)
  },
  {
    id: 'INV-002',
    partnerId: 'PRT-002',
    partnerName: 'Apotek Makmur Jaya',
    subscriptionPackage: 'Basic',
    amount: 1500000,
    status: 'pending',
    createdAt: new Date(2023, 6, 1),
    dueDate: new Date(2023, 6, 15)
  },
  {
    id: 'INV-003',
    partnerId: 'PRT-003',
    partnerName: 'Apotek Bersama',
    subscriptionPackage: 'Premium',
    amount: 2500000,
    status: 'overdue',
    createdAt: new Date(2023, 4, 1),
    dueDate: new Date(2023, 4, 15)
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'TRL-001',
    partnerId: 'PRT-004',
    partnerName: 'Apotek Bahagia',
    planType: 'Premium',
    startDate: new Date(2023, 6, 1),
    endDate: new Date(2023, 7, 1),
    daysLeft: 14,
    status: 'active'
  },
  {
    id: 'TRL-002',
    partnerId: 'PRT-005',
    partnerName: 'Apotek Sejahtera',
    planType: 'Basic',
    startDate: new Date(2023, 6, 5),
    endDate: new Date(2023, 7, 5),
    daysLeft: 3,
    status: 'expiring'
  },
  {
    id: 'TRL-003',
    partnerId: 'PRT-006',
    partnerName: 'Apotek Prima',
    planType: 'Premium',
    startDate: new Date(2023, 5, 1),
    endDate: new Date(2023, 6, 1),
    daysLeft: 0,
    status: 'expired'
  }
];

// Items per page for pagination
const ITEMS_PER_PAGE = 10;

// Main BillingPage component
const BillingPage: NextPageWithLayout = () => {
  const router = useRouter();
  const toast = useToast();
  
  // Modal handlers for trial extension
  const { isOpen: isExtendModalOpen, onOpen: onExtendModalOpen, onClose: onExtendModalClose } = useDisclosure();
  
  // State variables
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const [invoices, setInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [freeTrials, setFreeTrials] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('all');
  const [freeTrialSearchTerm, setFreeTrialSearchTerm] = useState('');
  const [freeTrialStatusFilter, setFreeTrialStatusFilter] = useState('all');
  
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [filteredFreeTrials, setFilteredFreeTrials] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  
  const [invoiceCurrentPage, setInvoiceCurrentPage] = useState(1);
  const [freeTrialCurrentPage, setFreeTrialCurrentPage] = useState(1);
  
  const [isStatsLoading, setIsStatsLoading] = useState(false);
  const [isInvoicesLoading, setIsInvoicesLoading] = useState(false);
  const [isFreeTrialsLoading, setIsFreeTrialsLoading] = useState(false);
  
  // Selected trial for extension modal
  const [selectedTrialId, setSelectedTrialId] = useState('');
  const [extensionDays, setExtensionDays] = useState(30);
  
  // Calculate pagination
  const invoiceTotalPages = Math.ceil(filteredInvoices.length / ITEMS_PER_PAGE);
  const freeTrialTotalPages = Math.ceil(filteredFreeTrials.length / ITEMS_PER_PAGE);
  
  // Get paginated data
  const paginatedInvoices = filteredInvoices.slice(
    (invoiceCurrentPage - 1) * ITEMS_PER_PAGE,
    invoiceCurrentPage * ITEMS_PER_PAGE
  );
  
  const paginatedFreeTrials = filteredFreeTrials.slice(
    (freeTrialCurrentPage - 1) * ITEMS_PER_PAGE,
    freeTrialCurrentPage * ITEMS_PER_PAGE
  );

  // Functions to handle API calls
  const fetchStats = async () => {
    setIsStatsLoading(true);
    try {
      const response = await axios.get('/api/billing/stats');
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching billing stats:', error);
      toast({
        title: 'Gagal memuat statistik',
        description: 'Menggunakan data cadangan untuk menampilkan statistik.',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsStatsLoading(false);
    }
  };

  const fetchInvoices = async (page = 1, statusFilter = 'all') => {
    setIsInvoicesLoading(true);
    try {
      const params: Record<string, any> = {
        page,
        pageSize: ITEMS_PER_PAGE,
      };
      
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      const response = await axios.get('/api/billing/invoices', { params });
      if (response.data) {
        setInvoices(response.data);
      }
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast({
        title: 'Gagal memuat tagihan',
        description: 'Menggunakan data cadangan untuk menampilkan tagihan.',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsInvoicesLoading(false);
    }
  };

  const fetchFreeTrialPharmacies = async (page = 1, statusFilter = 'all') => {
    setIsFreeTrialsLoading(true);
    try {
      const params: Record<string, any> = {
        page,
        pageSize: ITEMS_PER_PAGE,
      };
      
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      
      const response = await axios.get('/api/billing/free-trials', { params });
      if (response.data) {
        setFreeTrials(response.data);
      }
    } catch (error) {
      console.error('Error fetching free trial pharmacies:', error);
      toast({
        title: 'Gagal memuat data uji coba',
        description: 'Menggunakan data cadangan untuk menampilkan apotek uji coba.',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };

  // Function to handle paying an invoice
  const payInvoice = async (id: string) => {
    setIsInvoicesLoading(true);
    try {
      const response = await axios.post(`/api/billing/invoices/${id}/pay`);
      toast({
        title: 'Pembayaran Berhasil',
        description: `Tagihan ${id} telah berhasil dibayar.`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      fetchStats();
      fetchInvoices();
    } catch (error) {
      console.error('Error paying invoice:', error);
      toast({
        title: 'Pembayaran Gagal',
        description: 'Terjadi kesalahan saat melakukan pembayaran. Silakan coba lagi.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsInvoicesLoading(false);
    }
  };

  // Function to handle converting trial to paid
  const convertTrialToPaid = async (id: string) => {
    setIsFreeTrialsLoading(true);
    try {
      const response = await axios.post(`/api/billing/free-trials/${id}/convert`);
      toast({
        title: 'Konversi Berhasil',
        description: `Apotek dengan ID ${id} telah berhasil dikonversi ke langganan berbayar.`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      fetchStats();
      fetchFreeTrialPharmacies();
    } catch (error) {
      console.error('Error converting trial:', error);
      toast({
        title: 'Konversi Gagal',
        description: 'Terjadi kesalahan saat mengkonversi uji coba. Silakan coba lagi.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };

  // Function to handle extending trial
  const extendFreeTrial = async (id: string, days: number) => {
    setIsFreeTrialsLoading(true);
    try {
      const response = await axios.post(`/api/billing/free-trials/${id}/extend`, { days });
      toast({
        title: 'Perpanjangan Berhasil',
        description: `Masa uji coba apotek berhasil diperpanjang ${days} hari.`,
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
      fetchStats();
      fetchFreeTrialPharmacies();
    } catch (error) {
      console.error('Error extending trial:', error);
      toast({
        title: 'Perpanjangan Gagal',
        description: 'Terjadi kesalahan saat memperpanjang uji coba. Silakan coba lagi.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };

  const handleOpenExtendModal = (id: string) => {
    setSelectedTrialId(id);
    onExtendModalOpen();
  };

  const handleExtendTrial = () => {
    if (selectedTrialId && extensionDays > 0) {
      extendFreeTrial(selectedTrialId, extensionDays);
      onExtendModalClose();
      setExtensionDays(30); // Reset to default
    }
  };

  // Handle tab change
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    // Reset page when changing tabs
    if (tab === 'paid') {
      setInvoiceCurrentPage(1);
    } else {
      setFreeTrialCurrentPage(1);
    }
  };

  // Handle filter and search for invoices
  const filterInvoices = useCallback(() => {
    const term = invoiceSearchTerm.toLowerCase();
    let filtered = [...invoices];
    
    // Apply search filter
    if (term) {
      filtered = filtered.filter(invoice => 
        invoice.id.toLowerCase().includes(term) || 
        invoice.partnerName.toLowerCase().includes(term)
      );
    }
    
    // Apply status filter
    if (invoiceStatusFilter !== 'all') {
      filtered = filtered.filter(invoice => invoice.status === invoiceStatusFilter);
    }
    
    setFilteredInvoices(filtered);
    setInvoiceCurrentPage(1); // Reset to first page when filtering
  }, [invoices, invoiceSearchTerm, invoiceStatusFilter]);

  // Handle filter and search for free trials
  const filterFreeTrials = useCallback(() => {
    const term = freeTrialSearchTerm.toLowerCase();
    let filtered = [...freeTrials];
    
    // Apply search filter
    if (term) {
      filtered = filtered.filter(pharmacy => 
        pharmacy.id.toLowerCase().includes(term) || 
        pharmacy.partnerName.toLowerCase().includes(term)
      );
    }
    
    // Apply status filter
    if (freeTrialStatusFilter !== 'all') {
      filtered = filtered.filter(pharmacy => pharmacy.status === freeTrialStatusFilter);
    }
    
    setFilteredFreeTrials(filtered);
    setFreeTrialCurrentPage(1); // Reset to first page when filtering
  }, [freeTrials, freeTrialSearchTerm, freeTrialStatusFilter]);

  // Initial data fetch
  useEffect(() => {
    fetchStats();
    fetchInvoices();
    fetchFreeTrialPharmacies();
  }, []);

  // Apply filters whenever search terms or status filters change
  useEffect(() => {
    filterInvoices();
  }, [invoices, invoiceSearchTerm, invoiceStatusFilter, filterInvoices]);

  useEffect(() => {
    filterFreeTrials();
  }, [freeTrials, freeTrialSearchTerm, freeTrialStatusFilter, filterFreeTrials]);

  // Function to clear invoice filters
  const clearInvoiceFilters = () => {
    setInvoiceSearchTerm('');
    setInvoiceStatusFilter('all');
  };

  // Function to clear free trial filters
  const clearFreeTrialFilters = () => {
    setFreeTrialSearchTerm('');
    setFreeTrialStatusFilter('all');
  };

  // View details function
  const viewInvoiceDetails = (id: string) => {
    router.push(`/partner-admin/billing/invoices/${id}`);
  };

  const viewFreeTrialDetails = (id: string) => {
    router.push(`/partner-admin/billing/free-trials/${id}`);
  };

  // Download invoice function
  const downloadInvoice = (id: string) => {
    window.open(`/api/billing/invoices/${id}/download`, '_blank');
  };

  return (
    <Container maxW="container.xl" py={6}>
      <VStack spacing={6} align="stretch">
        <Flex justifyContent="space-between" alignItems="center">
          <Heading as="h1" size="xl" color="red.600">
            Manajemen Penagihan
          </Heading>
        </Flex>

        {/* Billing Stats */}
        <BillingStatsComponent stats={stats} isLoading={isStatsLoading} />

        {/* Tabs */}
        <BillingTabs activeTab={activeTab} onTabChange={handleTabChange} />

        {/* Content based on active tab */}
        <Box pt={4}>
          {activeTab === 'paid' ? (
            <>
              {/* Search and Filter for Invoices */}
              <SearchAndFilter
                searchTerm={invoiceSearchTerm}
                onSearchChange={setInvoiceSearchTerm}
                statusFilter={invoiceStatusFilter}
                onStatusFilterChange={setInvoiceStatusFilter}
                activeTab="paid"
                onClearFilters={clearInvoiceFilters}
              />

              {/* Invoices Table */}
              <InvoicesTable
                invoices={paginatedInvoices}
                loading={isInvoicesLoading}
                onPayInvoice={payInvoice}
                onViewDetails={viewInvoiceDetails}
                onDownload={downloadInvoice}
              />

              {/* Pagination for Invoices */}
              <Pagination
                currentPage={invoiceCurrentPage}
                totalPages={invoiceTotalPages}
                onPageChange={setInvoiceCurrentPage}
              />
            </>
          ) : (
            <>
              {/* Search and Filter for Free Trials */}
              <SearchAndFilter
                searchTerm={freeTrialSearchTerm}
                onSearchChange={setFreeTrialSearchTerm}
                statusFilter={freeTrialStatusFilter}
                onStatusFilterChange={setFreeTrialStatusFilter}
                activeTab="trial"
                onClearFilters={clearFreeTrialFilters}
              />

              {/* Free Trials Table */}
              <FreeTrialsTable
                freeTrials={paginatedFreeTrials}
                loading={isFreeTrialsLoading}
                onConvertTrial={convertTrialToPaid}
                onExtendTrial={handleOpenExtendModal}
                onViewDetails={viewFreeTrialDetails}
              />

              {/* Pagination for Free Trials */}
              <Pagination
                currentPage={freeTrialCurrentPage}
                totalPages={freeTrialTotalPages}
                onPageChange={setFreeTrialCurrentPage}
              />
            </>
          )}
        </Box>
      </VStack>

      {/* Extend Free Trial Modal */}
      <Modal isOpen={isExtendModalOpen} onClose={onExtendModalClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Perpanjang Masa Uji Coba</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <FormControl>
              <FormLabel>Jumlah Hari</FormLabel>
              <NumberInput 
                min={1} 
                max={90} 
                value={extensionDays}
                onChange={(_, value) => setExtensionDays(value)}
              >
                <NumberInputField />
                <NumberInputStepper>
                  <NumberIncrementStepper />
                  <NumberDecrementStepper />
                </NumberInputStepper>
              </NumberInput>
            </FormControl>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="gray" mr={3} onClick={onExtendModalClose}>
              Batal
            </Button>
            <Button 
              bgGradient="linear(to-r, red.600, orange.500)" 
              color="white" 
              _hover={{ bgGradient: "linear(to-r, red.700, orange.600)" }}
              onClick={handleExtendTrial}
            >
              Perpanjang
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-001',
    partnerId: 'PTR-001',
    partnerName: 'Apotek Sehat Sejahtera',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'paid',
    createdAt: new Date('2023-06-01'),
    paidAt: new Date('2023-06-05'),
    dueDate: new Date('2023-06-15'),
  },
  {
    id: 'INV-002',
    partnerId: 'PTR-002',
    partnerName: 'Apotek Keluarga',
    subscriptionPackage: 'Basic',
    amount: 750000,
    status: 'pending',
    createdAt: new Date('2023-06-05'),
    dueDate: new Date('2023-06-20'),
  },
  {
    id: 'INV-003',
    partnerId: 'PTR-003',
    partnerName: 'Apotek Prima',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'overdue',
    createdAt: new Date('2023-05-15'),
    dueDate: new Date('2023-05-30'),
  },
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'TRIAL-001',
    partnerId: 'PTR-004',
    partnerName: 'Apotek Baru Jaya',
    planType: 'Basic',
    startDate: new Date('2023-06-01'),
    endDate: new Date('2023-07-01'),
    daysLeft: 15,
    status: 'active',
  },
  {
    id: 'TRIAL-002',
    partnerId: 'PTR-005',
    partnerName: 'Apotek Cepat Sembuh',
    planType: 'Premium',
    startDate: new Date('2023-05-15'),
    endDate: new Date('2023-06-15'),
    daysLeft: 2,
    status: 'expiring',
  },
  {
    id: 'TRIAL-003',
    partnerId: 'PTR-006',
    partnerName: 'Apotek Sentosa',
    planType: 'Basic',
    startDate: new Date('2023-05-01'),
    endDate: new Date('2023-06-01'),
    daysLeft: 0,
    status: 'expired',
  },
];

// Helper function to format currency
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// StatusBadge component for displaying invoice and free trial status
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  let colorScheme = '';
  let icon = null;
  
  switch (status) {
    case 'paid':
    case 'active':
    case 'converted':
      colorScheme = 'green';
      icon = <FaCheckCircle />;
      break;
    case 'pending':
      colorScheme = 'blue';
      icon = <FaClock />;
      break;
    case 'overdue':
    case 'expired':
      colorScheme = 'red';
      icon = <FaExclamationTriangle />;
      break;
    case 'expiring':
      colorScheme = 'orange';
      icon = <FaClock />;
      break;
    default:
      colorScheme = 'gray';
  }
  
  return (
    <Badge
      display="flex"
      alignItems="center"
      px={2}
      py={1}
      borderRadius="full"
      colorScheme={colorScheme}
      fontSize="xs"
    >
      {icon && <Box mr={1}>{icon}</Box>}
      <Text textTransform="capitalize">{status}</Text>
    </Badge>
  );
};

// BillingStatsComponent displays key billing statistics
const BillingStatsComponent: React.FC<{ stats: BillingStats, isLoading: boolean }> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <Box p={4} bg="white" borderRadius="lg" shadow="sm" borderWidth="1px" borderColor="red.100">
        <Flex justify="center" align="center" h="200px">
          <Spinner color="red.500" size="xl" thickness="4px" />
        </Flex>
      </Box>
    );
  }
  
  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4}>
      <Box p={4} bg="white" borderRadius="lg" shadow="sm" borderWidth="1px" borderColor="red.100">
        <Stat>
          <Flex align="center" mb={2}>
            <Box
              p={2}
              mr={2}
              borderRadius="full"
              bgGradient="linear(to-r, red.600, orange.500)"
              color="white"
            >
              <FaFileInvoiceDollar size="1.5em" />
            </Box>
            <StatLabel fontSize="lg">Tagihan Dibayar</StatLabel>
          </Flex>
          <StatNumber fontSize="2xl" fontWeight="bold">
            {formatRupiah(stats.totalPaid)}
          </StatNumber>
          <StatHelpText mb={0}>
            {stats.countPaid} tagihan
          </StatHelpText>
        </Stat>
      </Box>
      
      <Box p={4} bg="white" borderRadius="lg" shadow="sm" borderWidth="1px" borderColor="red.100">
        <Stat>
          <Flex align="center" mb={2}>
            <Box
              p={2}
              mr={2}
              borderRadius="full"
              bg="blue.500"
              color="white"
            >
              <FaClock size="1.5em" />
            </Box>
            <StatLabel fontSize="lg">Tagihan Pending</StatLabel>
          </Flex>
          <StatNumber fontSize="2xl" fontWeight="bold">
            {formatRupiah(stats.totalPending)}
          </StatNumber>
          <StatHelpText mb={0}>
            {stats.countPending} tagihan
          </StatHelpText>
        </Stat>
      </Box>
      
      <Box p={4} bg="white" borderRadius="lg" shadow="sm" borderWidth="1px" borderColor="red.100">
        <Stat>
          <Flex align="center" mb={2}>
            <Box
              p={2}
              mr={2}
              borderRadius="full"
              bg="red.500"
              color="white"
            >
              <FaExclamationTriangle size="1.5em" />
            </Box>
            <StatLabel fontSize="lg">Tagihan Terlambat</StatLabel>
          </Flex>
          <StatNumber fontSize="2xl" fontWeight="bold">
            {formatRupiah(stats.totalOverdue)}
          </StatNumber>
          <StatHelpText mb={0}>
            {stats.countOverdue} tagihan
          </StatHelpText>
        </Stat>
      </Box>
      
      <Box p={4} bg="white" borderRadius="lg" shadow="sm" borderWidth="1px" borderColor="red.100">
        <Stat>
          <Flex align="center" mb={2}>
            <Box
              p={2}
              mr={2}
              borderRadius="full"
              bg="green.500"
              color="white"
            >
              <FaStore size="1.5em" />
            </Box>
            <StatLabel fontSize="lg">Uji Coba Aktif</StatLabel>
          </Flex>
          <StatNumber fontSize="2xl" fontWeight="bold">
            {stats.activeTrials}
          </StatNumber>
          <StatHelpText mb={0}>
            apotek
          </StatHelpText>
        </Stat>
      </Box>
    </SimpleGrid>
  );
};

// BillingTabs component for tab navigation
const BillingTabs: React.FC<{
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}> = ({ activeTab, onTabChange }) => {
  return (
    <Tabs
      index={activeTab === 'paid' ? 0 : 1}
      onChange={(index) => onTabChange(index === 0 ? 'paid' : 'trial')}
      colorScheme="red"
      variant="enclosed"
    >
      <TabList>
        <Tab
          _selected={{
            color: 'white',
            bg: 'red.500',
            bgGradient: 'linear(to-r, red.600, orange.500)',
            borderBottomColor: 'transparent',
          }}
          fontWeight="medium"
          px={6}
          py={3}
        >
          <Flex align="center">
            <FaFileInvoiceDollar style={{ marginRight: '8px' }} />
            Tagihan
          </Flex>
        </Tab>
        <Tab
          _selected={{
            color: 'white',
            bg: 'red.500',
            bgGradient: 'linear(to-r, red.600, orange.500)',
            borderBottomColor: 'transparent',
          }}
          fontWeight="medium"
          px={6}
          py={3}
        >
          <Flex align="center">
            <FaStore style={{ marginRight: '8px' }} />
            Uji Coba Gratis
          </Flex>
        </Tab>
      </TabList>
    </Tabs>
  );
};

// SearchAndFilter component for filtering the data
const SearchAndFilter: React.FC<{
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  activeTab: TabType;
  onClearFilters?: () => void;
}> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  activeTab,
  onClearFilters,
}) => {
  const statusOptions =
    activeTab === 'paid'
      ? [
          { value: '', label: 'Semua Status' },
          { value: 'paid', label: 'Dibayar' },
          { value: 'pending', label: 'Pending' },
          { value: 'overdue', label: 'Terlambat' },
        ]
      : [
          { value: '', label: 'Semua Status' },
          { value: 'active', label: 'Aktif' },
          { value: 'expiring', label: 'Hampir Berakhir' },
          { value: 'expired', label: 'Kedaluwarsa' },
          { value: 'converted', label: 'Dikonversi' },
        ];

  return (
    <Box mb={4} p={4} bg="gray.50" borderRadius="md">
      <HStack spacing={4} mb={4} wrap="wrap">
        <Box flex={1} minW="200px">
          <HStack>
            <Box p={2} bg="red.500" color="white" borderRadius="md">
              <FaSearch />
            </Box>
            <Input
              placeholder={`Cari ${activeTab === 'paid' ? 'tagihan' : 'apotek'}...`}
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              bg="white"
              borderColor="red.200"
              _focus={{ borderColor: 'red.400', boxShadow: '0 0 0 1px red.400' }}
            />
          </HStack>
        </Box>

        <Box minW="200px">
          <HStack>
            <Box p={2} bg="red.500" color="white" borderRadius="md">
              <FaFilter />
            </Box>
            <Select
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              bg="white"
              borderColor="red.200"
              _focus={{ borderColor: 'red.400', boxShadow: '0 0 0 1px red.400' }}
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </HStack>
        </Box>

        {onClearFilters && (
          <Button
            size="md"
            variant="outline"
            colorScheme="red"
            leftIcon={<FaTimes />}
            onClick={onClearFilters}
          >
            Reset Filter
          </Button>
        )}
      </HStack>
    </Box>
  );
};

// InvoicesTable component to display invoices
const InvoicesTable: React.FC<{
  invoices: Invoice[];
  loading: boolean;
  onPayInvoice: (id: string) => void;
  onViewDetails?: (id: string) => void;
  onDownload?: (id: string) => void;
}> = ({ invoices, loading, onPayInvoice, onViewDetails, onDownload }) => {
  if (loading) {
    return (
      <Box p={6} textAlign="center">
        <Spinner thickness="4px" speed="0.65s" emptyColor="gray.200" color="red.500" size="xl" />
        <Text mt={4} color="gray.500">Loading invoices...</Text>
      </Box>
    );
  }

  if (invoices.length === 0) {
    return (
      <Box p={6} textAlign="center" bg="gray.50" borderRadius="md">
        <FaFileInvoiceDollar size="3em" color="#CBD5E0" />
        <Text mt={4} color="gray.500">Tidak ada tagihan yang ditemukan</Text>
      </Box>
    );
  }

  return (
    <Box overflowX="auto">
      <Table variant="simple">
        <Thead bg="gray.50">
          <Tr>
            <Th>ID</Th>
            <Th>Apotek</Th>
            <Th>Paket</Th>
            <Th>Jumlah</Th>
            <Th>Status</Th>
            <Th>Tanggal Jatuh Tempo</Th>
            <Th>Aksi</Th>
          </Tr>
        </Thead>
        <Tbody>
          {invoices.map((invoice) => (
            <Tr key={invoice.id}>
              <Td fontWeight="medium">{invoice.id}</Td>
              <Td>{invoice.partnerName}</Td>
              <Td>{invoice.subscriptionPackage}</Td>
              <Td>{formatRupiah(invoice.amount)}</Td>
              <Td>
                <StatusBadge status={invoice.status} />
              </Td>
              <Td>
                {new Date(invoice.dueDate).toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Td>
              <Td>
                <ButtonGroup size="sm" variant="outline" spacing={2}>
                  {onViewDetails && (
                    <IconButton
                      aria-label="View details"
                      icon={<FaEye />}
                      colorScheme="blue"
                      onClick={() => onViewDetails(invoice.id)}
                    />
                  )}
                  {onDownload && (
                    <IconButton
                      aria-label="Download invoice"
                      icon={<FaDownload />}
                      colorScheme="green"
                      onClick={() => onDownload(invoice.id)}
                    />
                  )}
                  {invoice.status !== 'paid' && (
                    <IconButton
                      aria-label="Pay invoice"
                      icon={<FaCreditCard />}
                      colorScheme="red"
                      onClick={() => onPayInvoice(invoice.id)}
                    />
                  )}
                </ButtonGroup>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Box>
  );
};

// FreeTrialsTable component to display free trials
const FreeTrialsTable: React.FC<{
  freeTrials: FreeTrialPharmacy[];
  loading: boolean;
  onConvertTrial: (id: string) => void;
  onExtendTrial: (id: string) => void;
  onViewDetails?: (id: string) => void;
}> = ({
  freeTrials,
  loading,
  onConvertTrial,
  onExtendTrial,
  onViewDetails,
}) => {
  if (loading) {
    return (
      <Box p={6} textAlign="center">
        <Spinner thickness="4px" speed="0.65s" emptyColor="gray.200" color="red.500" size="xl" />
        <Text mt={4} color="gray.500">Loading free trials...</Text>
      </Box>
    );
  }

  if (freeTrials.length === 0) {
    return (
      <Box p={6} textAlign="center" bg="gray.50" borderRadius="md">
        <FaStore size="3em" color="#CBD5E0" />
        <Text mt={4} color="gray.500">Tidak ada uji coba yang ditemukan</Text>
      </Box>
    );
  }

  return (
    <Box overflowX="auto">
      <Table variant="simple">
        <Thead bg="gray.50">
          <Tr>
            <Th>ID</Th>
            <Th>Apotek</Th>
            <Th>Paket</Th>
            <Th>Sisa Hari</Th>
            <Th>Status</Th>
            <Th>Tanggal Berakhir</Th>
            <Th>Aksi</Th>
          </Tr>
        </Thead>
        <Tbody>
          {freeTrials.map((trial) => (
            <Tr key={trial.id}>
              <Td fontWeight="medium">{trial.id}</Td>
              <Td>{trial.partnerName}</Td>
              <Td>{trial.planType}</Td>
              <Td>{trial.daysLeft} hari</Td>
              <Td>
                <StatusBadge status={trial.status} />
              </Td>
              <Td>
                {new Date(trial.endDate).toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Td>
              <Td>
                <ButtonGroup size="sm" variant="outline" spacing={2}>
                  {onViewDetails && (
                    <IconButton
                      aria-label="View details"
                      icon={<FaEye />}
                      colorScheme="blue"
                      onClick={() => onViewDetails(trial.id)}
                    />
                  )}
                  {trial.status !== 'converted' && trial.status !== 'expired' && (
                    <IconButton
                      aria-label="Convert to paid"
                      icon={<FaArrowRight />}
                      colorScheme="green"
                      onClick={() => onConvertTrial(trial.id)}
                    />
                  )}
                  {trial.status !== 'converted' && (
                    <IconButton
                      aria-label="Extend trial"
                      icon={<FaCalendarCheck />}
                      colorScheme="red"
                      onClick={() => onExtendTrial(trial.id)}
                    />
                  )}
                </ButtonGroup>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Box>
  );
};

// Pagination component
const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
  const pageNumbers = [];
  const maxPageNumbers = 5;

  // Create page numbers array
  if (totalPages <= maxPageNumbers) {
    for (let i = 1; i <= totalPages; i++) {
      pageNumbers.push(i);
    }
  } else {
    let startPage = Math.max(1, currentPage - Math.floor(maxPageNumbers / 2));
    let endPage = startPage + maxPageNumbers - 1;

    if (endPage > totalPages) {
      endPage = totalPages;
      startPage = Math.max(1, endPage - maxPageNumbers + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }
  }

  if (totalPages <= 1) return null;

  return (
    <Flex justify="center" mt={6}>
      <ButtonGroup size="sm" variant="outline" spacing={2}>
        <IconButton
          aria-label="Previous page"
          icon={<FaChevronLeft />}
          isDisabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          colorScheme="red"
        />

        {pageNumbers.map((page) => (
          <Button
            key={page}
            onClick={() => onPageChange(page)}
            colorScheme={currentPage === page ? 'red' : 'gray'}
            bgGradient={currentPage === page ? 'linear(to-r, red.600, orange.500)' : undefined}
            color={currentPage === page ? 'white' : undefined}
            variant={currentPage === page ? 'solid' : 'outline'}
            _hover={{
              bgGradient: currentPage === page ? 'linear(to-r, red.700, orange.600)' : undefined,
              bg: currentPage !== page ? 'red.50' : undefined,
              color: currentPage !== page ? 'red.600' : undefined,
            }}
          >
            {page}
          </Button>
        ))}

        <IconButton
          aria-label="Next page"
          icon={<FaChevronRight />}
          isDisabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          colorScheme="red"
        />
      </ButtonGroup>
    </Flex>
  );
};
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-2025-001',
    partnerId: 'P001',
    partnerName: 'Apotek Sehat Sentosa',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'paid',
    createdAt: new Date('2025-04-01'),
    paidAt: new Date('2025-04-03'),
    dueDate: new Date('2025-04-15')
  },
  {
    id: 'INV-2025-002',
    partnerId: 'P002',
    partnerName: 'Apotek Bahagia',
    subscriptionPackage: 'Standard',
    amount: 800000,
    status: 'pending',
    createdAt: new Date('2025-04-05'),
    dueDate: new Date('2025-04-20')
  },
  {
    id: 'INV-2025-003',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'overdue',
    createdAt: new Date('2025-03-15'),
    dueDate: new Date('2025-03-30')
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT001',
    partnerId: 'P004',
    partnerName: 'Apotek Baru Jaya',
    planType: 'Standard',
    startDate: new Date('2025-04-01'),
    endDate: new Date('2025-05-01'),
    daysLeft: 23,
    status: 'active'
  },
  {
    id: 'FT002',
    partnerId: 'P005',
    partnerName: 'Apotek Cemerlang',
    planType: 'Premium',
    startDate: new Date('2025-04-10'),
    endDate: new Date('2025-05-10'),
    daysLeft: 33,
    status: 'active'
  },
  {
    id: 'FT003',
    partnerId: 'P006',
    partnerName: 'Apotek Maju Bersama',
    planType: 'Standard',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2025-04-01'),
    daysLeft: 0,
    status: 'expired'
  },
  {
    id: 'FT004',
    partnerId: 'P007',
    partnerName: 'Apotek Simpang Lima',
    planType: 'Premium',
    startDate: new Date('2025-04-15'),
    endDate: new Date('2025-04-22'),
    daysLeft: 7,
    status: 'expiring'
  },
  {
    id: 'FT005',
    partnerId: 'P008',
    partnerName: 'Apotek Keluarga Sehat',
    planType: 'Standard',
    startDate: new Date('2025-03-10'),
    endDate: new Date('2025-04-10'),
    daysLeft: 0,
    status: 'converted'
  }
];

// Utility function to format currency
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Fallback data to ensure UI always has data
const fallbackStats: BillingStats = {
  totalPaid: 25000000,
  countPaid: 15,
  totalPending: 5000000,
  countPending: 3,
  totalOverdue: 2000000,
  countOverdue: 1,
  activeTrials: 5
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-2025-001',
    partnerId: 'P001',
    partnerName: 'Apotek Sehat Sentosa',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'paid',
    createdAt: new Date('2025-04-01'),
    paidAt: new Date('2025-04-03'),
    dueDate: new Date('2025-04-15')
  },
  {
    id: 'INV-2025-002',
    partnerId: 'P002',
    partnerName: 'Apotek Bahagia',
    subscriptionPackage: 'Standard',
    amount: 800000,
    status: 'pending',
    createdAt: new Date('2025-04-05'),
    dueDate: new Date('2025-04-20')
  },
  {
    id: 'INV-2025-003',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'overdue',
    createdAt: new Date('2025-03-15'),
    dueDate: new Date('2025-03-30')
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT001',
    partnerId: 'P004',
    partnerName: 'Apotek Baru Jaya',
    planType: 'Standard',
    startDate: new Date('2025-04-01'),
    endDate: new Date('2025-05-01'),
    daysLeft: 23,
    status: 'active'
  },
  {
    id: 'FT002',
    partnerId: 'P005',
    partnerName: 'Apotek Cemerlang',
    planType: 'Premium',
    startDate: new Date('2025-04-10'),
    endDate: new Date('2025-05-10'),
    daysLeft: 33,
    status: 'active'
  },
  {
    id: 'FT003',
    partnerId: 'P006',
    partnerName: 'Apotek Maju Bersama',
    planType: 'Standard',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2025-04-01'),
    daysLeft: 0,
    status: 'expired'
  },
  {
    id: 'FT004',
    partnerId: 'P007',
    partnerName: 'Apotek Simpang Lima',
    planType: 'Premium',
    startDate: new Date('2025-04-15'),
    endDate: new Date('2025-04-22'),
    daysLeft: 7,
    status: 'expiring'
  },
  {
    id: 'FT005',
    partnerId: 'P008',
    partnerName: 'Apotek Keluarga Sehat',
    planType: 'Standard',
    startDate: new Date('2025-03-10'),
    endDate: new Date('2025-04-10'),
    daysLeft: 0,
    status: 'converted'
  }
];

// Helper function to format currency
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Main BillingPage component
const BillingPage: NextPage = () => {
  const toast = useToast();
  const router = useRouter();
  
  // Tab state
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  
  // Stats state
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const [isStatsLoading, setIsStatsLoading] = useState<boolean>(false);
  
  // Invoices state
  const [invoices, setInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [isInvoicesLoading, setIsInvoicesLoading] = useState<boolean>(false);
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState<string>('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<string>('');
  const [invoiceCurrentPage, setInvoiceCurrentPage] = useState<number>(1);
  const [invoiceTotalPages, setInvoiceTotalPages] = useState<number>(1);
  const invoicesPerPage = 10;
  
  // Free Trials state
  const [freeTrials, setFreeTrials] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  const [filteredFreeTrials, setFilteredFreeTrials] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  const [isFreeTrialsLoading, setIsFreeTrialsLoading] = useState<boolean>(false);
  const [freeTrialSearchTerm, setFreeTrialSearchTerm] = useState<string>('');
  const [freeTrialStatusFilter, setFreeTrialStatusFilter] = useState<string>('');
  const [freeTrialCurrentPage, setFreeTrialCurrentPage] = useState<number>(1);
  const [freeTrialTotalPages, setFreeTrialTotalPages] = useState<number>(1);
  const freeTrialsPerPage = 10;
  
  // Function to handle tab change
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
  };
  
  // Pagination functions
  const paginate = (items: any[], currentPage: number, itemsPerPage: number) => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return items.slice(indexOfFirstItem, indexOfLastItem);
  };
  
  // Handle page change for invoices
  const handleInvoicePageChange = (page: number) => {
    setInvoiceCurrentPage(page);
  };
  
  // Handle page change for free trials
  const handleFreeTrialPageChange = (page: number) => {
    setFreeTrialCurrentPage(page);
  };
  
  // Filter functions
  const handleInvoiceSearch = (term: string) => {
    setInvoiceSearchTerm(term);
  };
  
  const handleInvoiceStatusFilter = (status: string) => {
    setInvoiceStatusFilter(status);
  };
  
  const clearInvoiceFilters = () => {
    setInvoiceSearchTerm('');
    setInvoiceStatusFilter('');
  };
  
  const handleFreeTrialSearch = (term: string) => {
    setFreeTrialSearchTerm(term);
  };
  
  const handleFreeTrialStatusFilter = (status: string) => {
    setFreeTrialStatusFilter(status);
  };
  
  const clearFreeTrialFilters = () => {
    setFreeTrialSearchTerm('');
    setFreeTrialStatusFilter('');
  };
  
  // API functions
  const fetchStats = async () => {
    setIsStatsLoading(true);
    try {
      const response = await axios.get('/api/billing/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch billing stats:', error);
      toast({
        title: 'Gagal mengambil statistik penagihan',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      // Fallback to sample data
      setStats(fallbackStats);
    } finally {
      setIsStatsLoading(false);
    }
  };
  
  const fetchInvoices = async () => {
    setIsInvoicesLoading(true);
    try {
      const response = await axios.get('/api/billing/invoices');
      setInvoices(response.data);
      setFilteredInvoices(response.data);
      setInvoiceTotalPages(Math.ceil(response.data.length / invoicesPerPage));
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
      toast({
        title: 'Gagal mengambil data tagihan',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      // Fallback to sample data
      setInvoices(fallbackInvoices);
      setFilteredInvoices(fallbackInvoices);
      setInvoiceTotalPages(Math.ceil(fallbackInvoices.length / invoicesPerPage));
    } finally {
      setIsInvoicesLoading(false);
    }
  };
  
  const fetchFreeTrials = async () => {
    setIsFreeTrialsLoading(true);
    try {
      const response = await axios.get('/api/billing/free-trials');
      setFreeTrials(response.data);
      setFilteredFreeTrials(response.data);
      setFreeTrialTotalPages(Math.ceil(response.data.length / freeTrialsPerPage));
    } catch (error) {
      console.error('Failed to fetch free trials:', error);
      toast({
        title: 'Gagal mengambil data uji coba',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      // Fallback to sample data
      setFreeTrials(fallbackTrials);
      setFilteredFreeTrials(fallbackTrials);
      setFreeTrialTotalPages(Math.ceil(fallbackTrials.length / freeTrialsPerPage));
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };
  
  // Function to handle paying an invoice
  const payInvoice = async (id: string) => {
    setIsInvoicesLoading(true);
    try {
      await axios.post(`/api/billing/invoices/${id}/pay`);
      toast({
        title: 'Tagihan berhasil dibayar',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      // Refresh data
      fetchInvoices();
      fetchStats();
    } catch (error) {
      console.error('Failed to pay invoice:', error);
      toast({
        title: 'Gagal membayar tagihan',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsInvoicesLoading(false);
    }
  };
  
  // Function to download invoice
  const downloadInvoice = (id: string) => {
    // In a real app, this would trigger a download
    toast({
      title: `Mengunduh faktur ${id}`,
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };
  
  // Function to view invoice details
  const viewInvoiceDetails = (id: string) => {
    router.push(`/partner-admin/billing/invoice/${id}`);
  };
  
  // Function to convert free trial to paid
  const convertTrialToPaid = async (id: string) => {
    setIsFreeTrialsLoading(true);
    try {
      await axios.post(`/api/billing/free-trials/${id}/convert`);
      toast({
        title: 'Uji coba berhasil dikonversi ke langganan berbayar',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      // Refresh data
      fetchFreeTrials();
      fetchStats();
    } catch (error) {
      console.error('Failed to convert free trial:', error);
      toast({
        title: 'Gagal mengkonversi uji coba',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };
  
  // Function to extend free trial
  const extendFreeTrial = async (id: string) => {
    setIsFreeTrialsLoading(true);
    try {
      await axios.post(`/api/billing/free-trials/${id}/extend`, { days: 30 });
      toast({
        title: `Uji coba berhasil diperpanjang untuk 30 hari`,
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      // Refresh data
      fetchFreeTrials();
    } catch (error) {
      console.error('Failed to extend free trial:', error);
      toast({
        title: 'Gagal memperpanjang uji coba',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };
  
  // Function to view free trial details
  const viewFreeTrialDetails = (id: string) => {
    router.push(`/partner-admin/billing/free-trial/${id}`);
  };
  
  // Filter invoices when search term or status filter changes
  useEffect(() => {
    if (invoices) {
      let filtered = [...invoices];
      
      if (invoiceSearchTerm) {
        const term = invoiceSearchTerm.toLowerCase();
        filtered = filtered.filter(
          (invoice) =>
            invoice.id.toLowerCase().includes(term) ||
            invoice.partnerName.toLowerCase().includes(term)
        );
      }
      
      if (invoiceStatusFilter) {
        filtered = filtered.filter((invoice) => invoice.status === invoiceStatusFilter);
      }
      
      setFilteredInvoices(filtered);
      setInvoiceTotalPages(Math.ceil(filtered.length / invoicesPerPage));
      setInvoiceCurrentPage(1); // Reset to first page when filters change
    }
  }, [invoices, invoiceSearchTerm, invoiceStatusFilter, invoicesPerPage]);
  
  // Filter free trials when search term or status filter changes
  useEffect(() => {
    if (freeTrials) {
      let filtered = [...freeTrials];
      
      if (freeTrialSearchTerm) {
        const term = freeTrialSearchTerm.toLowerCase();
        filtered = filtered.filter(
          (trial) =>
            trial.id.toLowerCase().includes(term) ||
            trial.partnerName.toLowerCase().includes(term)
        );
      }
      
      if (freeTrialStatusFilter) {
        filtered = filtered.filter((trial) => trial.status === freeTrialStatusFilter);
      }
      
      setFilteredFreeTrials(filtered);
      setFreeTrialTotalPages(Math.ceil(filtered.length / freeTrialsPerPage));
      setFreeTrialCurrentPage(1); // Reset to first page when filters change
    }
  }, [freeTrials, freeTrialSearchTerm, freeTrialStatusFilter, freeTrialsPerPage]);
  
  // Load data on initial render
  useEffect(() => {
    fetchStats();
    
    if (activeTab === 'paid') {
      fetchInvoices();
    } else {
      fetchFreeTrials();
    }
  }, [activeTab]);
  
  // Get paginated data
  const paginatedInvoices = paginate(filteredInvoices, invoiceCurrentPage, invoicesPerPage);
  const paginatedFreeTrials = paginate(filteredFreeTrials, freeTrialCurrentPage, freeTrialsPerPage);
  
  return (
    <Box p={6} maxW="1200px" mx="auto">
      <Flex justify="space-between" align="center" mb={6}>
        <Heading as="h1" size="xl" fontWeight="bold" color="gray.700">
          Manajemen Penagihan
        </Heading>
        <Button
          leftIcon={<FaPlus />}
          colorScheme="red"
          bgGradient="linear(to-r, red.600, orange.500)"
          color="white"
          _hover={{ bgGradient: "linear(to-r, red.700, orange.600)" }}
          onClick={() => toast({
            title: "Fitur dalam pengembangan",
            status: "info",
            duration: 3000,
            isClosable: true,
          })}
        >
          Buat Tagihan Baru
        </Button>
      </Flex>
      
      {/* Stats */}
      <BillingStatsComponent stats={stats} isLoading={isStatsLoading} />
      
      <Box mt={6}>
        {/* Tabs */}
        <Box bg="white" borderRadius="lg" shadow="sm" borderWidth="1px" borderColor="red.100" overflow="hidden">
          <BillingTabs activeTab={activeTab} onTabChange={handleTabChange} />
          
          <Box p={4}>
            {activeTab === 'paid' ? (
              <>
                {/* Search and Filter for Invoices */}
                <SearchAndFilter
                  searchTerm={invoiceSearchTerm}
                  onSearchChange={handleInvoiceSearch}
                  statusFilter={invoiceStatusFilter}
                  onStatusFilterChange={handleInvoiceStatusFilter}
                  activeTab="paid"
                  onClearFilters={clearInvoiceFilters}
                />
                
                {/* Invoices Table */}
                <InvoicesTable
                  invoices={paginatedInvoices}
                  loading={isInvoicesLoading}
                  onPayInvoice={payInvoice}
                  onViewDetails={viewInvoiceDetails}
                  onDownload={downloadInvoice}
                />
                
                {/* Pagination for Invoices */}
                {filteredInvoices.length > 0 && (
                  <Pagination
                    currentPage={invoiceCurrentPage}
                    totalPages={invoiceTotalPages}
                    onPageChange={handleInvoicePageChange}
                  />
                )}
              </>
            ) : (
              <>
                {/* Search and Filter for Free Trials */}
                <SearchAndFilter
                  searchTerm={freeTrialSearchTerm}
                  onSearchChange={handleFreeTrialSearch}
                  statusFilter={freeTrialStatusFilter}
                  onStatusFilterChange={handleFreeTrialStatusFilter}
                  activeTab="trial"
                  onClearFilters={clearFreeTrialFilters}
                />
                
                {/* Free Trials Table */}
                <FreeTrialsTable
                  freeTrials={paginatedFreeTrials}
                  loading={isFreeTrialsLoading}
                  onConvertTrial={convertTrialToPaid}
                  onExtendTrial={extendFreeTrial}
                  onViewDetails={viewFreeTrialDetails}
                />
                
                {/* Pagination for Free Trials */}
                {filteredFreeTrials.length > 0 && (
                  <Pagination
                    currentPage={freeTrialCurrentPage}
                    totalPages={freeTrialTotalPages}
                    onPageChange={handleFreeTrialPageChange}
                  />
                )}
              </>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

// Configure the layout for this page
BillingPage.getLayout = (page: ReactElement) => {
  return <AdminLayout>{page}</AdminLayout>;
};

// StatusBadge component for displaying invoice and free trial status
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  let colorScheme = '';
  let text = '';
  let icon = null;

  switch (status) {
    case 'paid':
      colorScheme = 'green';
      text = 'Lunas';
      icon = <FaCheck />;
      break;
    case 'pending':
      colorScheme = 'yellow';
      text = 'Menunggu';
      icon = <FaClock />;
      break;
    case 'overdue':
      colorScheme = 'red';
      text = 'Terlambat';
      icon = <FaTimes />;
      break;
    case 'active':
      colorScheme = 'green';
      text = 'Aktif';
      icon = <FaCheck />;
      break;
    case 'expiring':
      colorScheme = 'yellow';
      text = 'Hampir Habis';
      icon = <FaClock />;
      break;
    case 'expired':
      colorScheme = 'red';
      text = 'Kadaluarsa';
      icon = <FaTimes />;
      break;
    case 'converted':
      colorScheme = 'blue';
      text = 'Dikonversi';
      icon = <FaFileInvoiceDollar />;
      break;
    default:
      colorScheme = 'gray';
      text = status;
  }

  return (
    <Badge
      display="flex"
      alignItems="center"
      colorScheme={colorScheme}
      borderRadius="full"
      px="2"
      py="1"
    >
      {icon && <Box mr="1">{icon}</Box>}
      {text}
    </Badge>
  );
};

// BillingStatsComponent for displaying billing statistics
const BillingStatsComponent: React.FC<{ stats: BillingStats, isLoading: boolean }> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <Flex direction="column" bg="white" p={4} borderRadius="lg" shadow="sm" borderWidth="1px" borderColor="red.100">
        <Flex justify="center" align="center" h="150px">
          <Spinner 
            thickness='4px'
            speed='0.65s'
            emptyColor='gray.200'
            color='red.500'
            size='xl'
          />
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex direction={{ base: "column", md: "row" }} bg="white" p={4} borderRadius="lg" shadow="sm" borderWidth="1px" borderColor="red.100">
      <StatBox
        icon={<FaFileInvoiceDollar />} 
        label="Total Tagihan Lunas"
        value={formatRupiah(stats.totalPaid)}
        secondaryValue={`${stats.countPaid} tagihan`}
        bgGradient="linear(to-r, red.600, orange.500)"
      />
      
      <StatBox
        icon={<FaClock />} 
        label="Menunggu Pembayaran"
        value={formatRupiah(stats.totalPending)}
        secondaryValue={`${stats.countPending} tagihan`}
        bgGradient="linear(to-r, yellow.500, yellow.300)"
      />
      
      <StatBox
        icon={<FaTimes />} 
        label="Pembayaran Terlambat"
        value={formatRupiah(stats.totalOverdue)}
        secondaryValue={`${stats.countOverdue} tagihan`}
        bgGradient="linear(to-r, red.600, red.400)"
      />
      
      <StatBox
        icon={<FaStore />} 
        label="Apotek Uji Coba Aktif"
        value={`${stats.activeTrials}`}
        secondaryValue="apotek"
        bgGradient="linear(to-r, blue.500, blue.300)"
      />
    </Flex>
  );
};

// StatBox component for BillingStatsComponent
const StatBox: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  secondaryValue: string;
  bgGradient: string;
}> = ({ icon, label, value, secondaryValue, bgGradient }) => {
  return (
    <Flex flex="1" direction="column" p={3} m={1} borderRadius="md">
      <Flex align="center" mb={2}>
        <Center
          boxSize="10"
          borderRadius="full"
          bgGradient={bgGradient}
          color="white"
          mr={2}
        >
          {icon}
        </Center>
        <Text fontWeight="medium" color="gray.700">
          {label}
        </Text>
      </Flex>
      <Text fontSize="2xl" fontWeight="bold">
        {value}
      </Text>
      <Text fontSize="sm" color="gray.500">
        {secondaryValue}
      </Text>
    </Flex>
  );
};

// BillingTabs component for navigation between paid invoices and free trials
const BillingTabs: React.FC<{
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}> = ({ activeTab, onTabChange }) => {
  return (
    <Flex borderBottom="1px" borderColor="red.100">
      <Button
        onClick={() => onTabChange('paid')}
        variant="ghost"
        colorScheme={activeTab === 'paid' ? 'red' : 'gray'}
        borderBottom={activeTab === 'paid' ? '3px solid' : 'none'}
        borderColor="red.500"
        borderRadius="0"
        py={4}
        px={6}
        _hover={{
          bgGradient: activeTab !== 'paid' ? 'none' : 'linear(to-r, red.600, orange.500)',
          color: activeTab !== 'paid' ? 'red.600' : 'white',
          bg: activeTab !== 'paid' ? 'red.50' : 'none'
        }}
        leftIcon={<FaFileInvoiceDollar />}
      >
        Tagihan Berbayar
      </Button>
      
      <Button
        onClick={() => onTabChange('trial')}
        variant="ghost"
        colorScheme={activeTab === 'trial' ? 'red' : 'gray'}
        borderBottom={activeTab === 'trial' ? '3px solid' : 'none'}
        borderColor="red.500"
        borderRadius="0"
        py={4}
        px={6}
        _hover={{
          bgGradient: activeTab !== 'trial' ? 'none' : 'linear(to-r, red.600, orange.500)',
          color: activeTab !== 'trial' ? 'red.600' : 'white',
          bg: activeTab !== 'trial' ? 'red.50' : 'none'
        }}
        leftIcon={<FaStore />}
      >
        Uji Coba Gratis
      </Button>
    </Flex>
  );
};

// SearchAndFilter component for filtering invoices and free trials
const SearchAndFilter: React.FC<{
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  activeTab: TabType;
  onClearFilters?: () => void;
}> = ({ 
  searchTerm, 
  onSearchChange, 
  statusFilter, 
  onStatusFilterChange, 
  activeTab,
  onClearFilters 
}) => {
  const getStatusOptions = () => {
    if (activeTab === 'paid') {
      return [
        { value: '', label: 'Semua Status' },
        { value: 'paid', label: 'Lunas' },
        { value: 'pending', label: 'Menunggu' },
        { value: 'overdue', label: 'Terlambat' }
      ];
    } else {
      return [
        { value: '', label: 'Semua Status' },
        { value: 'active', label: 'Aktif' },
        { value: 'expiring', label: 'Hampir Habis' },
        { value: 'expired', label: 'Kadaluarsa' },
        { value: 'converted', label: 'Dikonversi' }
      ];
    }
  };

  return (
    <Flex 
      direction={{ base: "column", md: "row" }} 
      bg="white" 
      p={4} 
      borderRadius="lg" 
      shadow="sm"
      borderWidth="1px"
      borderColor="red.100"
      mb={4}
      alignItems="flex-end"
      gap={4}
    >
      <Box flex="2">
        <Text fontSize="sm" fontWeight="medium" mb={1} color="gray.600">
          Cari
        </Text>
        <Flex position="relative">
          <Box position="absolute" left={3} top={3} color="gray.400">
            <FaSearch />
          </Box>
          <Input
            type="text"
            placeholder={activeTab === 'paid' ? "Cari tagihan..." : "Cari apotek..."}
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
            pl={10}
            borderColor="gray.300"
            _hover={{ borderColor: "red.300" }}
            _focus={{ borderColor: "red.500", boxShadow: "0 0 0 1px var(--chakra-colors-red-500)" }}
          />
        </Flex>
      </Box>

      <Box flex="1">
        <Text fontSize="sm" fontWeight="medium" mb={1} color="gray.600">
          Status
        </Text>
        <Flex position="relative">
          <Box position="absolute" left={3} top={3} color="gray.400" zIndex={1}>
            <FaFilter />
          </Box>
          <Box as="select"
            w="full"
            h="40px"
            pl={10}
            pr={2}
            borderRadius="md"
            borderColor="gray.300"
            _hover={{ borderColor: "red.300" }}
            _focus={{ borderColor: "red.500", boxShadow: "0 0 0 1px var(--chakra-colors-red-500)" }}
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onStatusFilterChange(e.target.value)}
          >
            {getStatusOptions().map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Box>
        </Flex>
      </Box>

      {onClearFilters && (
        <Button 
          onClick={onClearFilters}
          colorScheme="red"
          variant="outline"
          size="md"
          mb={{ base: 0, md: 0 }}
        >
          Reset Filter
        </Button>
      )}
    </Flex>
  );
};

// InvoicesTable component for displaying invoices
const InvoicesTable: React.FC<{
  invoices: Invoice[];
  loading: boolean;
  onPayInvoice: (id: string) => void;
  onViewDetails?: (id: string) => void;
  onDownload?: (id: string) => void;
}> = ({ invoices, loading, onPayInvoice, onViewDetails, onDownload }) => {
  if (loading) {
    return (
      <Flex justify="center" align="center" h="300px">
        <Spinner
          thickness='4px'
          speed='0.65s'
          emptyColor='gray.200'
          color='red.500'
          size='xl'
        />
      </Flex>
    );
  }

  if (invoices.length === 0) {
    return (
      <Flex 
        direction="column" 
        justify="center" 
        align="center" 
        h="300px" 
        bg="white" 
        borderRadius="md"
        p={6}
      >
        <Icon as={FaFileInvoiceDollar} boxSize={12} color="gray.300" mb={4} />
        <Text fontSize="lg" fontWeight="medium" color="gray.500">
          Tidak ada tagihan ditemukan
        </Text>
        <Text color="gray.400">
          Tidak ada tagihan yang sesuai dengan filter yang dipilih
        </Text>
      </Flex>
    );
  }

  return (
    <Box overflowX="auto" borderWidth="1px" borderColor="red.100" borderRadius="md">
      <Box as="table" w="full" bg="white">
        <Box as="thead" bg="gray.50">
          <Box as="tr">
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">#ID</Box>
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">Apotek</Box>
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">Tipe Paket</Box>
            <Box as="th" py={3} px={4} textAlign="right" fontSize="sm" fontWeight="medium" color="gray.600">Jumlah</Box>
            <Box as="th" py={3} px={4} textAlign="center" fontSize="sm" fontWeight="medium" color="gray.600">Status</Box>
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">Tanggal</Box>
            <Box as="th" py={3} px={4} textAlign="center" fontSize="sm" fontWeight="medium" color="gray.600">Aksi</Box>
          </Box>
        </Box>
        <Box as="tbody" divider={<Divider />}>
          {invoices.map((invoice) => (
            <Box as="tr" key={invoice.id} _hover={{ bg: "gray.50" }}>
              <Box as="td" py={3} px={4} fontSize="sm">{invoice.id}</Box>
              <Box as="td" py={3} px={4} fontSize="sm" fontWeight="medium">{invoice.partnerName}</Box>
              <Box as="td" py={3} px={4} fontSize="sm">{invoice.subscriptionPackage}</Box>
              <Box as="td" py={3} px={4} fontSize="sm" textAlign="right" fontWeight="semibold">{formatRupiah(invoice.amount)}</Box>
              <Box as="td" py={3} px={4} textAlign="center">
                <StatusBadge status={invoice.status} />
              </Box>
              <Box as="td" py={3} px={4} fontSize="sm">
                {invoice.createdAt.toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </Box>
              <Box as="td" py={3} px={4}>
                <Flex justify="center" gap={2}>
                  {onViewDetails && (
                    <Button
                      size="sm"
                      colorScheme="blue"
                      variant="ghost"
                      leftIcon={<FaEye />}
                      onClick={() => onViewDetails(invoice.id)}
                    >
                      Detail
                    </Button>
                  )}
                  
                  {invoice.status === 'pending' && (
                    <Button
                      size="sm"
                      colorScheme="red"
                      bgGradient="linear(to-r, red.600, orange.500)" 
                      color="white"
                      _hover={{ bgGradient: "linear(to-r, red.700, orange.600)" }}
                      leftIcon={<FaCreditCard />}
                      onClick={() => onPayInvoice(invoice.id)}
                    >
                      Bayar
                    </Button>
                  )}
                  
                  {onDownload && invoice.status === 'paid' && (
                    <Button
                      size="sm"
                      colorScheme="green"
                      variant="ghost"
                      leftIcon={<FaDownload />}
                      onClick={() => onDownload(invoice.id)}
                    >
                      Unduh
                    </Button>
                  )}
                </Flex>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

// FreeTrialsTable component for displaying free trial pharmacies
const FreeTrialsTable: React.FC<{
  freeTrials: FreeTrialPharmacy[];
  loading: boolean;
  onConvertTrial: (id: string) => void;
  onExtendTrial: (id: string) => void;
  onViewDetails?: (id: string) => void;
}> = ({ freeTrials, loading, onConvertTrial, onExtendTrial, onViewDetails }) => {
  if (loading) {
    return (
      <Flex justify="center" align="center" h="300px">
        <Spinner
          thickness='4px'
          speed='0.65s'
          emptyColor='gray.200'
          color='red.500'
          size='xl'
        />
      </Flex>
    );
  }

  if (freeTrials.length === 0) {
    return (
      <Flex 
        direction="column" 
        justify="center" 
        align="center" 
        h="300px" 
        bg="white" 
        borderRadius="md"
        p={6}
      >
        <Icon as={FaStore} boxSize={12} color="gray.300" mb={4} />
        <Text fontSize="lg" fontWeight="medium" color="gray.500">
          Tidak ada apotek uji coba ditemukan
        </Text>
        <Text color="gray.400">
          Tidak ada apotek uji coba yang sesuai dengan filter yang dipilih
        </Text>
      </Flex>
    );
  }

  return (
    <Box overflowX="auto" borderWidth="1px" borderColor="red.100" borderRadius="md">
      <Box as="table" w="full" bg="white">
        <Box as="thead" bg="gray.50">
          <Box as="tr">
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">#ID</Box>
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">Apotek</Box>
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">Tipe Paket</Box>
            <Box as="th" py={3} px={4} textAlign="center" fontSize="sm" fontWeight="medium" color="gray.600">Status</Box>
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">Tanggal Mulai</Box>
            <Box as="th" py={3} px={4} textAlign="left" fontSize="sm" fontWeight="medium" color="gray.600">Tanggal Akhir</Box>
            <Box as="th" py={3} px={4} textAlign="right" fontSize="sm" fontWeight="medium" color="gray.600">Sisa Hari</Box>
            <Box as="th" py={3} px={4} textAlign="center" fontSize="sm" fontWeight="medium" color="gray.600">Aksi</Box>
          </Box>
        </Box>
        <Box as="tbody" divider={<Divider />}>
          {freeTrials.map((trial) => (
            <Box as="tr" key={trial.id} _hover={{ bg: "gray.50" }}>
              <Box as="td" py={3} px={4} fontSize="sm">{trial.id}</Box>
              <Box as="td" py={3} px={4} fontSize="sm" fontWeight="medium">{trial.partnerName}</Box>
              <Box as="td" py={3} px={4} fontSize="sm">{trial.planType}</Box>
              <Box as="td" py={3} px={4} textAlign="center">
                <StatusBadge status={trial.status} />
              </Box>
              <Box as="td" py={3} px={4} fontSize="sm">
                {trial.startDate.toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </Box>
              <Box as="td" py={3} px={4} fontSize="sm">
                {trial.endDate.toLocaleDateString('id-ID', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </Box>
              <Box as="td" py={3} px={4} fontSize="sm" textAlign="right" fontWeight="semibold">
                {trial.status === 'active' || trial.status === 'expiring'
                  ? `${trial.daysLeft} hari`
                  : '-'}
              </Box>
              <Box as="td" py={3} px={4}>
                <Flex justify="center" gap={2}>
                  {onViewDetails && (
                    <Button
                      size="sm"
                      colorScheme="blue"
                      variant="ghost"
                      leftIcon={<FaEye />}
                      onClick={() => onViewDetails(trial.id)}
                    >
                      Detail
                    </Button>
                  )}
                  
                  {(trial.status === 'active' || trial.status === 'expiring') && (
                    <Button
                      size="sm"
                      colorScheme="red"
                      bgGradient="linear(to-r, red.600, orange.500)" 
                      color="white"
                      _hover={{ bgGradient: "linear(to-r, red.700, orange.600)" }}
                      leftIcon={<FaCreditCard />}
                      onClick={() => onConvertTrial(trial.id)}
                    >
                      Konversi
                    </Button>
                  )}
                  
                  {trial.status === 'expiring' && (
                    <Button
                      size="sm"
                      colorScheme="green"
                      variant="outline"
                      leftIcon={<FaCalendar />}
                      onClick={() => onExtendTrial(trial.id)}
                    >
                      Perpanjang
                    </Button>
                  )}
                </Flex>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
};

// Pagination component for navigating between pages
const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  
  const renderPageButtons = () => {
    const buttons = [];
    const maxVisiblePages = 5;
    
    // Always show first page
    buttons.push(
      <Button
        key={1}
        size="sm"
        colorScheme={currentPage === 1 ? 'red' : 'gray'}
        variant={currentPage === 1 ? 'solid' : 'outline'}
        onClick={() => onPageChange(1)}
        mx={1}
      >
        1
      </Button>
    );
    
    let startPage = Math.max(2, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 3);
    
    if (startPage > 2) {
      buttons.push(
        <Text key="ellipsis1" mx={1}>...</Text>
      );
    }
    
    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <Button
          key={i}
          size="sm"
          colorScheme={currentPage === i ? 'red' : 'gray'}
          variant={currentPage === i ? 'solid' : 'outline'}
          onClick={() => onPageChange(i)}
          mx={1}
        >
          {i}
        </Button>
      );
    }
    
    if (endPage < totalPages - 1) {
      buttons.push(
        <Text key="ellipsis2" mx={1}>...</Text>
      );
    }
    
    // Always show last page
    if (totalPages > 1) {
      buttons.push(
        <Button
          key={totalPages}
          size="sm"
          colorScheme={currentPage === totalPages ? 'red' : 'gray'}
          variant={currentPage === totalPages ? 'solid' : 'outline'}
          onClick={() => onPageChange(totalPages)}
          mx={1}
        >
          {totalPages}
        </Button>
      );
    }
    
    return buttons;
  };
  
  return (
    <Flex justify="center" align="center" mt={4} mb={2}>
      <Button
        size="sm"
        colorScheme="gray"
        variant="outline"
        isDisabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        mr={2}
      >
        Sebelumnya
      </Button>
      
      <Flex align="center">
        {renderPageButtons()}
      </Flex>
      
      <Button
        size="sm"
        colorScheme="gray"
        variant="outline"
        isDisabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        ml={2}
      >
        Selanjutnya
      </Button>
    </Flex>
  );
};

// Fallback data to ensure UI always has data
const fallbackStats: BillingStats = {
  totalPaid: 25000000,
  countPaid: 15,
  totalPending: 5000000,
  countPending: 3,
  totalOverdue: 2000000,
  countOverdue: 1,
  activeTrials: 5
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-2025-001',
    partnerId: 'P001',
    partnerName: 'Apotek Sehat Sentosa',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'paid',
    createdAt: new Date('2025-04-01'),
    paidAt: new Date('2025-04-03'),
    dueDate: new Date('2025-04-15')
  },
  {
    id: 'INV-2025-002',
    partnerId: 'P002',
    partnerName: 'Apotek Bahagia',
    subscriptionPackage: 'Standard',
    amount: 800000,
    status: 'pending',
    createdAt: new Date('2025-04-05'),
    dueDate: new Date('2025-04-20')
  },
  {
    id: 'INV-2025-003',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    subscriptionPackage: 'Premium',
    amount: 1500000,
    status: 'overdue',
    createdAt: new Date('2025-03-15'),
    dueDate: new Date('2025-03-30')
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT001',
    partnerId: 'P004',
    partnerName: 'Apotek Baru Jaya',
    planType: 'Standard',
    startDate: new Date('2025-04-01'),
    endDate: new Date('2025-05-01'),
    daysLeft: 23,
    status: 'active'
  },
  {
    id: 'FT002',
    partnerId: 'P005',
    partnerName: 'Apotek Cemerlang',
    planType: 'Premium',
    startDate: new Date('2025-04-10'),
    endDate: new Date('2025-05-10'),
    daysLeft: 33,
    status: 'active'
  },
  {
    id: 'FT003',
    partnerId: 'P006',
    partnerName: 'Apotek Maju Bersama',
    planType: 'Standard',
    startDate: new Date('2025-03-01'),
    endDate: new Date('2025-04-01'),
    daysLeft: 0,
    status: 'expired'
  },
  {
    id: 'FT004',
    partnerId: 'P007',
    partnerName: 'Apotek Simpang Lima',
    planType: 'Premium',
    startDate: new Date('2025-04-15'),
    endDate: new Date('2025-04-22'),
    daysLeft: 7,
    status: 'expiring'
  },
  {
    id: 'FT005',
    partnerId: 'P008',
    partnerName: 'Apotek Keluarga Sehat',
    planType: 'Standard',
    startDate: new Date('2025-03-10'),
    endDate: new Date('2025-04-10'),
    daysLeft: 0,
    status: 'converted'
  }
];}

/**
 * Página principal de facturación
 * Utiliza el esquema de colores rojo-naranja (from-red-600 to-orange-500)
 */

// Tipe data
interface Invoice {
  id: string;
  partnerId: string;
  partnerName: string;
  subscriptionPackage: string;
  amount: number;
  status: string;
  createdAt: Date;
  paidAt?: Date;
  dueDate: Date;
}

interface FreeTrialPharmacy {
  id: string;
  partnerId: string;
  partnerName: string;
  startDate: Date;
  endDate: Date;
  status: string;
  name?: string; // Property tambahan untuk memenuhi persyaratan tipe
  daysLeft?: number;
  planType?: string;
  modules?: string[];
  features?: string[];
  maxUsers?: number;
  maxPharmacies?: number;
}

interface BillingStats {
  totalPaid: number;
  countPaid: number;
  totalPending: number;
  countPending: number;
  totalOverdue: number;
  countOverdue: number;
  activeTrials: number;
}

type TabType = 'paid' | 'trial';

// Data fallback
const fallbackStats: BillingStats = {
  totalPaid: 5250000,
  countPaid: 12,
  totalPending: 3750000,
  countPending: 8,
  totalOverdue: 1250000,
  countOverdue: 3,
  activeTrials: 8
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-001',
    partnerId: 'P001',
    partnerName: 'Apotek Sehat',
    subscriptionPackage: 'Premium',
    amount: 500000,
    status: 'paid',
    createdAt: new Date('2025-04-01'),
    paidAt: new Date('2025-04-03'),
    dueDate: new Date('2025-04-10')
  },
  {
    id: 'INV-002',
    partnerId: 'P002',
    partnerName: 'Apotek Bahagia',
    subscriptionPackage: 'Basic',
    amount: 250000,
    status: 'pending',
    createdAt: new Date('2025-04-05'),
    dueDate: new Date('2025-04-15')
  },
  {
    id: 'INV-003',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    subscriptionPackage: 'Premium',
    amount: 500000,
    status: 'overdue',
    createdAt: new Date('2025-03-15'),
    dueDate: new Date('2025-03-25')
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT001',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    startDate: new Date('2025-03-15'),
    endDate: new Date('2025-04-15'),
    status: 'active',
    daysLeft: 15,
    planType: 'Premium',
    modules: ['Inventory', 'POS', 'Finance'],
    features: ['Unlimited Products', 'Cloud Backup', 'Analytics'],
    maxUsers: 5,
    maxPharmacies: 3
  },
  {
    id: 'FT002',
    partnerId: 'P004',
    partnerName: 'Apotek Makmur',
    startDate: new Date('2025-03-20'),
    endDate: new Date('2025-04-20'),
    status: 'expiring',
    daysLeft: 5,
    planType: 'Basic',
    modules: ['Inventory', 'POS'],
    features: ['Limited Products', 'Basic Reports'],
    maxUsers: 3,
    maxPharmacies: 1
  },
  {
    id: 'FT003',
    partnerId: 'P005',
    partnerName: 'Apotek Ceria',
    startDate: new Date('2025-03-25'),
    endDate: new Date('2025-04-25'),
    status: 'active',
    daysLeft: 18,
    planType: 'Standard',
    modules: ['Inventory', 'POS', 'Finance'],
    features: ['Standard Products', 'Basic Reports'],
    maxUsers: 4,
    maxPharmacies: 2
  }
];

// Format mata uang Rupiah
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Komponen Stats
const BillingStatsComponent: React.FC<{ stats: BillingStats, isLoading: boolean }> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm p-6 border border-red-100 animate-pulse">
            <div className="flex justify-between">
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/4"></div>
              </div>
              <div className="h-12 w-12 rounded-full bg-gray-200"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Total Terbayar */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">Total Terbayar</p>
            <h3 className="text-2xl font-bold text-green-600">{formatRupiah(stats.totalPaid)}</h3>
            <p className="text-xs text-gray-500 mt-1">{stats.countPaid} invoice</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-500">
            <FaCheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>
      
      {/* Menunggu Pembayaran */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">Menunggu Pembayaran</p>
            <h3 className="text-2xl font-bold text-yellow-600">{formatRupiah(stats.totalPending)}</h3>
            <p className="text-xs text-gray-500 mt-1">{stats.countPending} invoice pending</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-500">
            <FaCalendarAlt className="h-6 w-6" />
          </div>
        </div>
      </div>
      
      {/* Jatuh Tempo / Terlambat */}
      <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
        <div className="flex justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">Jatuh Tempo / Terlambat</p>
            <h3 className="text-2xl font-bold text-red-600">{formatRupiah(stats.totalOverdue)}</h3>
            <p className="text-xs text-gray-500 mt-1">{stats.countOverdue} invoice overdue</p>
          </div>
          <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center text-red-500">
            <FaExclamationTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Página principal de facturación
 * Utiliza el esquema de colores rojo-naranja (from-red-600 to-orange-500)
 */
import {
  FaPlus,
  FaFileInvoiceDollar,
  FaUsers,
  FaCheckCircle,
  FaCalendarAlt,
  FaExclamationTriangle,
  FaSearch,
  FaFilter,
  FaEye,
  FaDownload,
  FaCreditCard,
  FaStore
} from 'react-icons/fa';
import AdminLayout from '@/modules/partner-admin/components/layout/AdminLayout';

// Tipe data
interface Invoice {
  id: string;
  partnerId: string;
  partnerName: string;
  subscriptionPackage: string;
  amount: number;
  status: string;
  createdAt: Date;
  paidAt?: Date;
  dueDate: Date;
}

interface FreeTrialPharmacy {
  id: string;
  partnerId: string;
  partnerName: string;
  startDate: Date;
  endDate: Date;
  status: string;
  name?: string; // Property tambahan untuk memenuhi persyaratan tipe
  daysLeft?: number;
  planType?: string;
  modules?: string[];
  features?: string[];
  maxUsers?: number;
  maxPharmacies?: number;
}

interface BillingStats {
  paidTotal: number;
  pendingTotal: number;
  activeTrials: number;
}

type TabType = 'paid' | 'trial';

// Data fallback
const fallbackStats: BillingStats = {
  paidTotal: 5250000,
  pendingTotal: 3750000,
  activeTrials: 8
};

const fallbackInvoices: Invoice[] = [
  {
    id: 'INV-001',
    partnerId: 'P001',
    partnerName: 'Apotek Sehat',
    subscriptionPackage: 'Premium',
    amount: 500000,
    status: 'paid',
    createdAt: new Date('2025-04-01'),
    paidAt: new Date('2025-04-03'),
    dueDate: new Date('2025-04-10')
  },
  {
    id: 'INV-002',
    partnerId: 'P002',
    partnerName: 'Apotek Bahagia',
    subscriptionPackage: 'Basic',
    amount: 250000,
    status: 'pending',
    createdAt: new Date('2025-04-05'),
    dueDate: new Date('2025-04-15')
  }
];

const fallbackTrials: FreeTrialPharmacy[] = [
  {
    id: 'FT001',
    partnerId: 'P003',
    partnerName: 'Apotek Sejahtera',
    startDate: new Date('2025-03-15'),
    endDate: new Date('2025-04-15'),
    status: 'active',
    daysLeft: 15,
    planType: 'Premium',
    modules: ['Inventory', 'POS', 'Finance'],
    features: ['Unlimited Products', 'Cloud Backup', 'Analytics'],
    maxUsers: 5,
    maxPharmacies: 3
  },
  {
    id: 'FT002',
    partnerId: 'P004',
    partnerName: 'Apotek Makmur',
    startDate: new Date('2025-03-20'),
    endDate: new Date('2025-04-20'),
    status: 'expiring',
    daysLeft: 5,
    planType: 'Basic',
    modules: ['Inventory', 'POS'],
    features: ['Limited Products', 'Basic Reports'],
    maxUsers: 3,
    maxPharmacies: 1
  }
];

// Componentes locales
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  let bgColor = '';
  let textColor = '';
  
  switch (status.toLowerCase()) {
    case 'active':
    case 'paid':
      bgColor = 'bg-green-100';
      textColor = 'text-green-800';
      break;
    case 'pending':
    case 'expiring':
      bgColor = 'bg-yellow-100';
      textColor = 'text-yellow-800';
      break;
    case 'overdue':
    case 'expired':
      bgColor = 'bg-red-100';
      textColor = 'text-red-800';
      break;
    case 'canceled':
    case 'converted':
      bgColor = 'bg-gray-100';
      textColor = 'text-gray-800';
      break;
    default:
      bgColor = 'bg-blue-100';
      textColor = 'text-blue-800';
  }
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
      {status}
    </span>
  );
};

// Componente de pestañas
const BillingTabs: React.FC<{ activeTab: TabType; onTabChange: (tab: TabType) => void }> = ({ 
  activeTab, 
  onTabChange 
}) => {
  return (
    <div className="border-b border-red-100 mb-4">
      <nav className="-mb-px flex">
        <button
          onClick={() => onTabChange('paid')}
          className={`mr-8 py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'paid'
            ? 'border-red-600 text-red-600'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
        >
          <div className="flex items-center">
            <FaFileInvoiceDollar className="mr-2" />
            Langganan Berbayar
          </div>
        </button>
        <button
          onClick={() => onTabChange('trial')}
          className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'trial'
            ? 'border-red-600 text-red-600'
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
        >
          <div className="flex items-center">
            <FaStore className="mr-2" />
            Masa Uji Coba Gratis
          </div>
        </button>
      </nav>
    </div>
  );
};

// Componente de barra de búsqueda y filtro
const SearchAndFilter: React.FC<{
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  activeTab: TabType;
}> = ({ searchTerm, onSearchChange, statusFilter, onStatusFilterChange, activeTab }) => {
  return (
    <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0 mb-4">
      {/* Search */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <FaSearch className="text-gray-400" />
        </div>
        <input
          type="text"
          className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 w-full md:w-64"
          placeholder={activeTab === 'paid' ? "Cari faktur..." : "Cari apotek..."}
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      
      {/* Filters */}
      <div className="flex items-center space-x-2">
        <div className="flex items-center">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaFilter className="text-gray-400" />
            </div>
            <select
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
            >
              <option value="all">Semua Status</option>
              {activeTab === 'paid' ? (
                <>
                  <option value="pending">Pending</option>
                  <option value="paid">Lunas</option>
                  <option value="overdue">Terlambat</option>
                  <option value="canceled">Dibatalkan</option>
                </>
              ) : (
                <>
                  <option value="active">Aktif</option>
                  <option value="expiring">Akan Berakhir</option>
                  <option value="expired">Berakhir</option>
                  <option value="converted">Dikonversi</option>
                </>
              )}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

// Componente tabla de facturas
const InvoicesTable: React.FC<{
  invoices: Invoice[];
  loading: boolean;
  onPayInvoice: (id: string) => void;
}> = ({ invoices, loading, onPayInvoice }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="text-center py-10 bg-white">
        <FaFileInvoiceDollar className="mx-auto h-10 w-10 text-gray-300 mb-2" />
        <p className="text-gray-500">No hay facturas disponibles</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Factura
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Farmacia
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Paquete
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Monto
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estado
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Fecha de Vencimiento
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {invoices.map((invoice) => (
            <tr key={invoice.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">{invoice.id}</div>
                <div className="text-sm text-gray-500">{invoice.createdAt.toLocaleDateString()}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-900">{invoice.partnerName}</div>
                <div className="text-sm text-gray-500">ID: {invoice.partnerId}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {invoice.subscriptionPackage}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {formatRupiah(invoice.amount)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={invoice.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {invoice.dueDate.toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex space-x-2">
                  <button 
                    className="text-red-600 hover:text-red-900"
                    title="Ver detalles"
                  >
                    <FaEye />
                  </button>
                  <button 
                    className="text-green-600 hover:text-green-900"
                    title="Descargar factura"
                  >
                    <FaDownload />
                  </button>
                  {invoice.status === 'pending' && (
                    <button 
                      onClick={() => onPayInvoice(invoice.id)}
                      className="text-blue-600 hover:text-blue-900"
                      title="Pagar factura"
                    >
                      <FaCreditCard />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Componente tabla de ensayos gratuitos
const FreeTrialsTable: React.FC<{
  freeTrials: FreeTrialPharmacy[];
  loading: boolean;
  onConvertTrial: (id: string) => void;
  onExtendTrial: (id: string) => void;
}> = ({ freeTrials, loading, onConvertTrial, onExtendTrial }) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (freeTrials.length === 0) {
    return (
      <div className="text-center py-10 bg-white">
        <FaStore className="mx-auto h-10 w-10 text-gray-300 mb-2" />
        <p className="text-gray-500">No hay farmacias en periodo de prueba</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Farmacia
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Periodo
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estado
            </th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {freeTrials.map((trial) => (
            <tr key={trial.id}>
              <td className="px-6 py-4">
                <div className="text-sm font-medium text-gray-900">{trial.partnerName}</div>
                <div className="text-sm text-gray-500">ID: {trial.partnerId}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {trial.startDate.toLocaleDateString()} - {trial.endDate.toLocaleDateString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <StatusBadge status={trial.status} />
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex space-x-3">
                  <button
                    onClick={() => onExtendTrial(trial.id)}
                    className="text-yellow-600 hover:text-yellow-900"
                    title="Extender periodo"
                  >
                    <FaCalendarAlt />
                  </button>
                  <button
                    onClick={() => onConvertTrial(trial.id)}
                    className="text-green-600 hover:text-green-900"
                    title="Convertir a pago"
                  >
                    <FaFileInvoiceDollar />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Función para formatear moneda
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Componente de estadísticas de facturación
const BillingStatsComponent: React.FC<{
  stats: BillingStats;
  isLoading: boolean;
}> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse bg-gray-100 h-24 rounded-lg"></div>
        ))}
      </div>
    );
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-white p-4 rounded-lg shadow-sm border border-red-100">
        <div className="flex items-center">
          <div className="p-2 rounded-md bg-gradient-to-r from-green-500 to-green-400 text-white">
            <FaCheckCircle className="h-5 w-5" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Total Pagado</p>
            <p className="text-xl font-semibold">{formatRupiah(stats.paidTotal)}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-sm border border-red-100">
        <div className="flex items-center">
          <div className="p-2 rounded-md bg-gradient-to-r from-yellow-500 to-yellow-400 text-white">
            <FaExclamationTriangle className="h-5 w-5" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Total Pendiente</p>
            <p className="text-xl font-semibold">{formatRupiah(stats.pendingTotal)}</p>
          </div>
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow-sm border border-red-100">
        <div className="flex items-center">
          <div className="p-2 rounded-md bg-gradient-to-r from-red-600 to-orange-500 text-white">
            <FaUsers className="h-5 w-5" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500">Pruebas Activas</p>
            <p className="text-xl font-semibold">{stats.activeTrials}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Página principal de facturación
const BillingPage: NextPageWithLayout = () => {
  const router = useRouter();
  const toast = useToast();
  
  // Estado para pestañas y datos
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  
  // Estados para los datos
  const [billingStats, setBillingStats] = useState<BillingStats>(fallbackStats);
  const [invoices, setInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [freeTrials, setFreeTrials] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  
  // Función para cargar los datos de facturación
  const fetchBillingData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Cargar estadísticas
      const statsResponse = await axios.get('/api/billing/stats');
      if (statsResponse.data) {
        setBillingStats(statsResponse.data);
      }
      
      // Cargar facturas
      const invoicesResponse = await axios.get('/api/billing/invoices', {
        params: {
          page: currentPage,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          search: searchTerm || undefined
        }
      });
      if (invoicesResponse.data && invoicesResponse.data.invoices) {
        setInvoices(invoicesResponse.data.invoices);
      }
      
      // Cargar pruebas gratuitas
      const trialsResponse = await axios.get('/api/billing/free-trials', {
        params: {
          page: currentPage,
          status: statusFilter !== 'all' ? statusFilter : undefined,
          search: searchTerm || undefined
        }
      });
      if (trialsResponse.data && trialsResponse.data.freeTrials) {
        setFreeTrials(trialsResponse.data.freeTrials);
      }
    } catch (error) {
      console.error('Error al cargar datos de facturación:', error);
      toast({
        title: 'Error',
        description: 'No se pudieron cargar los datos de facturación',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
      // Usar datos de respaldo
      setBillingStats(fallbackStats);
      setInvoices(fallbackInvoices);
      setFreeTrials(fallbackTrials);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, statusFilter, searchTerm, toast]);
  
  // Cargar datos al montar o cuando cambian los filtros
  useEffect(() => {
    fetchBillingData();
  }, [fetchBillingData]);
  
  // Gestionar el cambio de pestaña
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchTerm('');
    setStatusFilter('all');
  };
  
  // Manejar el pago de una factura
  const handlePayInvoice = async (invoiceId: string) => {
    try {
      setIsLoading(true);
      const response = await axios.post(`/api/billing/invoices/${invoiceId}/pay`);
      if (response.data && response.data.success) {
        toast({
          title: 'Pago procesado',
          description: 'La factura ha sido pagada correctamente',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        fetchBillingData();
      }
    } catch (error) {
      console.error('Error al procesar el pago:', error);
      toast({
        title: 'Error',
        description: 'No se pudo procesar el pago',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Manejar la conversión de una prueba a suscripción pagada
  const handleConvertTrial = async (trialId: string) => {
    try {
      setIsLoading(true);
      const response = await axios.post(`/api/billing/free-trials/${trialId}/convert`);
      if (response.data && response.data.success) {
        toast({
          title: 'Conversión exitosa',
          description: 'La farmacia ha sido convertida a suscripción pagada',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        fetchBillingData();
      }
    } catch (error) {
      console.error('Error al convertir prueba:', error);
      toast({
        title: 'Error',
        description: 'No se pudo convertir la prueba a suscripción pagada',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Manejar la extensión de una prueba
  const handleExtendTrial = async (trialId: string) => {
    try {
      setIsLoading(true);
      const response = await axios.post(`/api/billing/free-trials/${trialId}/extend`, {
        days: 30 // Extensión de 30 días
      });
      if (response.data && response.data.success) {
        toast({
          title: 'Extensión exitosa',
          description: 'El período de prueba ha sido extendido por 30 días',
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        fetchBillingData();
      }
    } catch (error) {
      console.error('Error al extender prueba:', error);
      toast({
        title: 'Error',
        description: 'No se pudo extender el período de prueba',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Filtrar datos según el término de búsqueda y filtro de estado
  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = searchTerm
      ? invoice.partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.id.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    
    const matchesStatus = statusFilter !== 'all'
      ? invoice.status.toLowerCase() === statusFilter.toLowerCase()
      : true;
    
    return matchesSearch && matchesStatus;
  });
  
  const filteredFreeTrials = freeTrials.filter(trial => {
    const matchesSearch = searchTerm
      ? trial.partnerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trial.id.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    
    const matchesStatus = statusFilter !== 'all'
      ? trial.status.toLowerCase() === statusFilter.toLowerCase()
      : true;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Administración de Facturación</h1>
        <p className="text-gray-600">Gestione facturas y períodos de prueba gratuitos</p>
      </div>
      
      {/* Estadísticas */}
      <BillingStatsComponent stats={billingStats} isLoading={isLoading} />
      
      {/* Tabs */}
      <BillingTabs activeTab={activeTab} onTabChange={handleTabChange} />
      
      {/* Sección de Facturas */}
      {activeTab === 'paid' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Facturas</h2>
            <Link href="/partner-admin/billing/new-invoice">
              <a className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                <FaPlus className="-ml-1 mr-2 h-5 w-5" />
                Nueva Factura
              </a>
            </Link>
          </div>
          
          <SearchAndFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            activeTab={activeTab}
          />
          
          <div className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
            <InvoicesTable
              invoices={filteredInvoices}
              loading={isLoading}
              onPayInvoice={handlePayInvoice}
            />
          </div>
        </div>
      )}
      
      {/* Sección de Pruebas Gratuitas */}
      {activeTab === 'trial' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Farmacias en Período de Prueba</h2>
            <Link href="/partner-admin/billing/new-trial">
              <a className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
                <FaPlus className="-ml-1 mr-2 h-5 w-5" />
                Nueva Prueba
              </a>
            </Link>
          </div>
          
          <SearchAndFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            activeTab={activeTab}
          />
          
          <div className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
            <FreeTrialsTable
              freeTrials={filteredFreeTrials}
              loading={isLoading}
              onConvertTrial={handleConvertTrial}
              onExtendTrial={handleExtendTrial}
            />
          </div>
        </div>
      )}
};

const BillingPageWithLayout: NextPage & {
  
  // State para tab y datos
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  // State para invoice
  const [invoices, setInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [isInvoicesLoading, setIsInvoicesLoading] = useState(true);
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('');
  const [invoiceCurrentPage, setInvoiceCurrentPage] = useState(1);
  const [invoiceTotalPages, setInvoiceTotalPages] = useState(1);
  const invoicesPerPage = 10;

  // State para free trial
  const [freeTrialPharmacies, setFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  const [filteredFreeTrialPharmacies, setFilteredFreeTrialPharmacies] = 
    useState<FreeTrialPharmacy[]>(fallbackTrials);
  const [isFreeTrialsLoading, setIsFreeTrialsLoading] = useState(true);
  const [freeTrialSearchTerm, setFreeTrialSearchTerm] = useState('');
  const [freeTrialStatusFilter, setFreeTrialStatusFilter] = useState('');
  const [freeTrialCurrentPage, setFreeTrialCurrentPage] = useState(1);
  const [freeTrialTotalPages, setFreeTrialTotalPages] = useState(1);
  const freeTrialsPerPage = 10;

  // Función paginación
  const paginate = (items: any[], page: number, perPage: number) => {
    const startIndex = (page - 1) * perPage;
    return items.slice(startIndex, startIndex + perPage);
        10, 
        freeTrialSearchTerm
      );
      
      setFreeTrials(result.freeTrials);
      setFreeTrialTotalPages(result.totalPages);
    } catch (error) {
      console.error('Error cargando trials:', error);
      alert('Error al cargar las apoteks en prueba. Usando datos de respaldo.');
    } finally {
      setIsLoading(false);
    }
  }, [freeTrialCurrentPage, freeTrialSearchTerm]);
  
  // Cargar datos iniciales
  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);
  
  useEffect(() => {
    if (activeTab === 'trial') {
      loadFreeTrials();
    }
  }, [activeTab, loadFreeTrials]);
  
  // Manejar cambio de tabs
  const handleTabChange = (tab: 'paid' | 'trial') => {
    setActiveTab(tab);
    if (tab === 'paid') {
      loadInvoices();
    } else {
      loadFreeTrials();
    }
  };
  
  // Resetear filtros
  const clearFilters = () => {
    if (activeTab === 'paid') {
      setSearchTerm('');
      setFilterStatus('all');
      setFilterPeriod('all');
    } else {
      setFreeTrialSearchTerm('');
    }
  };
  
  // Convertir trial a paid
  const handleConvertToPaid = async (id: string) => {
    if (confirm('¿Está seguro que desea convertir esta apotek a suscripción paga?')) {
      try {
        await convertTrialToPaid(id, 'basic', '1 Bulan');
        alert('Apotek convertida a suscripción paga exitosamente');
        loadFreeTrials();
        // Recargar facturas también ya que se creó una nueva
        loadInvoices();
      } catch (error) {
        console.error('Error convirtiendo a pago:', error);
        alert('Error al convertir la apotek a suscripción paga');
      }
    }
  };
  
  // Extender periodo de prueba
  const handleExtendTrial = async (id: string) => {
    const days = prompt('Ingrese cantidad de días a extender:', '14');
    if (days !== null) {
      try {
        await extendFreeTrial(id, parseInt(days));
        alert(`Periodo de prueba extendido por ${days} días`);
        loadFreeTrials();
      } catch (error) {
        console.error('Error extendiendo periodo de prueba:', error);
        alert('Error al extender el periodo de prueba');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Penagihan & Langganan</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola penagihan dan langganan apotek partner
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex">
          <Link href="/partner-admin/billing/new-invoice">
            <a className="inline-flex items-center bg-gradient-to-r from-red-600 to-orange-500 hover:opacity-90 
                          text-white px-4 py-2 rounded-md shadow-sm"
            >
              <FaPlus className="mr-2" /> Buat Invoice Baru
            </a>
          </Link>
        </div>
      </div>
      
      {/* Tabs */}
      <BillingTabs activeTab={activeTab} onTabChange={handleTabChange} />
      
      {/* Content */}
      <div className="space-y-6">
        {activeTab === 'paid' && (
          <>
            <BillingStatsComponent stats={billingStats} />
            
            <SearchAndFilter 
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filterStatus={filterStatus}
              setFilterStatus={setFilterStatus}
              filterPeriod={filterPeriod}
              setFilterPeriod={setFilterPeriod}
              clearFilters={clearFilters}
              activeTab={activeTab}
            />
            
            <InvoicesTable 
              invoices={invoices}
              isLoading={isLoading}
              currentPage={invoiceCurrentPage}
              totalPages={invoiceTotalPages}
              onPageChange={setInvoiceCurrentPage}
            />
          </>
        )}
        
        {activeTab === 'trial' && (
          <>
            <SearchAndFilter 
              searchTerm={freeTrialSearchTerm}
              setSearchTerm={setFreeTrialSearchTerm}
              filterStatus={'all'}
              setFilterStatus={() => {}}
              filterPeriod={'all'}
              setFilterPeriod={() => {}}
              clearFilters={clearFilters}
              activeTab={activeTab}
            />
            
            <FreeTrialsTable 
              freeTrials={freeTrials}
              isLoading={isLoading}
              onConvertToPaid={handleConvertToPaid}
              onExtendTrial={handleExtendTrial}
            />
          </>
        )}
      </div>
    </div>
  );
};

// Configurar el layout para esta página
BillingPage.getLayout = function getLayout(page: React.ReactElement) {
  return <AdminLayout>{page}</AdminLayout>;
};

export default BillingPage;

const BillingPage: React.FC = () => {
  const router = useRouter();
  const toast = useToast();
  
  // State para tab y datos
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  // State para invoice
  const [invoices, setInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>(fallbackInvoices);
  const [isInvoicesLoading, setIsInvoicesLoading] = useState(true);
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('');
  const [invoiceCurrentPage, setInvoiceCurrentPage] = useState(1);
  const [invoiceTotalPages, setInvoiceTotalPages] = useState(1);
  const invoicesPerPage = 10;

  // State para free trial
  const [freeTrialPharmacies, setFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>(fallbackTrials);
  const [filteredFreeTrialPharmacies, setFilteredFreeTrialPharmacies] = 
    useState<FreeTrialPharmacy[]>(fallbackTrials);
  const [isFreeTrialsLoading, setIsFreeTrialsLoading] = useState(true);
  const [freeTrialSearchTerm, setFreeTrialSearchTerm] = useState('');
  const [freeTrialStatusFilter, setFreeTrialStatusFilter] = useState('');
  const [freeTrialCurrentPage, setFreeTrialCurrentPage] = useState(1);
  const [freeTrialTotalPages, setFreeTrialTotalPages] = useState(1);
  const freeTrialsPerPage = 10;

  // Función paginación
  const paginate = (items: any[], page: number, perPage: number) => {
    const startIndex = (page - 1) * perPage;
    return items.slice(startIndex, startIndex + perPage);
  };

  // Funciones para limpiar filtros
  const clearInvoiceFilters = () => {
    setInvoiceSearchTerm('');
    setInvoiceStatusFilter('');
    setFilteredInvoices(invoices);
    setInvoiceCurrentPage(1);
  };

  const clearFreeTrialFilters = () => {
    setFreeTrialSearchTerm('');
    setFreeTrialStatusFilter('');
    setFilteredFreeTrialPharmacies(freeTrialPharmacies);
    setFreeTrialCurrentPage(1);
  };

  // Función para ver detalles de invoice
  const viewInvoiceDetails = (id: string) => {
    router.push(`/partner-admin/billing/invoice/${id}`);
  };

  // Función para descargar invoice
  const downloadInvoice = (id: string) => {
    // Implementación de descarga de factura (ejemplo)
    toast({
      title: 'Download Berhasil',
      description: `Invoice ${id} telah berhasil diunduh`,
      status: 'success',
      duration: 3000,
      isClosable: true,
      position: 'top-right',
    });
  };

  // Función para ver detalles de free trial
  const viewFreeTrialDetails = (id: string) => {
    router.push(`/partner-admin/billing/free-trial/${id}`);
  };

  // Función para convertir trial a paid
  const convertTrialToPaid = async (id: string) => {
    try {
      setIsFreeTrialsLoading(true);
      // Llamada a API para convertir trial a pago
      await axios.post('/api/billing/convert-trial', { id });
      
      toast({
        title: 'Berhasil Diupgrade',
        description: 'Apotek telah berhasil diupgrade ke langganan berbayar',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refrescar datos
      fetchFreeTrialPharmacies();
      fetchInvoices();
      fetchStats();
    } catch (error) {
      console.error('Error converting trial:', error);
      toast({
        title: 'Gagal Mengupgrade',
        description: 'Terjadi kesalahan saat mengupgrade apotek',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };

  // Función para extender free trial
  const extendFreeTrial = async (id: string) => {
    try {
      setIsFreeTrialsLoading(true);
      
      // Diálogo de confirmación para número de días
      const days = window.prompt('Masukkan jumlah hari perpanjangan:', '30');
      if (!days || isNaN(Number(days))) return;
      
      // Llamada a API para extender trial
      await axios.post('/api/billing/extend-trial', { id, days: Number(days) });
      
      toast({
        title: 'Masa Uji Coba Diperpanjang',
        description: `Masa uji coba berhasil diperpanjang ${days} hari`,
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refrescar datos
      fetchFreeTrialPharmacies();
      fetchStats();
    } catch (error) {
      console.error('Error extending trial:', error);
      toast({
        title: 'Gagal Memperpanjang',
        description: 'Terjadi kesalahan saat memperpanjang masa uji coba',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  };

  // Función para procesar pago de factura
  const payInvoice = async (id: string) => {
    try {
      setIsInvoicesLoading(true);
      
      // Llamada a API para pagar factura
      await axios.post('/api/billing/pay-invoice', { id });
      
      toast({
        title: 'Pembayaran Berhasil',
        description: 'Invoice telah berhasil dibayar',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refrescar datos
      fetchInvoices();
      fetchStats();
    } catch (error) {
      console.error('Error paying invoice:', error);
      toast({
        title: 'Pembayaran Gagal',
        description: 'Terjadi kesalahan saat memproses pembayaran',
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsInvoicesLoading(false);
    }
  };

  // Obtener datos estadísticos
  const fetchStats = useCallback(async () => {
    setIsStatsLoading(true);
    try {
      const response = await axios.get('/api/billing/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Usar datos fallback
      setStats(fallbackStats);
      toast({
        title: 'Tidak dapat memuat statistik',
        description: 'Menggunakan data lokal sebagai fallback',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsStatsLoading(false);
    }
  }, [toast]);

  // Obtener datos de facturas
  const fetchInvoices = useCallback(async () => {
    setIsInvoicesLoading(true);
    try {
      const response = await axios.get('/api/billing/invoices');
      const data = response.data;
      setInvoices(data);
      setFilteredInvoices(data);
      setInvoiceTotalPages(Math.ceil(data.length / invoicesPerPage));
    } catch (error) {
      console.error('Error fetching invoices:', error);
      // Usar datos fallback
      setInvoices(fallbackInvoices);
      setFilteredInvoices(fallbackInvoices);
      setInvoiceTotalPages(Math.ceil(fallbackInvoices.length / invoicesPerPage));
      toast({
        title: 'Tidak dapat memuat invoice',
        description: 'Menggunakan data lokal sebagai fallback',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsInvoicesLoading(false);
    }
  }, [toast, invoicesPerPage]);

  // Obtener datos de farmacias en prueba gratuita
  const fetchFreeTrialPharmacies = useCallback(async () => {
    setIsFreeTrialsLoading(true);
    try {
      const response = await axios.get('/api/billing/free-trials');
      const data = response.data;
      setFreeTrialPharmacies(data);
      setFilteredFreeTrialPharmacies(data);
      setFreeTrialTotalPages(Math.ceil(data.length / freeTrialsPerPage));
    } catch (error) {
      console.error('Error fetching free trials:', error);
      // Usar datos fallback
      setFreeTrialPharmacies(fallbackTrials);
      setFilteredFreeTrialPharmacies(fallbackTrials);
      setFreeTrialTotalPages(Math.ceil(fallbackTrials.length / freeTrialsPerPage));
      toast({
        title: 'Tidak dapat memuat data trial',
        description: 'Menggunakan data lokal sebagai fallback',
        status: 'warning',
        duration: 3000,
        isClosable: true,
        position: 'top-right',
      });
    } finally {
      setIsFreeTrialsLoading(false);
    }
  }, [toast, freeTrialsPerPage]);

  // Filtrar facturas basado en búsqueda y estado
  useEffect(() => {
    if (invoices.length > 0) {
      let filtered = [...invoices];
      
      // Filtro por término de búsqueda
      if (invoiceSearchTerm) {
        const term = invoiceSearchTerm.toLowerCase();
        filtered = filtered.filter(
          (invoice) => 
            invoice.id.toLowerCase().includes(term) ||
            invoice.partnerName.toLowerCase().includes(term)
        );
      }
      
      // Filtro por estado
      if (invoiceStatusFilter) {
        filtered = filtered.filter(
          (invoice) => invoice.status === invoiceStatusFilter
        );
      }
      
      setFilteredInvoices(filtered);
      setInvoiceTotalPages(Math.ceil(filtered.length / invoicesPerPage));
      setInvoiceCurrentPage(1); // Resetear a primera página cuando cambian los filtros
    }
  }, [invoiceSearchTerm, invoiceStatusFilter, invoices, invoicesPerPage]);
  
  // Filtrar farmacias en prueba gratuita basado en búsqueda y estado
  useEffect(() => {
    if (freeTrialPharmacies.length > 0) {
      let filtered = [...freeTrialPharmacies];
      
      // Filtro por término de búsqueda
      if (freeTrialSearchTerm) {
        const term = freeTrialSearchTerm.toLowerCase();
        filtered = filtered.filter(
          (pharmacy) => pharmacy.partnerName.toLowerCase().includes(term)
        );
      }
      
      // Filtro por estado
      if (freeTrialStatusFilter) {
        filtered = filtered.filter(
          (pharmacy) => pharmacy.status === freeTrialStatusFilter
        );
      }
      
      setFilteredFreeTrialPharmacies(filtered);
      setFreeTrialTotalPages(Math.ceil(filtered.length / freeTrialsPerPage));
      setFreeTrialCurrentPage(1); // Resetear a primera página cuando cambian los filtros
    }
  }, [freeTrialSearchTerm, freeTrialStatusFilter, freeTrialPharmacies, freeTrialsPerPage]);

  // Cargar datos al montar la página y cuando cambia la pestaña
  useEffect(() => {
    fetchStats();
    
    if (activeTab === 'paid') {
      fetchInvoices();
    } else {
      fetchFreeTrialPharmacies();
    }
  }, [activeTab, fetchStats, fetchInvoices, fetchFreeTrialPharmacies]);

  // Datos paginados
  const paginatedInvoices = paginate(
    filteredInvoices,
    invoiceCurrentPage,
    invoicesPerPage
  );
  
  const paginatedFreeTrials = paginate(
    filteredFreeTrialPharmacies,
    freeTrialCurrentPage,
    freeTrialsPerPage
  );

// Komponen Badge Status
const StatusBadge = ({ status }: { status: string }) => {
  const getStatusStyle = () => {
    switch(status) {
      case 'paid': 
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending': 
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'overdue': 
        return 'bg-red-100 text-red-800 border-red-200';
      case 'canceled': 
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default: 
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  return (
    <span className={`text-xs px-2 py-1 rounded-full border ${getStatusStyle()}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

  return (
    <AdminLayout>
      <div className="space-y-6 p-6">
        {/* Encabezado y botones de acción */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl font-bold">Manajemen Billing</h1>
          <div className="flex flex-col sm:flex-row gap-2">
            <button 
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-lg hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              onClick={() => router.push('/partner-admin/billing/create-invoice')}
            >
              <FaPlus className="inline-block mr-2" />
              Buat Invoice Baru
            </button>
            <button 
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-lg hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              onClick={() => router.push('/partner-admin/billing/add-free-trial')}
            >
              <FaPlus className="inline-block mr-2" />
              Tambah Free Trial
            </button>
          </div>
        </div>
        
        {/* Estadísticas de facturación */}
        <BillingStatsComponent stats={stats} isLoading={isStatsLoading} />
        
        {/* Pestañas de navegación */}
        <BillingTabs activeTab={activeTab} onTabChange={setActiveTab} />
        
        {/* Búsqueda y filtro */}
        {activeTab === 'paid' ? (
          <SearchAndFilter
            searchTerm={invoiceSearchTerm}
            onSearchChange={setInvoiceSearchTerm}
            statusFilter={invoiceStatusFilter}
            onStatusFilterChange={setInvoiceStatusFilter}
            activeTab={activeTab}
            onClearFilters={clearInvoiceFilters}
          />
        ) : (
          <SearchAndFilter
            searchTerm={freeTrialSearchTerm}
            onSearchChange={setFreeTrialSearchTerm}
            statusFilter={freeTrialStatusFilter}
            onStatusFilterChange={setFreeTrialStatusFilter}
            activeTab={activeTab}
            onClearFilters={clearFreeTrialFilters}
          />
        )}
        
        {/* Contenedor principal */}
        <div className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
          {/* Contenido basado en la pestaña activa */}
          {activeTab === 'paid' ? (
            <div className="p-4">
              <InvoicesTable
                invoices={paginatedInvoices}
                loading={isInvoicesLoading} 
                onPayInvoice={payInvoice}
                onViewDetails={viewInvoiceDetails}
                onDownload={downloadInvoice}
              />
              
              {/* Paginación */}
              {filteredInvoices.length > invoicesPerPage && (
                <Pagination
                  currentPage={invoiceCurrentPage}
                  totalPages={invoiceTotalPages}
                  onPageChange={setInvoiceCurrentPage}
                />
              )}
            </div>
          ) : (
            <div className="p-4">
              <FreeTrialsTable 
                freeTrials={paginatedFreeTrials}
                loading={isFreeTrialsLoading}
                onConvertTrial={convertTrialToPaid}
                onExtendTrial={extendFreeTrial}
                onViewDetails={viewFreeTrialDetails}
              />
              
              {/* Paginación */}
              {filteredFreeTrialPharmacies.length > freeTrialsPerPage && (
                <Pagination
                  currentPage={freeTrialCurrentPage}
                  totalPages={freeTrialTotalPages}
                  onPageChange={setFreeTrialCurrentPage}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

// Configuración del layout para Next.js
BillingPage.getLayout = (page: ReactElement) => {
  return page;
};

export default BillingPage;
  const [freeTrialPharmacies, setFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>([]);
  const [filteredFreeTrialPharmacies, setFilteredFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const router = useRouter();
  const toast = useToast();

  // Index of first and last item for pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredInvoices.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);

  // Pagination function
  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  // Function to clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterPeriod('all');
    setFilteredInvoices(invoices);
    setFilteredFreeTrialPharmacies(freeTrialPharmacies);
  };

  // Function untuk convert trial ke paid
  const convertTrialToPaid = async (id: string) => {
    if (confirm('Apakah Anda yakin ingin mengkonversi trial ini ke langganan berbayar?')) {
      try {
        setIsLoading(true);
        const response = await axios.post('/api/billing/free-trials/convert', {
          id,
          packageId: '3fa85f64-5717-4562-b3fc-2c963f66afa6', // Default package ID, ideally would be selected by user
          period: '1 Bulan'
        });
        
        toast({
          title: 'Berhasil',
          description: `Trial berhasil dikonversi ke langganan berbayar. Invoice: ${response.data.invoiceNumber}`,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Refresh data
        fetchFreeTrialPharmacies();
      } catch (error) {
        console.error('Error converting trial:', error);
        toast({
          title: 'Error',
          description: 'Gagal mengkonversi trial ke langganan berbayar',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Function untuk extend free trial
  const extendFreeTrial = async (id: string) => {
    const days = prompt('Masukkan jumlah hari perpanjangan:', '30');
    if (days !== null) {
      try {
        setIsLoading(true);
        const response = await axios.post('/api/billing/free-trials/extend', {
          id,
          extendDays: parseInt(days)
        });
        
        toast({
          title: 'Berhasil',
          description: response.data.message,
          status: 'success',
          duration: 5000,
          isClosable: true,
        });
        
        // Refresh data
        fetchFreeTrialPharmacies();
      } catch (error) {
        console.error('Error extending trial:', error);
        toast({
          title: 'Error',
          description: 'Gagal memperpanjang masa trial',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Handle filter changes
  useEffect(() => {
    if (activeTab === 'paid') {
      let filtered = [...invoices];

      // Filter by status
      if (filterStatus !== 'all') {
        filtered = filtered.filter(invoice => invoice.status === filterStatus);
      }

      // Filter by period
      if (filterPeriod !== 'all') {
        filtered = filtered.filter(invoice => invoice.period === filterPeriod);
      }

      // Filter by search term
      if (searchTerm) {
        filtered = filtered.filter(invoice => 
          invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) || 
          invoice.partner.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      setFilteredInvoices(filtered);
      setCurrentPage(1); // Reset to first page when filtering
    } else {
      let filtered = [...freeTrialPharmacies];

      // Filter by search term
      if (searchTerm) {
        filtered = filtered.filter(pharmacy => 
          pharmacy.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
          pharmacy.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pharmacy.location.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      setFilteredFreeTrialPharmacies(filtered);
    }
  }, [activeTab, searchTerm, filterStatus, filterPeriod, invoices, freeTrialPharmacies]);

  // Fetch invoice data
  const fetchInvoices = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/billing/invoices', {
        params: {
          page: 1,
          limit: 50,
          // Additional params can be added for server-side filtering
        }
      });

      setInvoices(response.data.invoices);
      setFilteredInvoices(response.data.invoices);
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      // Fallback to mock data
      setInvoices(fallbackInvoices);
      setFilteredInvoices(fallbackInvoices);
      setStats(fallbackStats);
      
      toast({
        title: 'Error',
        description: 'Gagal memuat data invoice, menggunakan data cadangan',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch free trial pharmacy data
  const fetchFreeTrialPharmacies = async () => {
    try {
      const response = await axios.get('/api/billing/free-trials', {
        params: {
          page: 1,
          limit: 50
        }
      });

      setFreeTrialPharmacies(response.data.freeTrials);
      setFilteredFreeTrialPharmacies(response.data.freeTrials);
    } catch (error) {
      console.error('Error fetching free trial pharmacies:', error);
      // Fallback to mock data
      setFreeTrialPharmacies(fallbackTrials);
      setFilteredFreeTrialPharmacies(fallbackTrials);
      
      toast({
        title: 'Error',
        description: 'Gagal memuat data apotek trial, menggunakan data cadangan',
        status: 'warning',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  // Load data on initial render and tab change
  useEffect(() => {
    if (activeTab === 'paid') {
      fetchInvoices();
    } else {
  
  // Fetch free trial pharmacies
  useEffect(() => {
    if (activeTab === 'trial') {
      const fetchFreeTrialPharmacies = async () => {
        try {
          const response = await axios.get('https://example.com/api/free-trial-pharmacies');
          const freeTrialPharmacies = response.data;
          setFreeTrialPharmacies(freeTrialPharmacies);
          setFilteredFreeTrialPharmacies(freeTrialPharmacies);
        } catch (error) {
          console.error(error);
          setFreeTrialPharmacies([]);
          setFilteredFreeTrialPharmacies([]);
        }
      };
      
      fetchFreeTrialPharmacies();
    }
  }, [activeTab]);
  
  // Apply filters untuk invoice
  useEffect(() => {
    let results: Invoice[] = invoices;
    
    // Apply search term filter
    if (searchTerm) {
      results = results.filter(invoice => 
        invoice.partner.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (filterStatus !== 'all') {
      results = results.filter(invoice => invoice.status === filterStatus);
    }
    
    // Apply period filter
    if (filterPeriod !== 'all') {
      results = results.filter(invoice => invoice.period === filterPeriod);
    }
    
    setFilteredInvoices(results);
    setCurrentPage(1); // Reset to first page on filter change
  }, [searchTerm, filterStatus, filterPeriod, invoices]);
  
  // Apply filters untuk free trial pharmacies
  useEffect(() => {
    if (searchTerm) {
      const filtered = freeTrialPharmacies.filter(pharmacy => 
        pharmacy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pharmacy.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pharmacy.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredFreeTrialPharmacies(filtered);
    } else {
      setFilteredFreeTrialPharmacies(freeTrialPharmacies);
    }
  }, [searchTerm, freeTrialPharmacies]);
  
  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredInvoices.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  
  // Calculate statistics
  const stats = {
    totalPaid: invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0),
    totalPending: invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0),
    totalOverdue: invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.amount, 0),
    countPending: invoices.filter(inv => inv.status === 'pending').length,
    countOverdue: invoices.filter(inv => inv.status === 'overdue').length
  };

  return (
    <AdminLayout>
      <div className="space-y-6 p-6">
        {/* Header dan Tombol Tambah */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Manajemen Billing</h1>
          <div className="flex space-x-2">
            <Link 
              href="/partner-admin/billing/create" 
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-4 py-2 rounded-md text-sm hover:opacity-90 flex items-center"
            >
              <FaPlus className="mr-2" /> Buat Invoice
            </Link>
          </div>
        </div>
        
        {/* Billing Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Terbayar</p>
                <h3 className="text-2xl font-bold text-green-600">{formatRupiah(stats.totalPaid)}</h3>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-500">
                <FaCheckCircle className="h-6 w-6" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Menunggu Pembayaran</p>
                <h3 className="text-2xl font-bold text-yellow-600">{formatRupiah(stats.totalPending)}</h3>
                <p className="text-xs text-gray-500 mt-1">{stats.countPending} invoice pending</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-500">
                <FaCalendarAlt className="h-6 w-6" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6 border border-red-100">
            <div className="flex justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Jatuh Tempo / Terlambat</p>
                <h3 className="text-2xl font-bold text-red-600">{formatRupiah(stats.totalOverdue)}</h3>
                <p className="text-xs text-gray-500 mt-1">{stats.countOverdue} invoice overdue</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center text-red-500">
                <FaExclamationTriangle className="h-6 w-6" />
              </div>
            </div>
          </div>
        </div>
        
        {/* Search and Filter */}
        <div className="bg-white rounded-lg shadow-sm p-4 flex flex-col md:flex-row gap-4 items-end border border-red-100">
          <div className="flex-1 space-y-1">
            <label className="text-sm text-gray-600">Cari</label>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari berdasarkan ID atau nama..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
              <FaSearch className="absolute left-3 top-3 text-gray-400" />
            </div>
          </div>
          
          <div className="md:w-48 space-y-1">
            <label className="text-sm text-gray-600">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="canceled">Canceled</option>
            </select>
          </div>
          
          <div className="md:w-48 space-y-1">
            <label className="text-sm text-gray-600">Periode</label>
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Periode</option>
              <option value="1 Bulan">1 Bulan</option>
              <option value="3 Bulan">3 Bulan</option>
              <option value="6 Bulan">6 Bulan</option>
              <option value="1 Tahun">1 Tahun</option>
            </select>
          </div>
          
          <button 
            onClick={clearFilters}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center text-gray-700"
          >
            <FaFilter className="mr-2" /> Reset Filter
          </button>
        </div>

        {/* Navigasi Tab */}
        <div className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
          <div className="flex border-b border-red-100">
            <button
              onClick={() => setActiveTab('paid')}
              className={`px-6 py-3 text-sm font-medium flex items-center ${
                activeTab === 'paid' 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <FaFileInvoiceDollar className="mr-2" />
              Langganan Berbayar
            </button>
            <button
              onClick={() => setActiveTab('trial')}
              className={`px-6 py-3 text-sm font-medium flex items-center ${
                activeTab === 'trial' 
                  ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white' 
                  : 'text-gray-700 hover:bg-red-50 hover:text-red-600'
              }`}
            >
              <FaUsers className="mr-2" />
              Masa Uji Coba Gratis
            </button>
          </div>
          
          {/* Konten Tab */}
          <div className="p-4">
            {activeTab === 'paid' ? (
              /* Konten Langganan Berbayar */
              <div>
                <div className="flex items-center mb-4">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white mr-3">
                    <FaFileInvoiceDollar className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">Pelanggan Berlangganan</h2>
                    <p className="text-sm text-gray-500">Daftar apotek dengan langganan berbayar aktif</p>
                  </div>
                </div>
                {/* Tampilkan statistik untuk tab paid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gradient-to-r from-red-600 to-orange-500 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">{invoices.filter(inv => inv.status === 'paid').length}</div>
                    <div className="text-sm">Total Invoice Dibayar</div>
                  </div>
                  <div className="bg-gradient-to-r from-yellow-500 to-orange-400 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">{invoices.filter(inv => inv.status === 'pending').length}</div>
                    <div className="text-sm">Menunggu Pembayaran</div>
                  </div>
                  <div className="bg-gradient-to-r from-red-500 to-red-400 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">{invoices.filter(inv => inv.status === 'overdue').length}</div>
                    <div className="text-sm">Jatuh Tempo</div>
                  </div>
                </div>
                
                {/* Tabel invoice */}
                <div className="overflow-x-auto rounded-lg border border-red-100">
                  {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
                    </div>
                  ) : filteredInvoices.length === 0 ? (
                    <div className="text-center py-16">
                      <FaFileInvoiceDollar className="mx-auto h-12 w-12 text-gray-300 mb-2" />
                      <h3 className="text-lg font-medium text-gray-900">Tidak ada invoice ditemukan</h3>
                      <p className="text-gray-500 mt-1">Coba ubah filter pencarian atau tambahkan invoice baru</p>
                    </div>
                  ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Invoice / Partner
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tanggal
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Plan / Periode
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Jumlah
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {currentItems.map((invoice) => (
                          <tr key={invoice.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col">
                                <span className="text-sm font-medium text-gray-900">{invoice.id}</span>
                                <span className="text-sm text-gray-500">{invoice.partner}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col">
                                <span className="text-sm text-gray-900">Issue: {invoice.issueDate}</span>
                                <span className="text-sm text-red-600">Due: {invoice.dueDate}</span>
                                {invoice.paidDate && (
                                  <span className="text-sm text-green-600">Paid: {invoice.paidDate}</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col">
                                <span className="text-sm font-medium text-gray-900">{invoice.plan}</span>
                                <span className="text-sm text-gray-500">{invoice.period}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {formatRupiah(invoice.amount)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <StatusBadge status={invoice.status} />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-3">
                                <button className="p-1 text-blue-600 hover:text-blue-900" title="Lihat Detail">
                                  <FaEye />
                                </button>
                                <button className="p-1 text-green-600 hover:text-green-900" title="Download Invoice">
                                  <FaDownload />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Pagination */}
                {!isLoading && filteredInvoices.length > 0 && (
                  <div className="py-3 flex items-center justify-center">
                    <nav className="inline-flex rounded-md shadow-sm -space-x-px">
                      <button
                        onClick={() => paginate(currentPage > 1 ? currentPage - 1 : 1)}
                        disabled={currentPage === 1}
                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        <span className="sr-only">Previous</span>
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                        <button
                          key={number}
                          onClick={() => paginate(number)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === number ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white border-red-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                        >
                          {number}
                        </button>
                      ))}
                      <button
                        onClick={() => paginate(currentPage < totalPages ? currentPage + 1 : totalPages)}
                        disabled={currentPage === totalPages}
                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                      >
                        <span className="sr-only">Next</span>
                        <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </nav>
                  </div>
                )}
              </div>
            ) : (
              /* Konten Uji Coba Gratis */
              <div>
                <div className="flex items-center mb-4">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-r from-red-600 to-orange-500 flex items-center justify-center text-white mr-3">
                    <FaStore className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">Apotek dalam Masa Trial</h2>
                    <p className="text-sm text-gray-500">Daftar apotek yang sedang menggunakan masa uji coba gratis</p>
                  </div>
                </div>
                
                {/* Statistik Trial */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gradient-to-r from-red-600 to-orange-500 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">{freeTrialPharmacies.length}</div>
                    <div className="text-sm">Total Apotek Trial</div>
                  </div>
                  <div className="bg-gradient-to-r from-yellow-500 to-orange-400 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">
                      {freeTrialPharmacies.filter(p => p.daysLeft <= 7).length}
                    </div>
                    <div className="text-sm">Segera Berakhir (&le; 7 hari)</div>
                  </div>
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-400 rounded-lg p-4 text-white">
                    <div className="text-2xl font-bold">
                      {freeTrialPharmacies.filter(p => p.daysLeft > 14).length}
                    </div>
                    <div className="text-sm">Baru Dimulai (&gt; 14 hari)</div>
                  </div>
                </div>
                
                {/* Tabel Apotek Trial */}
                <div className="overflow-x-auto rounded-lg border border-red-100">
                  {filteredFreeTrialPharmacies.length === 0 ? (
                    <div className="text-center py-10 bg-white">
                      <FaStore className="mx-auto h-10 w-10 text-gray-300 mb-2" />
                      <p className="text-gray-500">Tidak ada apotek dalam masa uji coba</p>
                    </div>
                  ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Apotek
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Periode Trial
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Paket & Modul
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Lokasi
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Aksi
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredFreeTrialPharmacies.map((pharmacy) => (
                          <tr key={pharmacy.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="ml-2">
                                  <div className="text-sm font-medium text-gray-900">{pharmacy.name}</div>
                                  <div className="text-xs text-gray-500">
                                    {pharmacy.contactPerson} • {pharmacy.phoneNumber}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col">
                                <span className="text-sm text-gray-900">{pharmacy.startDate} - {pharmacy.endDate}</span>
                                <div className={`text-xs ${
                                  pharmacy.daysLeft <= 3 
                                    ? 'text-red-600' 
                                    : pharmacy.daysLeft <= 7 
                                      ? 'text-yellow-600' 
                                      : 'text-green-600'
                                }`}>
                                  {pharmacy.daysLeft} hari tersisa
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col">
                                <span className="text-sm text-gray-900">{pharmacy.planType}</span>
                                <div className="text-xs text-gray-500">
                                  {pharmacy.modules.join(', ')}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {pharmacy.location}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-3">
                                <button 
                                  onClick={() => convertTrialToPaid(pharmacy.id)}
                                  className="px-3 py-1 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md text-xs hover:opacity-90 transition-opacity"
                                >
                                  Konversi ke Berbayar
                                </button>
                                <button 
                                  onClick={() => extendFreeTrial(pharmacy.id)} 
                                  className="px-3 py-1 border border-red-600 text-red-600 rounded-md text-xs hover:bg-red-50 transition-colors"
                                >
                                  Perpanjang Trial
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default BillingPage;
