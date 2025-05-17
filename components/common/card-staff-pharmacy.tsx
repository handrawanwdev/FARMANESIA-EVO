import Image from 'next/image';
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Eye, Edit, Trash2, User, Phone, Mail } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useState } from "react";
import { type Staff } from "@/hooks/use-staff";

interface StaffCardProps extends Pick<Staff, 
  'id' | 'first_name' | 'last_name' | 'role' | 'image_id' | 'email' | 'phone' | 'status'
> {
  className?: string;
  isLoading?: boolean;
  onDelete?: () => void;
}

const CardStaffPharmacy: React.FC<StaffCardProps> = ({
  id,
  first_name,
  last_name,
  role,
  image_id,
  email,
  phone,
  status = 'active' as const,
  className,
  isLoading = false,
  onDelete,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!onDelete) return;
    
    try {
      setIsDeleting(true);
      await onDelete();
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };
  if (isLoading) {
    return (
      <div className={cn("flex w-full max-w-2xl bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden", className)}>
        <Skeleton className="h-48 w-48 rounded-l-xl" />
        <div className="p-6 flex-1 flex flex-col justify-between">
          <div>
            <Skeleton className="h-6 w-48 mb-2" />
            <Skeleton className="h-4 w-32 mb-4" />
            <Skeleton className="h-4 w-24" />
          </div>
          <Skeleton className="h-9 w-24 self-end mt-4" />
        </div>
      </div>
    );
  }

  const statusVariant = {
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    on_leave: 'bg-yellow-100 text-yellow-800',
  };

  // Handle image error
  const [imgSrc, setImgSrc] = useState(image_id || '/images/placeholder-user.jpg');
  const [isHovered, setIsHovered] = useState(false);

  return (
    <article 
      className={cn(
        "group flex w-full max-w-2xl bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 overflow-hidden",
        "hover:border-red-100 hover:ring-1 hover:ring-red-100",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-48 w-48 flex-shrink-0 bg-gray-50 flex items-center justify-center">
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={`${first_name} ${last_name}`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            priority
            onError={() => setImgSrc('')}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <User className="w-16 h-16 mb-2" />
            <span className="text-sm">No image</span>
          </div>
        )}
        {isHovered && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
            <span className="text-white text-sm font-medium">
              {first_name} {last_name}
            </span>
          </div>
        )}
      </div>
      
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-red-600 transition-colors">
                {first_name} {last_name}
              </h3>
              <p className="text-sm text-gray-500 capitalize">{role}</p>
            </div>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Badge 
                      variant={
                        status === 'active' ? 'default' : 
                        status === 'on_leave' ? 'secondary' : 
                        'outline'
                      }
                      className={cn(
                        'cursor-help',
                        status === 'active' && 'bg-green-100 text-green-800 hover:bg-green-100',
                        status === 'on_leave' && 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
                        status === 'inactive' && 'bg-gray-100 text-gray-800 hover:bg-gray-100',
                      )}
                    >
                      {status === 'active' ? 'Aktif' : status === 'on_leave' ? 'Cuti' : 'Non-Aktif'}
                    </Badge>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Status: {status === 'active' ? 'Aktif' : status === 'on_leave' ? 'Sedang Cuti' : 'Tidak Aktif'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          
          {(email || phone) && (
            <div className="mt-4 space-y-1 text-sm text-gray-600">
              {email && <p className="flex items-center">
                <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                {email}
              </p>}
              {phone && <p className="flex items-center">
                <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                {phone}
              </p>}
            </div>
          )}
        </div>
        
        <div className="mt-4 flex items-center justify-between">
          <Link 
            href={`/staff/${id}`} 
            className={cn(
              "inline-flex items-center text-sm font-medium transition-colors",
              "text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-md"
            )}
            aria-label={`Lihat detail ${first_name} ${last_name}`}
          >
            Lihat Detail
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          
          {/* Quick Actions */}
          <div className="flex items-center space-x-2">
            {phone && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <a 
                    href={`tel:${phone}`}
                    className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-red-600 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Phone className="h-4 w-4" />
                    <span className="sr-only">Telepon</span>
                  </a>
                </TooltipTrigger>
                <TooltipContent>Telepon {first_name}</TooltipContent>
              </Tooltip>
            )}
            {email && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <a 
                    href={`mailto:${email}`}
                    className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100 hover:text-red-600 transition-colors"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Mail className="h-4 w-4" />
                    <span className="sr-only">Email</span>
                  </a>
                </TooltipTrigger>
                <TooltipContent>Email {first_name}</TooltipContent>
              </Tooltip>
            )}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-4 w-4" />
                <span className="sr-only">Menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem asChild>
                <Link href={`/staff/${id}`} className="cursor-pointer">
                  <Eye className="mr-2 h-4 w-4" />
                  <span>Lihat</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/staff/${id}/edit`} className="cursor-pointer">
                  <Edit className="mr-2 h-4 w-4" />
                  <span>Edit</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="text-red-600 focus:text-red-600 focus:bg-red-50"
                onSelect={(e) => {
                  e.preventDefault();
                  setShowDeleteConfirm(true);
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Hapus</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-xl z-10">
          <div className="bg-white p-4 rounded-lg max-w-xs w-full mx-4">
            <h4 className="font-medium text-gray-900 mb-2">Hapus Staff?</h4>
            <p className="text-sm text-gray-600 mb-4">
              Apakah Anda yakin ingin menghapus {first_name} {last_name}?
            </p>
            <div className="flex justify-end space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(false);
                }}
                disabled={isDeleting}
              >
                Batal
              </Button>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? 'Menghapus...' : 'Hapus'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export { CardStaffPharmacy as default, CardStaffPharmacy };
export type { StaffCardProps };