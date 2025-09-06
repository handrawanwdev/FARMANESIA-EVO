import { Icons } from "@/components/common/Icons";
import { CardStaffPharmacy } from "@/components/common/card-staff-pharmacy";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useStaff, type Staff } from "@/hooks/use-staff";
import { cn } from "@/lib/utils";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/router";
import { ReactNode, useMemo, useState } from "react";

interface InputWithIconProps extends React.InputHTMLAttributes<HTMLInputElement> {
  startIcon?: ReactNode;
}

const InputWithIcon = ({ startIcon, className, ...props }: InputWithIconProps) => {
  return (
    <div className="relative">
      {startIcon && (
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {startIcon}
        </div>
      )}
      <Input
        className={cn(startIcon ? 'pl-10' : 'pl-3', className)}
        {...props}
      />
    </div>
  );
};

const STAFF_STATUS = {
  active: 'Aktif',
  inactive: 'Tidak Aktif',
  on_leave: 'Cuti'
} as const;

type StaffStatus = keyof typeof STAFF_STATUS;

const ModuleStaff = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StaffStatus | 'all'>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { staff, mutate } = useStaff();
  // Ensure staff is treated as an array of Staff
  const staffList: Staff[] = Array.isArray(staff) ? staff : [];
  const itemsPerPage = 9;

  const filteredStaff = useMemo(() => {
    return staffList.filter(item => {
      const matchesSearch = searchTerm === '' || 
        item.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.email?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesRole = roleFilter === 'all' || item.role === roleFilter;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [staffList, searchTerm, roleFilter, statusFilter]);

  const lastPage = Math.ceil(filteredStaff.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = currentPage * itemsPerPage;
  const currentStaff = filteredStaff.slice(startIndex, endIndex);

  const handleDeleteClick = (staffMember: Staff) => {
    setSelectedStaff(staffMember);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!selectedStaff) return;
    
    try {
      setIsDeleting(true);
      await axios.delete(`/api/staff/${selectedStaff.id}`);
      
      toast({
        title: "Berhasil",
        description: `Data ${selectedStaff.first_name} ${selectedStaff.last_name} berhasil dihapus`,
        variant: "default",
      });
      
      // Refresh the staff list
      await mutate();
      setDeleteDialogOpen(false);
    } catch (error) {
      console.error("Error deleting staff:", error);
      toast({
        title: "Error",
        description: "Gagal menghapus data staff. Silakan coba lagi nanti.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Extract unique roles for filter
  const roles = useMemo(() => {
    const roleSet = new Set(staffList.map(s => s.role).filter(Boolean));
    return Array.from(roleSet).sort();
  }, [staffList]);
  return (
    <div className="space-y-6">
      {/* Header with search and add button */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Daftar Staff</h1>
        <div className="w-full md:w-auto flex-1 max-w-2xl">
          <InputWithIcon 
            className="bg-white w-full" 
            placeholder="Cari nama atau email staff..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
            startIcon={<Icons.search className="h-4 w-4 text-gray-400" />}
          />
        </div>
        <Button 
          size="sm" 
          className="w-full md:w-auto bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600"
          onClick={() => router.push('/staff/new')}
        >
          <Icons.add size={18} className="mr-2" />
          <span>Tambah Petugas</span>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <Tabs 
              value={statusFilter} 
              onValueChange={(value) => {
                setStatusFilter(value as StaffStatus | 'all');
                setCurrentPage(1);
              }}
              className="w-full"
            >
              <TabsList className="w-full bg-gray-100 p-1 h-auto">
                <TabsTrigger 
                  value="all" 
                  className={cn(
                    "flex-1 py-1.5 text-sm",
                    statusFilter === 'all' && "bg-white text-red-600 shadow-sm"
                  )}
                >
                  Semua
                </TabsTrigger>
                {Object.entries(STAFF_STATUS).map(([key, label]) => (
                  <TabsTrigger 
                    key={key}
                    value={key}
                    className={cn(
                      "flex-1 py-1.5 text-sm",
                      statusFilter === key && "bg-white text-red-600 shadow-sm"
                    )}
                  >
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Jabatan</label>
            <Select
              value={roleFilter}
              onValueChange={(value) => {
                setRoleFilter(value);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full bg-white">
                <SelectValue placeholder="Semua Jabatan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Jabatan</SelectItem>
                {roles.map((role) => (
                  <SelectItem key={role} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-end">
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
              onClick={() => {
                setSearchTerm('');
                setRoleFilter('all');
                setStatusFilter('all');
              }}
            >
              Reset Filter
            </Button>
          </div>
        </div>
      </div>

      {/* Staff Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-lg bg-gray-100" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          title="Terjadi kesalahan"
          description="Gagal memuat data staff. Silakan coba lagi nanti."
          icon={
            <Icons.alertCircle className="mx-auto h-10 w-10 text-red-500" />
          }
          action={
            <Button
              variant="outline"
              onClick={() => mutate()}
              className="mt-4"
            >
              <Icons.refreshCw className="mr-2 h-4 w-4" />
              Coba Lagi
            </Button>
          }
        />
      ) : currentStaff.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentStaff.map((item) => (
              <CardStaffPharmacy
                key={item.id}
                id={item.id}
                first_name={item.first_name}
                last_name={item.last_name}
                email={item.email}
                phone={item.phone}
                image_id={item.image_id}
                role={item.role}
                status={item.status as 'active' | 'inactive' | 'on_leave'}
                onDelete={() => handleDeleteClick(item)}
              />
            ))}
          </div>
          
          {/* Pagination */}
          {lastPage > 1 && (
            <div className="flex justify-center mt-8">
              <Pagination
                currentPage={currentPage}
                lastPage={lastPage}
                maxLength={5}
                setCurrentPage={setCurrentPage}
              />
            </div>
          )}
        </>
      ) : (
        <EmptyState 
          title={searchTerm || roleFilter !== 'all' || statusFilter !== 'all' 
            ? "Staff tidak ditemukan" 
            : "Belum ada staff"}
          description={
            searchTerm || roleFilter !== 'all' || statusFilter !== 'all'
              ? "Coba ubah kata kunci pencarian atau filter yang Anda gunakan"
              : "Mulai dengan menambahkan staff baru ke dalam sistem"
          }
          icon={
            <Icons.users className="mx-auto h-10 w-10 text-gray-400" />
          }
          action={
            <Link href="/staff/new">
              <Button>
                <Icons.plus className="mr-2 h-4 w-4" />
                Tambah Staff Baru
              </Button>
            </Link>
          }
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data Staff</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus {selectedStaff?.first_name} {selectedStaff?.last_name}? Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              Batal
            </AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                'Hapus'
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ModuleStaff;
