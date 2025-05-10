import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FaSearch, FaUserMd, FaNotesMedical, FaArrowRight } from 'react-icons/fa';
import Link from 'next/link';

interface PatientRecord {
  id: string;
  mrNumber: string;
  name: string;
  age: number;
  gender: string;
  dob: string;
  address: string;
  phone: string;
  insurance: string;
  insuranceNumber: string;
  complaints: string;
  queueNumber: string;
  visitDate: string;
  visitTime: string;
  lastVisit: string;
  primaryDiagnosis: string;
  doctor: string;
}

const RMEListPage: React.FC = () => {
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string|null>(null);
  const router = useRouter();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/klinik/rme/list?q=${encodeURIComponent(search)}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setRecords(data.data);
        else setRecords([]);
        setError(null);
      })
      .catch(() => setError('Gagal memuat data rekam medis'))
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <Head>
        <title>Daftar Rekam Medis Pasien | FARMANESIA-EVO</title>
      </Head>
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Daftar Rekam Medis Pasien</h1>
      <Card className="border-red-100 mb-6">
        <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <Input
              placeholder="Cari nama pasien atau No. RM..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="border-red-100 focus:ring-red-500 focus:border-orange-500"
              prefix={<FaSearch className="text-red-500" />}
            />
          </div>
        </CardContent>
      </Card>
      <Card className="border-red-100">
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-red-600 to-orange-500 text-white">
                <th className="py-3 px-4 text-left">No. RM</th>
                <th className="py-3 px-4 text-left">Nama Pasien</th>
                <th className="py-3 px-4 text-left">Jenis Kelamin</th>
                <th className="py-3 px-4 text-left">Usia</th>
                <th className="py-3 px-4 text-left">Diagnosa Utama</th>
                <th className="py-3 px-4 text-left">Dokter</th>
                <th className="py-3 px-4 text-left">Kunjungan Terakhir</th>
                <th className="py-3 px-4 text-left">No. Asuransi</th>
                <th className="py-3 px-4 text-left">Keluhan Utama</th>
                <th className="py-3 px-4 text-left">No. Antrian</th>
                <th className="py-3 px-4 text-left">Tgl Kunjungan</th>
                <th className="py-3 px-4 text-left">Jam Kunjungan</th>
                <th className="py-3 px-4 text-left">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={13} className="text-center py-8">Memuat data...</td></tr>
              ) : error ? (
                <tr><td colSpan={13} className="text-center text-red-500 py-8">{error}</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={13} className="text-center py-8">Tidak ada data rekam medis ditemukan.</td></tr>
              ) : (
                records.map(rec => (
                  <tr key={rec.id} className="border-b border-gray-100 hover:bg-red-50 transition-all">
                    <td className="py-3 px-4 font-mono">{rec.mrNumber}</td>
                    <td className="py-3 px-4">{rec.name}</td>
                    <td className="py-3 px-4">{rec.gender}</td>
                    <td className="py-3 px-4">{rec.age}</td>
                    <td className="py-3 px-4">{rec.primaryDiagnosis}</td>
                    <td className="py-3 px-4">{rec.doctor}</td>
                    <td className="py-3 px-4">{rec.lastVisit}</td>
                    <td className="py-3 px-4">{rec.insuranceNumber}</td>
                    <td className="py-3 px-4">{rec.complaints}</td>
                    <td className="py-3 px-4">{rec.queueNumber}</td>
                    <td className="py-3 px-4">{rec.visitDate}</td>
                    <td className="py-3 px-4">{rec.visitTime}</td>
                    <td className="py-3 px-4">
                      <Link href={`/klinik/poli-umum/rme/${rec.id}`} passHref>
                        <Button size="sm" variant="outline" className="border-red-100 text-red-600 hover:bg-red-50">
                          <FaNotesMedical className="mr-2" /> Detail
                          <FaArrowRight className="ml-2" />
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default RMEListPage;
