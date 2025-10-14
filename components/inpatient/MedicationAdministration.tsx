import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FaPills, FaClock, FaCheck, FaExclamationTriangle, FaPlus } from 'react-icons/fa';
import { MedicationOrder, MedicationAdministration as MedAdmin } from '@/types/inpatient';

interface MedicationAdministrationProps {
  patientId: string;
  medicationOrders: MedicationOrder[];
  administrations: MedAdmin[];
  onMedicationGive?: (administration: Omit<MedAdmin, 'id'>) => void;
}

const MedicationAdministration: React.FC<MedicationAdministrationProps> = ({
  patientId,
  medicationOrders,
  administrations,
  onMedicationGive
}) => {
  const [selectedOrder, setSelectedOrder] = useState<MedicationOrder | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const patientOrders = medicationOrders.filter(order => order.patientId === patientId);
  const patientAdmins = administrations.filter(admin => admin.patientId === patientId);

  const getOrderStatus = (order: MedicationOrder) => {
    const now = new Date();
    const orderDate = new Date(order.orderDate);
    const endDate = order.endDate ? new Date(order.endDate) : null;

    if (order.status === 'discontinued') return 'discontinued';
    if (endDate && now > endDate) return 'completed';
    if (order.status === 'pending') return 'pending';
    return 'active';
  };

  const getNextDoseTime = (order: MedicationOrder) => {
    const lastAdmin = patientAdmins
      .filter(admin => admin.medicationOrderId === order.id)
      .sort((a, b) => new Date(b.administeredAt).getTime() - new Date(a.administeredAt).getTime())[0];

    if (!lastAdmin) {
      return new Date(); // First dose
    }

    const lastTime = new Date(lastAdmin.administeredAt);
    const intervalHours = 24 / order.frequency.timesPerDay;
    return new Date(lastTime.getTime() + intervalHours * 60 * 60 * 1000);
  };

  const isDueForDose = (order: MedicationOrder) => {
    const nextDose = getNextDoseTime(order);
    const now = new Date();
    return now >= nextDose;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500 text-white';
      case 'pending': return 'bg-yellow-500 text-white';
      case 'completed': return 'bg-blue-500 text-white';
      case 'discontinued': return 'bg-red-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const handleGiveMedication = (order: MedicationOrder) => {
    setSelectedOrder(order);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Active Medication Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Daftar Obat Aktif</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {patientOrders.length > 0 ? (
              patientOrders.map(order => {
                const status = getOrderStatus(order);
                const isDue = isDueForDose(order);
                const nextDose = getNextDoseTime(order);
                
                return (
                  <div key={order.id} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <FaPills className="text-blue-500" />
                          <h3 className="font-semibold">{order.medication.name}</h3>
                          <Badge className={getStatusColor(status)}>
                            {status}
                          </Badge>
                          {isDue && status === 'active' && (
                            <Badge className="bg-orange-500 text-white">
                              <FaClock className="mr-1" size={10} />
                              Due
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {order.medication.strength} - {order.route}
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <span className="text-gray-500">Dosis:</span>
                            <p className="font-medium">{order.dosage}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Frekuensi:</span>
                            <p className="font-medium">{order.frequency.timesPerDay}x/hari</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Dosis Berikutnya:</span>
                            <p className="font-medium">
                              {nextDose.toLocaleTimeString('id-ID', { 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </p>
                          </div>
                          <div>
                            <span className="text-gray-500">Dokter:</span>
                            <p className="font-medium">{order.prescribedBy}</p>
                          </div>
                        </div>
                        {order.instructions && (
                          <div className="mt-2 p-2 bg-yellow-50 rounded text-sm">
                            <p className="text-yellow-800">{order.instructions}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="ml-4">
                        {status === 'active' && (
                          <Button
                            size="sm"
                            className={`${isDue ? 'bg-gradient-to-r from-red-600 to-orange-500' : 'bg-gray-400'}`}
                            disabled={!isDue}
                            onClick={() => handleGiveMedication(order)}
                          >
                            <FaCheck className="mr-1" size={12} />
                            Berikan
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Recent Administrations */}
                    <div className="mt-3 pt-3 border-t">
                      <h4 className="text-sm font-medium mb-2">Riwayat Pemberian (24 jam terakhir)</h4>
                      <div className="space-y-1">
                        {patientAdmins
                          .filter(admin => 
                            admin.medicationOrderId === order.id &&
                            new Date(admin.administeredAt) > new Date(Date.now() - 24 * 60 * 60 * 1000)
                          )
                          .slice(0, 3)
                          .map(admin => (
                            <div key={admin.id} className="flex justify-between items-center text-sm">
                              <span>
                                {new Date(admin.administeredAt).toLocaleString('id-ID')}
                              </span>
                              <span className="text-gray-600">
                                {admin.dosageGiven} - {admin.administeredBy}
                              </span>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-center py-8">Tidak ada order obat aktif</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Medication Administration Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Berikan Obat</DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <h3 className="font-semibold">{selectedOrder.medication.name}</h3>
                <p className="text-sm text-gray-600">{selectedOrder.medication.strength}</p>
                <p className="text-sm">Dosis yang diresepkan: {selectedOrder.dosage}</p>
              </div>

              <div>
                <Label htmlFor="actualDose">Dosis yang Diberikan</Label>
                <Input 
                  id="actualDose" 
                  defaultValue={selectedOrder.dosage}
                  placeholder="Masukkan dosis aktual"
                />
              </div>

              <div>
                <Label htmlFor="administrationRoute">Rute Pemberian</Label>
                <Select defaultValue={selectedOrder.route}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="oral">Oral</SelectItem>
                    <SelectItem value="iv">Intravena</SelectItem>
                    <SelectItem value="im">Intramuskular</SelectItem>
                    <SelectItem value="sc">Subkutan</SelectItem>
                    <SelectItem value="topical">Topikal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="administrationTime">Waktu Pemberian</Label>
                <Input 
                  id="administrationTime" 
                  type="datetime-local"
                  defaultValue={new Date().toISOString().slice(0, 16)}
                />
              </div>

              <div>
                <Label htmlFor="administrationNotes">Catatan</Label>
                <Textarea 
                  id="administrationNotes"
                  placeholder="Catatan pemberian obat (opsional)"
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Batal
                </Button>
                <Button 
                  className="flex-1 bg-gradient-to-r from-red-600 to-orange-500"
                  onClick={() => {
                    // Handle medication administration
                    setIsDialogOpen(false);
                  }}
                >
                  <FaCheck className="mr-2" size={12} />
                  Konfirmasi
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* PRN Medications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <FaExclamationTriangle className="text-yellow-500" />
            Obat PRN (Bila Perlu)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {patientOrders
              .filter(order => order.frequency.asNeeded)
              .map(order => (
                <div key={order.id} className="p-3 border rounded-lg bg-yellow-50">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-medium">{order.medication.name}</h4>
                      <p className="text-sm text-gray-600">
                        {order.dosage} - {order.route}
                      </p>
                      <p className="text-sm text-gray-600">
                        Indikasi: {order.frequency.indication || 'Sesuai kebutuhan'}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleGiveMedication(order)}
                    >
                      Berikan
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MedicationAdministration;
