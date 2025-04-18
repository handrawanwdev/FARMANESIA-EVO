import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Download, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

const PaymentHistoryTab = ({ billingHistory, loading }) => {
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-500 hover:bg-green-600">Paid</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600">Pending</Badge>;
      case 'failed':
        return <Badge className="bg-red-500 hover:bg-red-600">Failed</Badge>;
      default:
        return <Badge className="bg-gray-500 hover:bg-gray-600">{status}</Badge>;
    }
  };

  const viewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setOpenDialog(true);
  };

  const formatInvoiceNumber = (invoiceNumber) => {
    // Add 'INV-' prefix if not already there
    if (!invoiceNumber.startsWith('INV-')) {
      return `INV-${invoiceNumber}`;
    }
    return invoiceNumber;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    );
  }

  return (
    <div>
      <Card className="border-2 border-orange-200">
        <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
          <CardTitle className="text-2xl font-bold text-gray-900">Payment History</CardTitle>
          <CardDescription>View your past subscription payments and invoices</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {billingHistory && billingHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="w-[140px]">Invoice #</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Subscription</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {billingHistory.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {formatInvoiceNumber(item.invoiceNumber)}
                      </TableCell>
                      <TableCell>
                        {item.paymentDate ? format(new Date(item.paymentDate), 'dd/MM/yyyy') : '-'}
                      </TableCell>
                      <TableCell>
                        {item.subscription?.plan?.name || 'Subscription Plan'}
                      </TableCell>
                      <TableCell>
                        ${item.amount.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(item.status)}
                      </TableCell>
                      <TableCell>
                        {format(new Date(item.dueDate), 'dd/MM/yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-500 border-red-500 hover:bg-red-50"
                            onClick={() => viewInvoice(item)}
                          >
                            <ExternalLink className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          {item.status === 'paid' && item.receiptUrl && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-500 border-red-500 hover:bg-red-50"
                              onClick={() => window.open(item.receiptUrl, '_blank')}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              Receipt
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500">No payment history found.</p>
              <p className="text-gray-400 text-sm mt-1">
                Once you make a payment, it will appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invoice Detail Dialog */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-red-600">
              Invoice {selectedInvoice && formatInvoiceNumber(selectedInvoice.invoiceNumber)}
            </DialogTitle>
            <DialogDescription>
              Invoice details and payment information
            </DialogDescription>
          </DialogHeader>

          {selectedInvoice && (
            <div className="mt-4">
              <div className="p-6 bg-white rounded-lg border-2 border-orange-200">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-xl text-gray-900">FARMANESIA</h3>
                    <p className="text-gray-500">Pharmacy Management System</p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">INVOICE</div>
                    <p className="text-red-600 font-medium">{formatInvoiceNumber(selectedInvoice.invoiceNumber)}</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mt-8">
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 uppercase">Billed To</h4>
                    <p className="font-medium mt-1">{selectedInvoice.subscription?.tenant?.name || 'Tenant'}</p>
                    <p className="text-gray-600">{selectedInvoice.subscription?.tenant?.address || 'Address'}</p>
                    <p className="text-gray-600">{selectedInvoice.subscription?.tenant?.email || 'Email'}</p>
                  </div>

                  <div className="text-right">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Invoice Date:</span>
                        <span>{format(new Date(selectedInvoice.createdAt), 'dd/MM/yyyy')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Due Date:</span>
                        <span>{format(new Date(selectedInvoice.dueDate), 'dd/MM/yyyy')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Status:</span>
                        <span>{getStatusBadge(selectedInvoice.status)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <Table>
                    <TableHeader className="bg-gradient-to-r from-red-50 to-orange-50">
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>
                          <div>
                            <p className="font-medium">{selectedInvoice.subscription?.plan?.name || 'Subscription Plan'}</p>
                            <p className="text-gray-500 text-sm">
                              Billing Period: {selectedInvoice.subscription?.plan?.interval || 'Period'}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ${selectedInvoice.amount.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-8 text-right">
                  <div className="text-lg font-bold border-t-2 border-red-100 pt-2">
                    <span className="text-gray-700">Total: </span>
                    <span className="text-red-600">${selectedInvoice.amount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-8 text-center">
                  {selectedInvoice.status === 'pending' ? (
                    <Button className="bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600">
                      Pay Now
                    </Button>
                  ) : selectedInvoice.status === 'paid' && selectedInvoice.receiptUrl ? (
                    <Button
                      variant="outline"
                      className="text-red-500 border-red-500 hover:bg-red-50"
                      onClick={() => window.open(selectedInvoice.receiptUrl, '_blank')}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Download Receipt
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PaymentHistoryTab;
