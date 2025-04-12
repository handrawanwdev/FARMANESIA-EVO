import React from 'react';
import { useRouter } from 'next/router';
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
import { FaExclamationTriangle, FaArrowRight } from 'react-icons/fa';

interface SubscriptionLimitAlertProps {
  isOpen: boolean;
  onClose: () => void;
  resourceType: string;
  currentPlan: string;
  limit: number;
}

export default function SubscriptionLimitAlert({
  isOpen,
  onClose,
  resourceType,
  currentPlan,
  limit
}: SubscriptionLimitAlertProps) {
  const router = useRouter();
  
  const handleUpgrade = () => {
    onClose();
    router.push('/billing?tab=subscription&from=settings');
  };
  
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-2 text-amber-600">
            <FaExclamationTriangle className="h-5 w-5" />
            <AlertDialogTitle>Batas Paket Langganan</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="pt-3">
            <p className="mb-3">
              Anda telah mencapai batas maksimum <span className="font-semibold">{resourceType}</span> pada paket langganan <span className="font-semibold">{currentPlan}</span> Anda.
            </p>
            <div className="bg-orange-50 p-3 rounded-md border border-orange-100 mb-3">
              <p className="text-orange-800 text-sm">
                Batas maksimum {resourceType} pada paket Anda: <span className="font-bold">{limit}</span>
              </p>
            </div>
            <p className="text-sm text-gray-600">
              Untuk menambah lebih banyak {resourceType}, silakan tingkatkan paket langganan Anda ke paket yang lebih tinggi.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="border-gray-300">Batal</AlertDialogCancel>
          <AlertDialogAction 
            onClick={handleUpgrade}
            className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white inline-flex items-center"
          >
            Kelola Langganan <FaArrowRight className="ml-2 h-4 w-4" />
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
