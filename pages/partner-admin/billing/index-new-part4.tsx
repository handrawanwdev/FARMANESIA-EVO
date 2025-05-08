// Komponen pagination
const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  
  return (
    <div className="flex justify-center mt-4 space-x-2">
      <button
        onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-3 py-1 rounded-md ${
          currentPage === 1
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
        }`}
      >
        &laquo; Prev
      </button>
      
      {[...Array(totalPages)].map((_, i) => (
        <button
          key={i}
          onClick={() => onPageChange(i + 1)}
          className={`px-3 py-1 rounded-md ${
            currentPage === i + 1
              ? 'bg-gradient-to-r from-red-600 to-orange-500 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-red-50 hover:text-red-600'
          }`}
        >
          {i + 1}
        </button>
      ))}
      
      <button
        onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-3 py-1 rounded-md ${
          currentPage === totalPages
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-white text-red-600 border border-red-200 hover:bg-red-50'
        }`}
      >
        Next &raquo;
      </button>
    </div>
  );
};

// Halaman utama
const BillingPage: React.FC = () => {
  const router = useRouter();
  const toast = useToast();
  
  // State untuk tab dan data
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  // State untuk invoice
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [isInvoicesLoading, setIsInvoicesLoading] = useState(true);
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('');
  const [invoiceCurrentPage, setInvoiceCurrentPage] = useState(1);
  const [invoiceTotalPages, setInvoiceTotalPages] = useState(1);
  const invoicesPerPage = 10;

  // State untuk free trial
  const [freeTrialPharmacies, setFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>([]);
  const [filteredFreeTrialPharmacies, setFilteredFreeTrialPharmacies] = 
    useState<FreeTrialPharmacy[]>([]);
  const [isFreeTrialsLoading, setIsFreeTrialsLoading] = useState(true);
  const [freeTrialSearchTerm, setFreeTrialSearchTerm] = useState('');
  const [freeTrialStatusFilter, setFreeTrialStatusFilter] = useState('');
  const [freeTrialCurrentPage, setFreeTrialCurrentPage] = useState(1);
  const [freeTrialTotalPages, setFreeTrialTotalPages] = useState(1);
  const freeTrialsPerPage = 10;

  // Fungsi pagination
  const paginate = (items: any[], page: number, perPage: number) => {
    const startIndex = (page - 1) * perPage;
    return items.slice(startIndex, startIndex + perPage);
  };

  // Fungsi untuk membersihkan filter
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

  // Function untuk convert trial ke paid
  const convertTrialToPaid = async (id: string) => {
    try {
      setIsFreeTrialsLoading(true);
      // Panggil API untuk konversi trial ke berbayar
      await axios.post('/api/billing/convert-trial', { id });
      
      toast({
        title: 'Berhasil Diupgrade',
        description: 'Apotek telah berhasil diupgrade ke langganan berbayar',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refresh data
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

  // Function untuk extend free trial
  const extendFreeTrial = async (id: string) => {
    try {
      setIsFreeTrialsLoading(true);
      
      // Dialog konfirmasi untuk jumlah hari
      const days = window.prompt('Masukkan jumlah hari perpanjangan:', '30');
      if (!days || isNaN(Number(days))) return;
      
      // Panggil API untuk perpanjang trial
      await axios.post('/api/billing/extend-trial', { id, days: Number(days) });
      
      toast({
        title: 'Masa Uji Coba Diperpanjang',
        description: `Masa uji coba berhasil diperpanjang ${days} hari`,
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refresh data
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

  // Function untuk proses pembayaran invoice
  const payInvoice = async (id: string) => {
    try {
      setIsInvoicesLoading(true);
      
      // Panggil API untuk bayar invoice
      await axios.post('/api/billing/pay-invoice', { id });
      
      toast({
        title: 'Pembayaran Berhasil',
        description: 'Invoice telah berhasil dibayar',
        status: 'success',
        duration: 5000,
        isClosable: true,
        position: 'top-right',
      });
      
      // Refresh data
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

  // Fetch data statistik
  const fetchStats = useCallback(async () => {
    setIsStatsLoading(true);
    try {
      const response = await axios.get('/api/billing/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      // Gunakan data fallback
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

  // Fetch data invoice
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
      // Gunakan data fallback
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
  }, [toast]);

  // Fetch data free trial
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
      // Gunakan data fallback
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
  }, [toast]);

  // Filter invoice berdasarkan search dan status
  useEffect(() => {
    if (invoices.length > 0) {
      let filtered = [...invoices];
      
      // Filter berdasarkan search
      if (invoiceSearchTerm) {
        const term = invoiceSearchTerm.toLowerCase();
        filtered = filtered.filter(
          (invoice) => 
            invoice.id.toLowerCase().includes(term) ||
            invoice.partnerName.toLowerCase().includes(term)
        );
      }
      
      // Filter berdasarkan status
      if (invoiceStatusFilter) {
        filtered = filtered.filter(
          (invoice) => invoice.status === invoiceStatusFilter
        );
      }
      
      setFilteredInvoices(filtered);
      setInvoiceTotalPages(Math.ceil(filtered.length / invoicesPerPage));
      setInvoiceCurrentPage(1); // Reset ke halaman pertama saat filter berubah
    }
  }, [invoiceSearchTerm, invoiceStatusFilter, invoices, invoicesPerPage]);
  
  // Filter free trial pharmacies berdasarkan search dan status
  useEffect(() => {
    if (freeTrialPharmacies.length > 0) {
      let filtered = [...freeTrialPharmacies];
      
      // Filter berdasarkan search
      if (freeTrialSearchTerm) {
        const term = freeTrialSearchTerm.toLowerCase();
        filtered = filtered.filter(
          (pharmacy) => pharmacy.partnerName.toLowerCase().includes(term)
        );
      }
      
      // Filter berdasarkan status
      if (freeTrialStatusFilter) {
        filtered = filtered.filter(
          (pharmacy) => pharmacy.status === freeTrialStatusFilter
        );
      }
      
      setFilteredFreeTrialPharmacies(filtered);
      setFreeTrialTotalPages(Math.ceil(filtered.length / freeTrialsPerPage));
      setFreeTrialCurrentPage(1); // Reset ke halaman pertama saat filter berubah
    }
  }, [freeTrialSearchTerm, freeTrialStatusFilter, freeTrialPharmacies, freeTrialsPerPage]);

  // Load data saat halaman pertama kali dimuat dan saat tab berubah
  useEffect(() => {
    fetchStats();
    
    if (activeTab === 'paid') {
      fetchInvoices();
    } else {
      fetchFreeTrialPharmacies();
    }
  }, [activeTab, fetchStats, fetchInvoices, fetchFreeTrialPharmacies]);

  // Paginasi data invoice dan free trial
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

  return (
    <AdminLayout>
      <div className="space-y-6 p-6">
        {/* Header dan Tombol Tambah */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Manajemen Billing</h1>
          <div className="flex space-x-2">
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
        
        {/* Statistik Billing */}
        <BillingStatsComponent stats={stats} isLoading={isStatsLoading} />
        
        {/* Tab Navigation */}
        <BillingTabs activeTab={activeTab} onTabChange={setActiveTab} />
        
        {/* Search and Filter */}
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
        
        {/* Content Container */}
        <div className="bg-white rounded-lg shadow-sm border border-red-100 overflow-hidden">
          {/* Content Based on Active Tab */}
          {activeTab === 'paid' ? (
            <div className="p-4">
              <InvoicesTable
                invoices={paginatedInvoices}
                loading={isInvoicesLoading} 
                onPayInvoice={payInvoice}
              />
              
              {/* Pagination */}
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
              />
              
              {/* Pagination */}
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

// Konfigurasi layout untuk NextPageWithLayout
BillingPage.getLayout = (page: ReactElement) => {
  return page;
};

export default BillingPage;
