import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger,
  Button,
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '../../../components/ui';
import { 
  FaPlus, 
  FaExclamationTriangle, 
  FaCheckCircle, 
  FaSync, 
  FaCreditCard, 
  FaBuilding,
  FaBoxes,
  FaTruck,
  FaUsers,
  FaNetworkWired,
  FaEdit,
  FaTrash
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { IntegrationConfig, IntegrationType } from './IntegrationTypes';

// Mock data for integrations
const initialIntegrations: IntegrationConfig[] = [
  {
    id: '1',
    name: 'Midtrans Payment Gateway',
    type: 'payment_gateway',
    isActive: true,
    createdAt: '2025-02-15',
    updatedAt: '2025-04-28',
    credentials: {
      apiKey: 'mid-server-******',
      secretKey: 'mid-server-******',
      environment: 'production'
    },
    settings: {
      supportedMethods: ['credit_card', 'bank_transfer', 'e_wallet'],
      callbackUrl: 'https://farmaevo.com/api/payments/callback',
      notificationUrl: 'https://farmaevo.com/api/payments/notification',
      autoRedirect: true
    },
    status: 'active',
    lastSyncTime: '2025-04-30T06:15:22Z'
  },
  {
    id: '2',
    name: 'DJP Online Tax Integration',
    type: 'tax_authority',
    isActive: true,
    createdAt: '2025-01-10',
    updatedAt: '2025-04-15',
    credentials: {
      username: 'farmaevo_tax',
      password: '********',
      certificateFile: 'cert/djp_cert.p12'
    },
    settings: {
      autoSubmit: false,
      reminderDays: 7,
      taxIdNumber: '01.234.567.8-123.000'
    },
    status: 'active',
    lastSyncTime: '2025-04-29T09:30:15Z'
  },
  {
    id: '3',
    name: 'Inventory Sync - Branch Network',
    type: 'inventory',
    isActive: true,
    createdAt: '2025-03-05',
    updatedAt: '2025-04-20',
    credentials: {
      apiKey: 'inv-api-*******',
      apiEndpoint: 'https://api.farmaevo.com/inventory/sync'
    },
    settings: {
      syncInterval: 30,
      syncOnChange: true,
      notifyOnLowStock: true,
      lowStockThreshold: 10
    },
    status: 'active',
    lastSyncTime: '2025-04-30T07:45:11Z'
  },
  {
    id: '4',
    name: 'JNE Shipping Integration',
    type: 'shipping',
    isActive: false,
    createdAt: '2025-02-20',
    updatedAt: '2025-04-10',
    credentials: {
      apiKey: 'jne-********',
      accountId: 'FARMAEVO01'
    },
    settings: {
      defaultCourier: 'REG',
      printLabels: true,
      trackingEnabled: true,
      sendNotifications: true
    },
    status: 'inactive',
    lastSyncTime: '2025-04-10T14:22:45Z'
  },
  {
    id: '5',
    name: 'Accurate Accounting',
    type: 'accounting',
    isActive: true,
    createdAt: '2025-01-25',
    updatedAt: '2025-04-25',
    credentials: {
      apiKey: 'acc-*********',
      secretKey: 'acc-*********'
    },
    settings: {
      autoSync: true,
      syncInterval: 120
    },
    status: 'error',
    lastSyncTime: '2025-04-25T10:12:15Z'
  }
];

const IntegrationSettingsModule: React.FC = () => {
  // State
  const [integrations, setIntegrations] = useState<IntegrationConfig[]>(initialIntegrations);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [formState, setFormState] = useState<Partial<IntegrationConfig>>({
    name: '',
    type: 'payment_gateway',
    isActive: true,
    credentials: {},
    settings: {}
  });
  
  // Filter integrations based on active tab
  const getFilteredIntegrations = () => {
    if (activeTab === 'all') return integrations;
    if (activeTab === 'active') return integrations.filter(i => i.isActive);
    if (activeTab === 'inactive') return integrations.filter(i => !i.isActive);
    return integrations.filter(i => i.type === activeTab);
  };
  
  // Get icon based on integration type
  const getIntegrationIcon = (type: IntegrationType) => {
    switch (type) {
      case 'payment_gateway':
        return <FaCreditCard className="h-5 w-5 text-blue-600" />;
      case 'tax_authority':
        return <FaBuilding className="h-5 w-5 text-red-600" />;
      case 'inventory':
        return <FaBoxes className="h-5 w-5 text-green-600" />;
      case 'shipping':
        return <FaTruck className="h-5 w-5 text-orange-600" />;
      case 'customer_management':
        return <FaUsers className="h-5 w-5 text-purple-600" />;
      default:
        return <FaNetworkWired className="h-5 w-5 text-gray-600" />;
    }
  };
  
  // Get status indicator
  const getStatusIndicator = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <div className="flex items-center">
            <FaCheckCircle className="mr-1.5 h-3 w-3 text-green-600" />
            <span className="text-green-700">Active</span>
          </div>
        );
      case 'error':
        return (
          <div className="flex items-center">
            <FaExclamationTriangle className="mr-1.5 h-3 w-3 text-red-600" />
            <span className="text-red-700">Error</span>
          </div>
        );
      case 'inactive':
        return (
          <div className="flex items-center">
            <span className="inline-block mr-1.5 h-2 w-2 rounded-full bg-gray-400" />
            <span className="text-gray-700">Inactive</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center">
            <span className="inline-block mr-1.5 h-2 w-2 rounded-full bg-yellow-400" />
            <span className="text-yellow-700">Pending</span>
          </div>
        );
    }
  };
  
  // Handle adding new integration
  const handleAddIntegration = () => {
    setIsEditing(false);
    setFormState({
      name: '',
      type: 'payment_gateway',
      isActive: true,
      credentials: {},
      settings: {}
    });
    setDialogOpen(true);
  };
  
  // Handle editing integration
  const handleEditIntegration = (integration: IntegrationConfig) => {
    setIsEditing(true);
    setFormState({...integration});
    setDialogOpen(true);
  };
  
  // Handle toggle active state
  const handleToggleActive = (id: string) => {
    setIntegrations(
      integrations.map(integration => 
        integration.id === id 
          ? { ...integration, isActive: !integration.isActive, status: !integration.isActive ? 'active' : 'inactive' } 
          : integration
      )
    );
    const integration = integrations.find(i => i.id === id);
    if (integration) {
      toast.success(`${integration.name} ${integration.isActive ? 'deactivated' : 'activated'} successfully`);
    }
  };
  
  // Handle deleting integration
  const handleDeleteIntegration = (id: string) => {
    setIntegrations(integrations.filter(integration => integration.id !== id));
    toast.success('Integration deleted successfully');
  };
  
  // Handle saving integration
  const handleSaveIntegration = () => {
    if (!formState.name || !formState.type) {
      toast.error('Name and type are required');
      return;
    }
    
    if (isEditing && formState.id) {
      setIntegrations(
        integrations.map(integration =>
          integration.id === formState.id
            ? { 
                ...integration,
                ...formState,
                updatedAt: new Date().toISOString().split('T')[0]
              }
            : integration
        )
      );
      toast.success('Integration updated successfully');
    } else {
      const newId = (Math.max(...integrations.map(i => parseInt(i.id))) + 1).toString();
      setIntegrations([
        ...integrations,
        {
          id: newId,
          name: formState.name || '',
          type: formState.type as IntegrationType,
          isActive: formState.isActive || false,
          createdAt: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString().split('T')[0],
          credentials: formState.credentials || {},
          settings: formState.settings || {},
          status: formState.isActive ? 'active' : 'inactive'
        }
      ]);
      toast.success('Integration added successfully');
    }
    
    setDialogOpen(false);
  };
  
  return (
    <div className="container px-4 py-6 mx-auto max-w-7xl">
      {/* Navigation & Header */}
      <Card className="border-red-100 shadow-sm bg-white mb-6">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold text-gray-800">Integration Settings</CardTitle>
            <Button 
              onClick={handleAddIntegration}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              <FaPlus className="mr-2 h-4 w-4" />
              Add Integration
            </Button>
          </div>
          <CardDescription className="text-gray-500">
            Manage connections with external systems and services
          </CardDescription>
        </CardHeader>
      </Card>
      
      {/* Tabs & Content */}
      <Card className="border-red-100 shadow-sm bg-white">
        <CardContent className="p-6">
          <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6 bg-gray-100">
              <TabsTrigger 
                value="all"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                All
              </TabsTrigger>
              <TabsTrigger 
                value="active"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Active
              </TabsTrigger>
              <TabsTrigger 
                value="payment_gateway"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Payment Gateways
              </TabsTrigger>
              <TabsTrigger 
                value="tax_authority"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Tax Authorities
              </TabsTrigger>
              <TabsTrigger 
                value="inventory"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Inventory
              </TabsTrigger>
              <TabsTrigger 
                value="shipping"
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-600 data-[state=active]:to-orange-500 data-[state=active]:text-white"
              >
                Shipping
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value={activeTab} className="mt-0 space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Integration</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last Updated</TableHead>
                    <TableHead>Last Sync</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getFilteredIntegrations().map(integration => (
                    <TableRow key={integration.id}>
                      <TableCell>
                        <div className="flex items-center">
                          {getIntegrationIcon(integration.type)}
                          <span className="ml-2 font-medium">{integration.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">{integration.type.replace('_', ' ')}</TableCell>
                      <TableCell>{getStatusIndicator(integration.status)}</TableCell>
                      <TableCell>{integration.updatedAt}</TableCell>
                      <TableCell>{integration.lastSyncTime ? new Date(integration.lastSyncTime).toLocaleString('id-ID') : '-'}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            onClick={() => handleEditIntegration(integration)}
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 text-yellow-600"
                          >
                            <FaEdit className="h-4 w-4" />
                          </Button>
                          <Button 
                            onClick={() => handleToggleActive(integration.id)}
                            variant="outline"
                            size="sm"
                            className={`h-8 w-8 p-0 ${integration.isActive ? 'text-gray-600' : 'text-green-600'}`}
                          >
                            <FaSync className="h-4 w-4" />
                          </Button>
                          <Button 
                            onClick={() => handleDeleteIntegration(integration.id)}
                            variant="outline"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-600"
                          >
                            <FaTrash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      
      {/* Add/Edit Integration Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isEditing ? 'Edit Integration' : 'Add New Integration'}</DialogTitle>
            <DialogDescription>
              {isEditing ? 'Update integration settings' : 'Set up a new integration with external service'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                value={formState.name}
                onChange={(e) => setFormState({...formState, name: e.target.value})}
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="text-right">
                Type
              </Label>
              <Select
                value={formState.type}
                onValueChange={(value) => setFormState({
                  ...formState, 
                  type: value as IntegrationType
                })}
                disabled={isEditing}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="payment_gateway">Payment Gateway</SelectItem>
                  <SelectItem value="tax_authority">Tax Authority</SelectItem>
                  <SelectItem value="inventory">Inventory</SelectItem>
                  <SelectItem value="shipping">Shipping</SelectItem>
                  <SelectItem value="erp">ERP</SelectItem>
                  <SelectItem value="accounting">Accounting</SelectItem>
                  <SelectItem value="pos">POS</SelectItem>
                  <SelectItem value="customer_management">Customer Management</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="isActive" className="text-right">
                Active
              </Label>
              <div className="col-span-3 flex items-center">
                <Switch 
                  id="isActive"
                  checked={formState.isActive}
                  onCheckedChange={(checked) => setFormState({...formState, isActive: checked})}
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-600 data-[state=checked]:to-orange-500"
                />
              </div>
            </div>
            
            {/* Simplified credential and settings fields - in a real implementation these would be dynamic based on integration type */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="apiKey" className="text-right">
                API Key
              </Label>
              <Input
                id="apiKey"
                type="password"
                value="********"
                className="col-span-3"
                placeholder="Enter API Key"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="apiEndpoint" className="text-right">
                API Endpoint
              </Label>
              <Input
                id="apiEndpoint"
                value={isEditing ? "https://api.example.com" : ""}
                className="col-span-3"
                placeholder="https://api.example.com"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setDialogOpen(false)}
              className="border-red-100 hover:bg-red-50 text-red-600"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveIntegration}
              className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
            >
              {isEditing ? 'Update' : 'Add'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default IntegrationSettingsModule;
