/**
 * Receipt Templates Admin Page
 * 
 * Provides UI for managing receipt templates including listing, editing,
 * creating, and previewing templates.
 */

import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import {
  Layout,
  Typography,
  Card,
  Table,
  Button,
  Space,
  Modal,
  Dropdown,
  Menu,
  message,
  Tabs,
  Tag,
  Spin,
  Empty,
  Tooltip,
  Input
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  CopyOutlined,
  DeleteOutlined,
  DownloadOutlined,
  UploadOutlined,
  PrinterOutlined,
  EllipsisOutlined,
  SearchOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons';
import { ReceiptTemplateEditor } from '@/components/pos/receipt-template-editor';
import {
  ReceiptTemplate,
  receiptTemplateService,
} from '@/services/pos/receipt-template-service';
import { thermalPrinterService } from '@/services/pos/thermal-printer-service';
import AdminLayout from '@/components/layouts/AdminLayout';

const { Title, Text } = Typography;
const { Content } = Layout;
const { TabPane } = Tabs;
const { confirm } = Modal;

/**
 * Template preview component
 */
const TemplatePreview: React.FC<{ template: ReceiptTemplate }> = ({ template }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePrint = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const printer = await thermalPrinterService.getSelectedPrinter();
      if (!printer) {
        message.error('No printer selected. Please select a printer first.');
        setError('No printer selected');
        return;
      }
      
      // Generate a test receipt
      const testReceipt = {
        id: 'PREVIEW-123',
        date: new Date().toISOString(),
        storeInfo: {
          name: 'Farmanesia Store',
          address: 'Jl. Contoh No. 123',
          phone: '021-12345678',
          email: 'store@example.com'
        },
        items: [
          { name: 'Paracetamol 500mg', qty: 2, price: 10000, total: 20000 },
          { name: 'Vitamin C 1000mg', qty: 1, price: 25000, total: 25000 },
          { name: 'Face Mask', qty: 5, price: 5000, total: 25000 }
        ],
        subtotal: 70000,
        discount: 5000,
        tax: 7000,
        total: 72000,
        payment: {
          method: 'Cash',
          amount: 100000,
          change: 28000
        },
        cashier: 'Admin User',
        customTemplate: template
      };
      
      await thermalPrinterService.printReceipt(testReceipt);
      message.success('Test receipt sent to printer');
    } catch (err) {
      console.error('Failed to print test receipt:', err);
      setError('Failed to print: ' + (err instanceof Error ? err.message : 'Unknown error'));
      message.error('Failed to print test receipt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <div className="mb-4">
        <Title level={4}>Preview Template: {template.name}</Title>
        <Text type="secondary">
          This will print a test receipt using the selected template.
          Make sure you have a printer connected and selected.
        </Text>
      </div>

      {error && (
        <div className="my-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-md">
          {error}
        </div>
      )}

      <div className="my-4">
        <Button
          type="primary"
          icon={<PrinterOutlined />}
          onClick={handlePrint}
          loading={loading}
        >
          Print Test Receipt
        </Button>
      </div>

      <Card title="Template Details" size="small" className="mb-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Text strong>Paper Width:</Text> {template.paperWidth}mm
          </div>
          <div>
            <Text strong>Auto-cut Paper:</Text> {template.paperAutocut ? 'Yes' : 'No'}
          </div>
          <div>
            <Text strong>Character Set:</Text> {template.characterSet}
          </div>
          <div>
            <Text strong>Open Cash Drawer:</Text> {template.openCashDrawer ? 'Yes' : 'No'}
          </div>
          <div>
            <Text strong>Default Template:</Text> {template.isDefault ? 'Yes' : 'No'}
          </div>
        </div>
      </Card>

      <Card title="Template Sections" size="small">
        <Table
          size="small"
          dataSource={template.sections.filter(s => s.visible)}
          pagination={false}
          rowKey="id"
          columns={[
            {
              title: 'Order',
              dataIndex: 'order',
              width: 80,
              render: (_, __, index) => index + 1
            },
            {
              title: 'Section Type',
              dataIndex: 'type',
              render: (type) => (
                <Tag>
                  {type.replace('_', ' ').replace(/\w\S*/g,
                    txt => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
                  )}
                </Tag>
              )
            },
            {
              title: 'Alignment',
              dataIndex: 'alignment',
              width: 100,
              render: (alignment) => alignment && (
                alignment.charAt(0).toUpperCase() + alignment.slice(1)
              )
            }
          ]}
        />
      </Card>
    </div>
  );
};

/**
 * Receipt Templates admin page
 */
const ReceiptTemplatesPage: React.FC = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [templates, setTemplates] = useState<ReceiptTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal states
  const [editorVisible, setEditorVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<ReceiptTemplate | null>(null);
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [importJson, setImportJson] = useState('');
  
  // Load templates on component mount
  useEffect(() => {
    if (status === 'authenticated') {
      loadTemplates();
      // Initialize the template service
      receiptTemplateService.initialize();
    } else if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      
      // Get templates from the service
      const loadedTemplates = receiptTemplateService.getTemplates();
      setTemplates(loadedTemplates);
    } catch (error) {
      console.error('Failed to load templates:', error);
      message.error('Failed to load receipt templates');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = () => {
    setEditingTemplateId(null);
    setEditorVisible(true);
  };

  const handleEditTemplate = (id: string) => {
    setEditingTemplateId(id);
    setEditorVisible(true);
  };

  const handleDuplicateTemplate = (id: string) => {
    try {
      const duplicated = receiptTemplateService.duplicateTemplate(id);
      if (duplicated) {
        message.success('Template duplicated successfully');
        loadTemplates();
      } else {
        message.error('Failed to duplicate template');
      }
    } catch (error) {
      console.error('Error duplicating template:', error);
      message.error('Failed to duplicate template');
    }
  };

  const handleDeleteTemplate = (id: string) => {
    confirm({
      title: 'Are you sure you want to delete this template?',
      icon: <ExclamationCircleOutlined />,
      content: 'This action cannot be undone.',
      onOk: () => {
        try {
          const result = receiptTemplateService.deleteTemplate(id);
          if (result) {
            message.success('Template deleted successfully');
            loadTemplates();
          } else {
            message.error('Failed to delete template. It might be a default template that cannot be deleted.');
          }
        } catch (error) {
          console.error('Error deleting template:', error);
          message.error('Failed to delete template');
        }
      }
    });
  };

  const handleSaveTemplate = (template: ReceiptTemplate) => {
    loadTemplates();
    setEditorVisible(false);
  };

  const handlePreviewTemplate = (template: ReceiptTemplate) => {
    setPreviewTemplate(template);
    setPreviewVisible(true);
  };

  const handleExportTemplate = (id: string) => {
    try {
      const jsonStr = receiptTemplateService.exportTemplate(id);
      
      // Create a download link
      const template = receiptTemplateService.getTemplateById(id);
      if (!template) return;
      
      const filename = `${template.name.replace(/\s+/g, '_')}_${template.paperWidth}mm.json`;
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      message.success('Template exported successfully');
    } catch (error) {
      console.error('Error exporting template:', error);
      message.error('Failed to export template');
    }
  };

  const handleImportTemplate = () => {
    try {
      if (!importJson) {
        message.error('Please paste a valid template JSON');
        return;
      }
      
      const imported = receiptTemplateService.importTemplate(importJson);
      message.success('Template imported successfully');
      setImportModalVisible(false);
      setImportJson('');
      loadTemplates();
    } catch (error) {
      console.error('Error importing template:', error);
      message.error('Failed to import template: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  // Filter templates based on search term
  const filteredTemplates = templates.filter(template => 
    template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (template.description && template.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (status === 'loading') {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <AdminLayout>
      <Head>
        <title>Receipt Templates | Admin Dashboard</title>
      </Head>
      
      <Content className="p-6">
        <div className="flex justify-between items-center mb-6">
          <Title level={2}>Receipt Templates</Title>
          <Space>
            <Button 
              icon={<UploadOutlined />}
              onClick={() => setImportModalVisible(true)}
            >
              Import
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreateTemplate}
            >
              Create Template
            </Button>
          </Space>
        </div>
        
        <Card>
          <div className="mb-4">
            <Input
              placeholder="Search templates..."
              prefix={<SearchOutlined />}
              onChange={e => setSearchTerm(e.target.value)}
              allowClear
            />
          </div>
          
          <Tabs defaultActiveKey="all">
            <TabPane tab="All Templates" key="all">
              {loading ? (
                <div className="py-12 flex justify-center">
                  <Spin />
                </div>
              ) : filteredTemplates.length === 0 ? (
                <Empty description="No templates found" />
              ) : (
                <Table
                  dataSource={filteredTemplates}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  columns={[
                    {
                      title: 'Name',
                      dataIndex: 'name',
                      ellipsis: true,
                      render: (text, record) => (
                        <div>
                          <div>{text}</div>
                          {record.isDefault && <Tag color="green">Default</Tag>}
                        </div>
                      )
                    },
                    {
                      title: 'Description',
                      dataIndex: 'description',
                      ellipsis: true
                    },
                    {
                      title: 'Paper Width',
                      dataIndex: 'paperWidth',
                      render: (width) => `${width}mm`
                    },
                    {
                      title: 'Last Updated',
                      dataIndex: 'updatedAt',
                      render: (date) => new Date(date).toLocaleDateString()
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (_, record) => (
                        <Space>
                          <Button 
                            icon={<EditOutlined />} 
                            onClick={() => handleEditTemplate(record.id)}
                            size="small"
                          />
                          <Dropdown 
                            overlay={
                              <Menu>
                                <Menu.Item 
                                  key="preview" 
                                  icon={<PrinterOutlined />}
                                  onClick={() => handlePreviewTemplate(record)}
                                >
                                  Print Preview
                                </Menu.Item>
                                <Menu.Item 
                                  key="duplicate" 
                                  icon={<CopyOutlined />}
                                  onClick={() => handleDuplicateTemplate(record.id)}
                                >
                                  Duplicate
                                </Menu.Item>
                                <Menu.Item 
                                  key="export" 
                                  icon={<DownloadOutlined />}
                                  onClick={() => handleExportTemplate(record.id)}
                                >
                                  Export
                                </Menu.Item>
                                <Menu.Divider />
                                <Menu.Item 
                                  key="delete" 
                                  icon={<DeleteOutlined />}
                                  onClick={() => handleDeleteTemplate(record.id)}
                                  danger
                                >
                                  Delete
                                </Menu.Item>
                              </Menu>
                            }
                            trigger={['click']}
                          >
                            <Button icon={<EllipsisOutlined />} size="small" />
                          </Dropdown>
                        </Space>
                      )
                    }
                  ]}
                />
              )}
            </TabPane>
            <TabPane tab="58mm Templates" key="58mm">
              {loading ? (
                <div className="py-12 flex justify-center">
                  <Spin />
                </div>
              ) : (
                <Table
                  dataSource={filteredTemplates.filter(t => t.paperWidth === 58)}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  columns={[
                    {
                      title: 'Name',
                      dataIndex: 'name',
                      ellipsis: true,
                      render: (text, record) => (
                        <div>
                          <div>{text}</div>
                          {record.isDefault && <Tag color="green">Default</Tag>}
                        </div>
                      )
                    },
                    {
                      title: 'Description',
                      dataIndex: 'description',
                      ellipsis: true
                    },
                    {
                      title: 'Last Updated',
                      dataIndex: 'updatedAt',
                      render: (date) => new Date(date).toLocaleDateString()
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (_, record) => (
                        <Space>
                          <Button 
                            icon={<EditOutlined />} 
                            onClick={() => handleEditTemplate(record.id)}
                            size="small"
                          />
                          <Dropdown 
                            overlay={
                              <Menu>
                                <Menu.Item 
                                  key="preview" 
                                  icon={<PrinterOutlined />}
                                  onClick={() => handlePreviewTemplate(record)}
                                >
                                  Print Preview
                                </Menu.Item>
                                <Menu.Item 
                                  key="duplicate" 
                                  icon={<CopyOutlined />}
                                  onClick={() => handleDuplicateTemplate(record.id)}
                                >
                                  Duplicate
                                </Menu.Item>
                                <Menu.Item 
                                  key="export" 
                                  icon={<DownloadOutlined />}
                                  onClick={() => handleExportTemplate(record.id)}
                                >
                                  Export
                                </Menu.Item>
                                <Menu.Divider />
                                <Menu.Item 
                                  key="delete" 
                                  icon={<DeleteOutlined />}
                                  onClick={() => handleDeleteTemplate(record.id)}
                                  danger
                                >
                                  Delete
                                </Menu.Item>
                              </Menu>
                            }
                            trigger={['click']}
                          >
                            <Button icon={<EllipsisOutlined />} size="small" />
                          </Dropdown>
                        </Space>
                      )
                    }
                  ]}
                />
              )}
            </TabPane>
            <TabPane tab="80mm Templates" key="80mm">
              {loading ? (
                <div className="py-12 flex justify-center">
                  <Spin />
                </div>
              ) : (
                <Table
                  dataSource={filteredTemplates.filter(t => t.paperWidth === 80)}
                  rowKey="id"
                  pagination={{ pageSize: 10 }}
                  columns={[
                    {
                      title: 'Name',
                      dataIndex: 'name',
                      ellipsis: true,
                      render: (text, record) => (
                        <div>
                          <div>{text}</div>
                          {record.isDefault && <Tag color="green">Default</Tag>}
                        </div>
                      )
                    },
                    {
                      title: 'Description',
                      dataIndex: 'description',
                      ellipsis: true
                    },
                    {
                      title: 'Last Updated',
                      dataIndex: 'updatedAt',
                      render: (date) => new Date(date).toLocaleDateString()
                    },
                    {
                      title: 'Actions',
                      key: 'actions',
                      render: (_, record) => (
                        <Space>
                          <Button 
                            icon={<EditOutlined />} 
                            onClick={() => handleEditTemplate(record.id)}
                            size="small"
                          />
                          <Dropdown 
                            overlay={
                              <Menu>
                                <Menu.Item 
                                  key="preview" 
                                  icon={<PrinterOutlined />}
                                  onClick={() => handlePreviewTemplate(record)}
                                >
                                  Print Preview
                                </Menu.Item>
                                <Menu.Item 
                                  key="duplicate" 
                                  icon={<CopyOutlined />}
                                  onClick={() => handleDuplicateTemplate(record.id)}
                                >
                                  Duplicate
                                </Menu.Item>
                                <Menu.Item 
                                  key="export" 
                                  icon={<DownloadOutlined />}
                                  onClick={() => handleExportTemplate(record.id)}
                                >
                                  Export
                                </Menu.Item>
                                <Menu.Divider />
                                <Menu.Item 
                                  key="delete" 
                                  icon={<DeleteOutlined />}
                                  onClick={() => handleDeleteTemplate(record.id)}
                                  danger
                                >
                                  Delete
                                </Menu.Item>
                              </Menu>
                            }
                            trigger={['click']}
                          >
                            <Button icon={<EllipsisOutlined />} size="small" />
                          </Dropdown>
                        </Space>
                      )
                    }
                  ]}
                />
              )}
            </TabPane>
          </Tabs>
        </Card>
      </Content>
      
      {/* Template Editor Modal */}
      <Modal
        title={editingTemplateId ? 'Edit Receipt Template' : 'Create Receipt Template'}
        visible={editorVisible}
        onCancel={() => setEditorVisible(false)}
        footer={null}
        width={1000}
        destroyOnClose
      >
        <ReceiptTemplateEditor
          initialTemplateId={editingTemplateId || undefined}
          onSave={handleSaveTemplate}
          onPreview={handlePreviewTemplate}
          onCancel={() => setEditorVisible(false)}
        />
      </Modal>
      
      {/* Template Preview Modal */}
      <Modal
        title="Receipt Template Preview"
        visible={previewVisible && previewTemplate !== null}
        onCancel={() => setPreviewVisible(false)}
        footer={null}
        width={600}
        destroyOnClose
      >
        {previewTemplate && <TemplatePreview template={previewTemplate} />}
      </Modal>
      
      {/* Import Template Modal */}
      <Modal
        title="Import Receipt Template"
        visible={importModalVisible}
        onCancel={() => {
          setImportModalVisible(false);
          setImportJson('');
        }}
        onOk={handleImportTemplate}
        okText="Import"
        cancelText="Cancel"
      >
        <div className="mb-4">
          <Text>Paste the exported template JSON below:</Text>
        </div>
        <Input.TextArea
          value={importJson}
          onChange={e => setImportJson(e.target.value)}
          rows={10}
          placeholder="Paste template JSON here..."
        />
      </Modal>
    </AdminLayout>
  );
};

export default ReceiptTemplatesPage;
