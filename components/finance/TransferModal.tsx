// components/TransferModal.tsx
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

type TransferData = {
  id?: string;
  tanggal: string;
  sumber: string;
  tujuan: string;
  jenis: string;
  status: string;
  jumlah: string;
};

interface TransferModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: TransferData) => void;
  initialData?: TransferData; // kalau ada berarti edit mode
}

export default function TransferModal({
  open,
  onClose,
  onSave,
  initialData,
}: TransferModalProps) {
  const [formData, setFormData] = useState<TransferData>({
    tanggal: "",
    sumber: "",
    tujuan: "",
    jenis: "Transfer",
    status: "Pending",
    jumlah: "",
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleChange = (field: keyof TransferData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            {initialData ? "Update Transfer" : "Tambah Transfer"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="tanggal">Tanggal</Label>
            <Input
              id="tanggal"
              type="date"
              value={formData.tanggal}
              onChange={(e) => handleChange("tanggal", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Sumber</Label>
              <Input
                placeholder="Contoh: Bank BCA"
                value={formData.sumber}
                onChange={(e) => handleChange("sumber", e.target.value)}
              />
            </div>
            <div>
              <Label>Tujuan</Label>
              <Input
                placeholder="Contoh: Kas Kecil"
                value={formData.tujuan}
                onChange={(e) => handleChange("tujuan", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Jenis</Label>
              <Select
                value={formData.jenis}
                onValueChange={(val) => handleChange("jenis", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Transfer">Transfer</SelectItem>
                  <SelectItem value="Deposit">Deposit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select
                value={formData.status}
                onValueChange={(val) => handleChange("status", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Jumlah</Label>
            <Input
              type="number"
              placeholder="Rp ..."
              value={formData.jumlah}
              onChange={(e) => handleChange("jumlah", e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>
            {initialData ? "Update" : "Simpan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
