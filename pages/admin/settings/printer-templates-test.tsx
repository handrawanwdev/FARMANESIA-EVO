/**
 * Printer Templates Test Page
 * 
 * This page provides UI for testing the receipt template printing functionality
 * with different templates and printer settings.
 */

import { useState, useEffect } from 'react';
import Head from 'next/head';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import Layout from '@/components/layout';
import TemplatePrinterTest from '@/components/pos/TemplatePrinterTest';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

const PrinterTemplatesTestPage: NextPage = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('test');

  return (
    <>
      <Head>
        <title>Printer Templates Test | FARMANESIA Admin</title>
        <meta name="description" content="Test receipt template printing" />
      </Head>

      <Layout>
        <div className="container mx-auto py-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">Printer Templates Test</h1>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                onClick={() => router.push('/admin/settings')}
              >
                Back to Settings
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/admin/settings/receipt-templates')}
              >
                Edit Templates
              </Button>
            </div>
          </div>

          <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="test">Print Testing</TabsTrigger>
              <TabsTrigger value="about">About Templates</TabsTrigger>
            </TabsList>

            <TabsContent value="test" className="space-y-4">
              <TemplatePrinterTest />
            </TabsContent>

            <TabsContent value="about" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>About Receipt Templates</CardTitle>
                  <CardDescription>
                    Learn how receipt templates work and how to customize them
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Receipt Template System</h3>
                    <p className="text-sm text-slate-600">
                      The receipt template system allows you to customize the appearance and content
                      of printed receipts. Templates define sections like headers, items, totals,
                      and footers that can be arranged and styled according to your preferences.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Template Structure</h3>
                    <p className="text-sm text-slate-600">
                      Each template consists of multiple sections that are printed in order. Each section
                      can be configured with different alignment, font size, and style. Templates are stored
                      locally and persist between sessions.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Template Sections</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                      <li><strong>Header</strong> - Store name at the top of the receipt</li>
                      <li><strong>Store Info</strong> - Store address and contact information</li>
                      <li><strong>Transaction Info</strong> - Receipt number, date, and cashier</li>
                      <li><strong>Items Table</strong> - List of purchased items with quantities and prices</li>
                      <li><strong>Subtotals</strong> - Subtotal, discounts, tax, and total amount</li>
                      <li><strong>Payment Info</strong> - Payment method, amount paid, and change</li>
                      <li><strong>Footer</strong> - Thank you message or other closing text</li>
                      <li><strong>Custom Text</strong> - Additional custom text at any position</li>
                      <li><strong>Divider</strong> - Horizontal line separator</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Editing Templates</h3>
                    <p className="text-sm text-slate-600">
                      You can create and edit templates in the Receipt Templates section of the Admin Panel.
                      There you can reorder sections, change their appearance, and create multiple templates
                      for different purposes (e.g., detailed receipts, compact receipts, etc.).
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </Layout>
    </>
  );
};

export default PrinterTemplatesTestPage;
