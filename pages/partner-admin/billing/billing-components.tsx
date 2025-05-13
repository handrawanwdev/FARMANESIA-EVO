import React from 'react';
import {
  Box,
  Badge,
  Flex,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  Tabs,
  TabList,
  Tab,
  Input,
  Select,
  HStack,
  VStack,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  IconButton,
  Spinner,
  Text,
  Center,
  ButtonGroup,
  Button,
} from '@chakra-ui/react';
import {
  FaFileInvoiceDollar,
  FaStore,
  FaSearch,
  FaFilter,
  FaDownload,
  FaEye,
  FaCreditCard,
  FaCalendarCheck,
  FaExclamationTriangle,
  FaCheckCircle,
  FaClock,
  FaArrowRight,
  FaChevronLeft,
  FaChevronRight,
} from 'react-icons/fa';
import { BillingStats, Invoice, FreeTrialPharmacy, TabType } from './types';

// Helper function for formatting currency
const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
};

// Status badge component for displaying status with appropriate colors
interface StatusBadgeProps {
  status: 'paid' | 'pending' | 'overdue' | 'active' | 'expiring' | 'expired' | 'converted';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'paid':
        return {
          color: 'green',
          icon: FaCheckCircle,
          text: 'Lunas'
        };
      case 'pending':
        return {
          color: 'orange',
          icon: FaClock,
          text: 'Menunggu'
        };
      case 'overdue':
        return {
          color: 'red',
          icon: FaExclamationTriangle,
          text: 'Jatuh Tempo'
        };
      case 'active':
        return {
          color: 'green',
          icon: FaCheckCircle,
          text: 'Aktif'
        };
      case 'expiring':
        return {
          color: 'orange',
          icon: FaClock,
          text: 'Segera Berakhir'
        };
      case 'expired':
        return {
          color: 'red',
          icon: FaExclamationTriangle,
          text: 'Berakhir'
        };
      case 'converted':
        return {
          color: 'blue',
          icon: FaArrowRight,
          text: 'Dikonversi'
        };
      default:
        return {
          color: 'gray',
          icon: FaCheckCircle,
          text: status
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Badge 
      colorScheme={config.color} 
      display="flex" 
      alignItems="center" 
      px={2} 
      py={1} 
      borderRadius="md"
    >
      <Box as={config.icon} mr={1} />
      <Text>{config.text}</Text>
    </Badge>
  );
};

// Stats component for displaying billing statistics
interface BillingStatsComponentProps {
  stats: BillingStats;
  isLoading: boolean;
}

export const BillingStatsComponent: React.FC<BillingStatsComponentProps> = ({ stats, isLoading }) => {
  if (isLoading) {
    return (
      <Center p={6} width="100%">
        <Spinner size="xl" color="red.500" />
      </Center>
    );
  }

  return (
    <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6} width="100%">
      <Stat
        p={6}
        borderWidth="1px"
        borderColor="red.100"
        borderRadius="lg"
        boxShadow="sm"
        bg="white"
      >
        <StatLabel color="gray.600" fontSize="md">Total Tagihan Lunas</StatLabel>
        <StatNumber color="red.600" fontSize="2xl" my={2}>
          {formatRupiah(stats.totalPaid)}
        </StatNumber>
        <StatHelpText color="green.500">
          <Flex align="center">
            <Box as={FaCheckCircle} mr={1} />
            <Text>{stats.countPaid} Tagihan</Text>
          </Flex>
        </StatHelpText>
      </Stat>

      <Stat
        p={6}
        borderWidth="1px"
        borderColor="red.100"
        borderRadius="lg"
        boxShadow="sm"
        bg="white"
      >
        <StatLabel color="gray.600" fontSize="md">Menunggu Pembayaran</StatLabel>
        <StatNumber color="orange.500" fontSize="2xl" my={2}>
          {formatRupiah(stats.totalPending)}
        </StatNumber>
        <StatHelpText color="orange.500">
          <Flex align="center">
            <Box as={FaClock} mr={1} />
            <Text>{stats.countPending} Tagihan</Text>
          </Flex>
        </StatHelpText>
      </Stat>

      <Stat
        p={6}
        borderWidth="1px"
        borderColor="red.100"
        borderRadius="lg"
        boxShadow="sm"
        bg="white"
      >
        <StatLabel color="gray.600" fontSize="md">Jatuh Tempo</StatLabel>
        <StatNumber color="red.500" fontSize="2xl" my={2}>
          {formatRupiah(stats.totalOverdue)}
        </StatNumber>
        <StatHelpText color="red.500">
          <Flex align="center">
            <Box as={FaExclamationTriangle} mr={1} />
            <Text>{stats.countOverdue} Tagihan</Text>
          </Flex>
        </StatHelpText>
      </Stat>

      <Stat
        p={6}
        borderWidth="1px"
        borderColor="red.100"
        borderRadius="lg"
        boxShadow="sm"
        bg="white"
      >
        <StatLabel color="gray.600" fontSize="md">Uji Coba Aktif</StatLabel>
        <StatNumber color="green.500" fontSize="2xl" my={2}>
          {stats.activeTrials}
        </StatNumber>
        <StatHelpText color="green.500">
          <Flex align="center">
            <Box as={FaStore} mr={1} />
            <Text>Apotek</Text>
          </Flex>
        </StatHelpText>
      </Stat>
    </SimpleGrid>
  );
};

// Tabs component for switching between paid invoices and free trials
interface BillingTabsProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const BillingTabs: React.FC<BillingTabsProps> = ({ activeTab, onTabChange }) => {
  const handleTabChange = (index: number) => {
    onTabChange(index === 0 ? 'paid' : 'trial');
  };

  return (
    <Tabs 
      index={activeTab === 'paid' ? 0 : 1} 
      onChange={handleTabChange} 
      colorScheme="red"
      variant="enclosed"
      width="100%"
      mt={6}
    >
      <TabList>
        <Tab 
          _selected={{ 
            bgGradient: 'linear(to-r, red.600, orange.500)', 
            color: 'white' 
          }}
          fontWeight="medium"
        >
          <Box as={FaFileInvoiceDollar} mr={2} />
          Tagihan
        </Tab>
        <Tab 
          _selected={{ 
            bgGradient: 'linear(to-r, red.600, orange.500)', 
            color: 'white' 
          }}
          fontWeight="medium"
        >
          <Box as={FaStore} mr={2} />
          Uji Coba Gratis
        </Tab>
      </TabList>
    </Tabs>
  );
};

// Search and filter component
interface SearchAndFilterProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  activeTab: TabType;
  onClearFilters?: () => void;
}

export const SearchAndFilter: React.FC<SearchAndFilterProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  activeTab,
  onClearFilters,
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange(e.target.value);
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onStatusFilterChange(e.target.value);
  };

  return (
    <Flex 
      direction={{ base: 'column', md: 'row' }} 
      justify="space-between" 
      align={{ base: 'flex-start', md: 'center' }} 
      width="100%" 
      mt={4} 
      mb={4}
      gap={4}
    >
      <Flex width={{ base: '100%', md: '60%' }} position="relative">
        <Input
          placeholder={activeTab === 'paid' ? "Cari tagihan..." : "Cari apotek..."}
          value={searchTerm}
          onChange={handleSearchChange}
          borderColor="red.100"
          _hover={{ borderColor: 'red.200' }}
          _focus={{ borderColor: 'red.400', boxShadow: '0 0 0 1px var(--chakra-colors-red-400)' }}
          pl={10}
        />
        <Box position="absolute" left={3} top="50%" transform="translateY(-50%)">
          <FaSearch color="var(--chakra-colors-red-400)" />
        </Box>
      </Flex>

      <Flex gap={4} width={{ base: '100%', md: 'auto' }}>
        <HStack spacing={4} width={{ base: '100%', md: 'auto' }}>
          <Box position="relative" width={{ base: '100%', md: 'auto' }}>
            <Select
              placeholder="Filter Status"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              borderColor="red.100"
              _hover={{ borderColor: 'red.200' }}
              _focus={{ borderColor: 'red.400', boxShadow: '0 0 0 1px var(--chakra-colors-red-400)' }}
              pl={10}
              minW={{ md: '180px' }}
            >
              {activeTab === 'paid' ? (
                <>
                  <option value="all">Semua Status</option>
                  <option value="paid">Lunas</option>
                  <option value="pending">Menunggu</option>
                  <option value="overdue">Jatuh Tempo</option>
                </>
              ) : (
                <>
                  <option value="all">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="expiring">Segera Berakhir</option>
                  <option value="expired">Berakhir</option>
                  <option value="converted">Dikonversi</option>
                </>
              )}
            </Select>
            <Box position="absolute" left={3} top="50%" transform="translateY(-50%)">
              <FaFilter color="var(--chakra-colors-red-400)" />
            </Box>
          </Box>

          {onClearFilters && (
            <Button
              variant="outline"
              size="md"
              onClick={onClearFilters}
              borderColor="red.100"
              color="red.500"
              _hover={{ bg: 'red.50' }}
            >
              Reset
            </Button>
          )}
        </HStack>
      </Flex>
    </Flex>
  );
};

// Invoices table component
interface InvoicesTableProps {
  invoices: Invoice[];
  loading: boolean;
  onPayInvoice: (id: string) => void;
  onViewDetails?: (id: string) => void;
  onDownload?: (id: string) => void;
}

export const InvoicesTable: React.FC<InvoicesTableProps> = ({
  invoices,
  loading,
  onPayInvoice,
  onViewDetails,
  onDownload,
}) => {
  if (loading) {
    return (
      <Center p={10}>
        <Spinner size="xl" color="red.500" />
      </Center>
    );
  }

  if (invoices.length === 0) {
    return (
      <Center p={10} flexDirection="column">
        <Box as={FaFileInvoiceDollar} size="50px" color="red.200" mb={4} />
        <Text color="gray.500">Tidak ada tagihan yang ditemukan</Text>
      </Center>
    );
  }

  return (
    <Box 
      width="100%" 
      overflowX="auto" 
      borderWidth="1px" 
      borderColor="red.100" 
      borderRadius="lg" 
      boxShadow="sm"
      bg="white"
    >
      <Table variant="simple">
        <Thead bgGradient="linear(to-r, red.50, orange.50)">
          <Tr>
            <Th>ID Tagihan</Th>
            <Th>Apotek</Th>
            <Th>Paket</Th>
            <Th>Jumlah</Th>
            <Th>Tanggal</Th>
            <Th>Jatuh Tempo</Th>
            <Th>Status</Th>
            <Th>Aksi</Th>
          </Tr>
        </Thead>
        <Tbody>
          {invoices.map(invoice => (
            <Tr key={invoice.id}>
              <Td>{invoice.id}</Td>
              <Td>{invoice.partnerName}</Td>
              <Td>{invoice.subscriptionPackage}</Td>
              <Td>{formatRupiah(invoice.amount)}</Td>
              <Td>{invoice.createdAt.toLocaleDateString('id-ID')}</Td>
              <Td>{invoice.dueDate.toLocaleDateString('id-ID')}</Td>
              <Td><StatusBadge status={invoice.status} /></Td>
              <Td>
                <ButtonGroup size="sm" variant="outline">
                  {onViewDetails && (
                    <IconButton
                      aria-label="Lihat Detail"
                      icon={<FaEye />}
                      colorScheme="blue"
                      onClick={() => onViewDetails(invoice.id)}
                    />
                  )}
                  {onDownload && (
                    <IconButton
                      aria-label="Download"
                      icon={<FaDownload />}
                      colorScheme="green"
                      onClick={() => onDownload(invoice.id)}
                    />
                  )}
                  {invoice.status !== 'paid' && (
                    <IconButton
                      aria-label="Bayar Tagihan"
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

// Free trials table component
interface FreeTrialsTableProps {
  freeTrials: FreeTrialPharmacy[];
  loading: boolean;
  onConvertTrial: (id: string) => void;
  onExtendTrial: (id: string) => void;
  onViewDetails?: (id: string) => void;
}

export const FreeTrialsTable: React.FC<FreeTrialsTableProps> = ({
  freeTrials,
  loading,
  onConvertTrial,
  onExtendTrial,
  onViewDetails,
}) => {
  if (loading) {
    return (
      <Center p={10}>
        <Spinner size="xl" color="red.500" />
      </Center>
    );
  }

  if (freeTrials.length === 0) {
    return (
      <Center p={10} flexDirection="column">
        <Box as={FaStore} size="50px" color="red.200" mb={4} />
        <Text color="gray.500">Tidak ada apotek uji coba yang ditemukan</Text>
      </Center>
    );
  }

  return (
    <Box 
      width="100%" 
      overflowX="auto" 
      borderWidth="1px" 
      borderColor="red.100" 
      borderRadius="lg" 
      boxShadow="sm"
      bg="white"
    >
      <Table variant="simple">
        <Thead bgGradient="linear(to-r, red.50, orange.50)">
          <Tr>
            <Th>ID Uji Coba</Th>
            <Th>Nama Apotek</Th>
            <Th>Paket</Th>
            <Th>Tanggal Mulai</Th>
            <Th>Tanggal Selesai</Th>
            <Th>Sisa Hari</Th>
            <Th>Status</Th>
            <Th>Aksi</Th>
          </Tr>
        </Thead>
        <Tbody>
          {freeTrials.map(trial => (
            <Tr key={trial.id}>
              <Td>{trial.id}</Td>
              <Td>{trial.partnerName}</Td>
              <Td>{trial.planType}</Td>
              <Td>{trial.startDate.toLocaleDateString('id-ID')}</Td>
              <Td>{trial.endDate.toLocaleDateString('id-ID')}</Td>
              <Td>{trial.daysLeft} hari</Td>
              <Td><StatusBadge status={trial.status} /></Td>
              <Td>
                <ButtonGroup size="sm" variant="outline">
                  {onViewDetails && (
                    <IconButton
                      aria-label="Lihat Detail"
                      icon={<FaEye />}
                      colorScheme="blue"
                      onClick={() => onViewDetails(trial.id)}
                    />
                  )}
                  {trial.status !== 'converted' && trial.status !== 'expired' && (
                    <IconButton
                      aria-label="Konversi ke Berbayar"
                      icon={<FaCreditCard />}
                      colorScheme="red"
                      onClick={() => onConvertTrial(trial.id)}
                    />
                  )}
                  {trial.status !== 'converted' && (
                    <IconButton
                      aria-label="Perpanjang Masa Uji Coba"
                      icon={<FaCalendarCheck />}
                      colorScheme="green"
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
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  if (totalPages <= 1) {
    return null;
  }

  return (
    <Flex justify="center" align="center" width="100%" mt={6}>
      <ButtonGroup size="md" isAttached variant="outline">
        <IconButton
          aria-label="Previous page"
          icon={<FaChevronLeft />}
          onClick={handlePrevious}
          isDisabled={currentPage === 1}
          color="red.600"
          borderColor="red.100"
          _hover={{ bg: 'red.50' }}
        />
        <Button
          color="red.600"
          borderColor="red.100"
          _hover={{ bg: 'red.50' }}
        >
          {currentPage} / {totalPages}
        </Button>
        <IconButton
          aria-label="Next page"
          icon={<FaChevronRight />}
          onClick={handleNext}
          isDisabled={currentPage === totalPages}
          color="red.600"
          borderColor="red.100"
          _hover={{ bg: 'red.50' }}
        />
      </ButtonGroup>
    </Flex>
  );
};
