import { ShiftLogEntry } from '../components/pos/premium/ShiftLog';

export const mockShiftLogs: ShiftLogEntry[] = [
  {
    id: '1',
    type: 'open',
    timestamp: new Date('2025-05-03T07:00:00'),
    cashAmount: 1000000,
    staffName: 'Dewi Suryani',
  },
  {
    id: '2',
    type: 'close',
    timestamp: new Date('2025-05-03T15:00:00'),
    cashAmount: 3752500,
    staffName: 'Dewi Suryani',
    handoverTo: 'Budi Santoso',
    handoverToRole: 'Kasir Shift Sore'
  },
  {
    id: '3',
    type: 'open',
    timestamp: new Date('2025-05-03T15:05:00'),
    cashAmount: 3752500,
    staffName: 'Budi Santoso',
  },
  {
    id: '4',
    type: 'close',
    timestamp: new Date('2025-05-02T22:00:00'),
    cashAmount: 7681000,
    staffName: 'Budi Santoso',
    handoverTo: 'Ahmad Rizki',
    handoverToRole: 'Supervisor'
  },
  {
    id: '5',
    type: 'open',
    timestamp: new Date('2025-05-02T08:00:00'),
    cashAmount: 1500000,
    staffName: 'Aditya Nugroho',
  },
  {
    id: '6',
    type: 'close',
    timestamp: new Date('2025-05-02T13:30:00'),
    cashAmount: 2145000,
    staffName: 'Aditya Nugroho',
    handoverTo: 'Dewi Suryani',
    handoverToRole: 'Kasir Shift Siang',
    reasonForEarlyClose: 'Izin pulang untuk acara keluarga (sudah disetujui supervisor)'
  },
  {
    id: '7',
    type: 'open',
    timestamp: new Date('2025-05-02T13:40:00'),
    cashAmount: 2145000,
    staffName: 'Dewi Suryani',
  },
];
