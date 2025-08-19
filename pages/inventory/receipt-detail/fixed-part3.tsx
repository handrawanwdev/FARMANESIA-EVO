  // Render loading state
  if (loading) {
    return (
      <InventoryLayout>
        <div className="flex justify-center items-center min-h-screen">
          <FaSpinner className="animate-spin text-red-600 w-12 h-12" />
        </div>
      </InventoryLayout>
    );
  }

  // Render error state
  if (error && !receipt) {
    return (
      <InventoryLayout>
        <div className="flex flex-col items-center justify-center min-h-screen">
          <ExclamationTriangleIcon className="w-16 h-16 text-red-600 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Data</h2>
          <p className="text-gray-500">{error}</p>
          <button
            onClick={() => router.push('/inventory/receipts')}
            className="mt-4 px-4 py-2 bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-md hover:from-red-700 hover:to-orange-600"
          >
            Back to Receipts
          </button>
        </div>
      </InventoryLayout>
    );
  }

  return (
    <InventoryLayout>
      <Head>
        <title>Detail Penerimaan | FARMANESIA</title>
      </Head>

      {/* Mock data warning banner */}
      {isFromMock && (
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-6">
          <div className="flex">
            <InformationCircleIcon className="h-6 w-6 text-amber-400" />
            <div className="ml-3">
              <p className="text-sm text-amber-700">
                Menampilkan data contoh. Data aktual akan tersedia saat terhubung dengan database.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Receipt header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Detail Penerimaan {receipt?.receiptNumber}
        </h1>
        <p className="text-gray-500">
          {new Date(receipt?.receiptDate || '').toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Receipt information */}
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Informasi Penerimaan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium text-gray-500">Nomor Penerimaan</p>
            <p className="mt-1">{receipt?.receiptNumber || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Tanggal Penerimaan</p>
            <p className="mt-1">
              {receipt?.receiptDate
                ? new Date(receipt.receiptDate).toLocaleDateString('id-ID')
                : '-'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Nomor PO</p>
            <p className="mt-1">{receipt?.purchaseOrderNumber || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Supplier</p>
            <p className="mt-1">{receipt?.supplierName || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Nomor Surat Jalan</p>
            <p className="mt-1">{receipt?.deliveryNoteNumber || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Nomor Faktur</p>
            <p className="mt-1">{receipt?.invoiceNumber || '-'}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Status</p>
            <p className="mt-1">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {receipt?.status || 'Diterima'}
              </span>
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Diterima Oleh</p>
            <p className="mt-1">{receipt?.receivedByName || '-'}</p>
          </div>
        </div>
        
        {receipt?.notes && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-500">Catatan</p>
            <p className="mt-1 text-gray-700">{receipt.notes}</p>
          </div>
        )}
      </div>
