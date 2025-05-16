import React, { useState, useEffect } from "react";
import { NextPage } from "next";
import InventoryPageLayout from "@/modules/inventory/components/InventoryPageLayout";
import { Button } from "@/components/ui/button";
import { FaSync, FaCalendarTimes } from "react-icons/fa";

const ExpiryPage: NextPage = () => {
  const [loading, setLoading] = useState(false);

  return (
    <InventoryPageLayout title="Pelacakan Kadaluarsa" description="Pantau produk yang akan kadaluarsa">
      <div className="bg-white p-8 rounded-lg border border-red-100">
        <h1 className="text-2xl font-bold mb-4 flex items-center">
          <FaCalendarTimes className="mr-2 text-red-500" /> 
          Pelacakan Kadaluarsa
        </h1>
        
        <div className="flex flex-col items-center justify-center py-12">
          <div className="bg-red-50 p-6 rounded-full mb-4">
            <FaCalendarTimes className="w-12 h-12 text-red-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">Tidak Ada Data Kadaluarsa</h3>
          <p className="text-gray-500 text-center mb-6 max-w-md">
            Tidak ada produk yang mendekati tanggal kadaluarsa saat ini.
          </p>
          <Button
            onClick={() => setLoading(true)}
            className="bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white"
          >
            <FaSync className="mr-2 w-4 h-4" /> Muat Ulang Data
          </Button>
        </div>
      </div>
    </InventoryPageLayout>
  );
};

export default ExpiryPage;
