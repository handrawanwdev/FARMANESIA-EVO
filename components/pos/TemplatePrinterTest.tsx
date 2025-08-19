/**
 * Template Printer Test Component
 *
 * This component provides UI for testing the receipt template printing
 * functionality with different templates and printer settings.
 */

import React, { useState } from 'react';
import { useTemplatePrinting } from '@/hooks/use-template-printing';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2 } from 'lucide-react';

export function TemplatePrinterTest() {
  const {
    printers,
    selectedPrinter,
    templates,
    selectedTemplate,
    isConnecting,
    isPrinting,
    error,
    refreshPrinters,
    refreshTemplates,
    connectPrinter,
    setSelectedTemplate,
    printTestReceipt,
    compareTemplates
  } = useTemplatePrinting({ autoConnect: false });

  const [activeTab, setActiveTab] = useState('single');

  const handlePrinterSelect = async (printerId: string) => {
    const printer = printers.find(p => p.id === printerId);
    if (printer) {
      await connectPrinter(printer);
    }
  };

  const handleTemplateSelect = (templateId: string) => {
    const template = templates.find((t: any) => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
    }
  };

  const handlePrintTest = async () => {
    if (selectedTemplate) {
      await printTestReceipt(selectedTemplate.id);
    }
  };

  const handleCompareTemplates = async () => {
    if (templates.length >= 2) {
      // Select first two templates for comparison
      const templateIds = templates.slice(0, 2).map((t: any) => t.id);
      await compareTemplates(templateIds);
    }
  };

  return (
    <div className="p-4">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-xl flex justify-between items-center">
            <span>Receipt Template Printer Test</span>
            {selectedPrinter && (
              <Badge variant="outline" className="ml-2">
                Connected: {selectedPrinter.name || 'Unknown Printer'}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Printer Selection */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Select Printer
                </label>
                <div className="flex space-x-2">
                  <Select
                    disabled={isConnecting}
                    onValueChange={handlePrinterSelect}
                    value={selectedPrinter?.id}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a printer" />
                    </SelectTrigger>
                    <SelectContent>
                      {printers.map(printer => (
                        <SelectItem key={printer.id} value={printer.id}>
                          {printer.name || 'Unknown Printer'} ({printer.type})
                        </SelectItem>
                      ))}
                      {printers.length === 0 && (
                        <SelectItem value="no-printers" disabled>
                          No printers available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>

                  <Button 
                    variant="outline" 
                    onClick={refreshPrinters}
                    disabled={isConnecting}
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      'Refresh'
                    )}
                  </Button>
                </div>
              </div>

              {/* Template Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Select Template
                </label>
                <div className="flex space-x-2">
                  <Select
                    disabled={!templates.length}
                    onValueChange={handleTemplateSelect}
                    value={selectedTemplate?.id}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((template: any) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
                      {templates.length === 0 && (
                        <SelectItem value="no-templates" disabled>
                          No templates available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>

                  <Button 
                    variant="outline" 
                    onClick={refreshTemplates}
                  >
                    Refresh
                  </Button>
                </div>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <Alert variant="destructive" className="mt-4">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Testing Options */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="single">Single Template Test</TabsTrigger>
                <TabsTrigger value="compare">Compare Templates</TabsTrigger>
              </TabsList>
              
              <TabsContent value="single" className="pt-4">
                <div className="bg-slate-50 p-4 rounded-md">
                  <p className="text-sm text-slate-600 mb-4">
                    Print a sample receipt using the selected template to test its appearance and formatting.
                  </p>
                  <Button 
                    onClick={handlePrintTest} 
                    disabled={!selectedPrinter || !selectedTemplate || isPrinting}
                    className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  >
                    {isPrinting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Printing...
                      </>
                    ) : (
                      'Print Test Receipt'
                    )}
                  </Button>
                </div>
              </TabsContent>
              
              <TabsContent value="compare" className="pt-4">
                <div className="bg-slate-50 p-4 rounded-md">
                  <p className="text-sm text-slate-600 mb-4">
                    Print sample receipts using different templates for comparison. This will print with the first two available templates.
                  </p>
                  <Button 
                    onClick={handleCompareTemplates} 
                    disabled={!selectedPrinter || templates.length < 2 || isPrinting}
                    className="w-full bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
                  >
                    {isPrinting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Printing Comparison...
                      </>
                    ) : (
                      'Compare Templates'
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Click <strong>Refresh</strong> to scan for available printers</li>
            <li>Select a printer from the dropdown</li>
            <li>Choose a receipt template to test</li>
            <li>Click <strong>Print Test Receipt</strong> to print a sample receipt with the selected template</li>
            <li>Use the <strong>Compare Templates</strong> tab to print multiple receipts with different templates for comparison</li>
          </ol>
          <p className="mt-4 text-sm text-slate-600">
            Note: Make sure your printer is connected and has paper loaded before testing.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default TemplatePrinterTest;
