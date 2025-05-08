// Componente de la página principal
const BillingPage: React.FC = () => {
  const router = useRouter();
  const toast = useToast();
  
  // State para tab y datos
  const [activeTab, setActiveTab] = useState<TabType>('paid');
  const [stats, setStats] = useState<BillingStats>(fallbackStats);
  const [isStatsLoading, setIsStatsLoading] = useState(true);

  // State para invoice
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [isInvoicesLoading, setIsInvoicesLoading] = useState(true);
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState('');
  const [invoiceCurrentPage, setInvoiceCurrentPage] = useState(1);
  const [invoiceTotalPages, setInvoiceTotalPages] = useState(1);
  const invoicesPerPage = 10;

  // State para free trial
  const [freeTrialPharmacies, setFreeTrialPharmacies] = useState<FreeTrialPharmacy[]>([]);
  const [filteredFreeTrialPharmacies, setFilteredFreeTrialPharmacies] = 
    useState<FreeTrialPharmacy[]>([]);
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

  return (
    <AdminLayout>
      <div className="space-y-6 p-6">
        {/* Encabezado y botones de acción */}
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
