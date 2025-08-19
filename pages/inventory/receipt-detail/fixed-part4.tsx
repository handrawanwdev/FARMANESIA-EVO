      {/* Receipt items */}
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Daftar Item</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nama Produk
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Jumlah PO
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Jumlah Diterima
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Satuan
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  No. Batch
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kedaluwarsa
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Catatan
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {receipt?.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {item.productName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.receivedQuantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.unit}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.batchNumber || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.expiryDate
                      ? new Date(item.expiryDate).toLocaleDateString('id-ID')
                      : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.notes || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Attachments section */}
      <div className="bg-white rounded-lg border border-red-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Dokumen & Lampiran</h2>
        
        {/* Attachments list */}
        <div className="mb-6">
          <h3 className="text-md font-medium text-gray-700 mb-2">Lampiran</h3>
          {receipt?.attachments && receipt.attachments.length > 0 ? (
            <ul className="space-y-2">
              {receipt.attachments.map((attachment) => (
                <li key={attachment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                  <div className="flex items-center">
                    <DocumentIcon className="h-5 w-5 text-gray-400 mr-2" />
                    <span className="text-sm font-medium text-gray-900">{attachment.name}</span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleOpenAttachment(attachment)}
                      className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-xs font-medium rounded text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      Lihat
                    </button>
                    <button
                      onClick={() => handleDownloadAttachment(attachment)}
                      disabled={downloadingAttachment === attachment.id}
                      className="inline-flex items-center px-3 py-1.5 border border-transparent shadow-sm text-xs font-medium rounded text-white bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      {downloadingAttachment === attachment.id ? (
                        <FaSpinner className="animate-spin mr-1" />
                      ) : (
                        <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
                      )}
                      Unduh
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500">Tidak ada lampiran</p>
          )}
        </div>
        
        {/* Buttons for generating documents */}
        <div className="space-y-4 sm:space-y-0 sm:flex sm:space-x-4">
          {/* Download delivery note button */}
          <button
            onClick={downloadDeliveryNote}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md shadow-sm hover:from-red-700 hover:to-orange-600"
          >
            <TruckIcon className="w-5 h-5 mr-2" />
            Unduh Surat Jalan
          </button>
          
          {/* Download receipt acknowledgement button */}
          <button
            onClick={downloadReceiptAcknowledgement}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-red-600 to-orange-500 rounded-md shadow-sm hover:from-red-700 hover:to-orange-600"
          >
            <ClipboardDocumentCheckIcon className="w-5 h-5 mr-2" />
            Unduh Bukti Terima
          </button>
        </div>
      </div>
