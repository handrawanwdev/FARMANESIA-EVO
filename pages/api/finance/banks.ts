import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]';

// Indonesian Bank Data with Bank Codes
const indonesianBanks = [
  // Major National Banks
  { code: '002', name: 'Bank Rakyat Indonesia (BRI)', shortName: 'BRI', type: 'BUMN' },
  { code: '008', name: 'Bank Mandiri', shortName: 'Mandiri', type: 'BUMN' },
  { code: '009', name: 'Bank Negara Indonesia (BNI)', shortName: 'BNI', type: 'BUMN' },
  { code: '013', name: 'Bank Permata', shortName: 'Permata', type: 'Swasta' },
  { code: '014', name: 'Bank Central Asia (BCA)', shortName: 'BCA', type: 'Swasta' },
  { code: '016', name: 'Bank Maybank Indonesia', shortName: 'Maybank', type: 'Asing' },
  { code: '019', name: 'Bank Panin', shortName: 'Panin', type: 'Swasta' },
  { code: '022', name: 'Bank CIMB Niaga', shortName: 'CIMB Niaga', type: 'Asing' },
  { code: '023', name: 'Bank UOB Indonesia', shortName: 'UOB', type: 'Asing' },
  { code: '026', name: 'Bank Lippo', shortName: 'Lippo', type: 'Swasta' },
  { code: '028', name: 'Bank OCBC NISP', shortName: 'OCBC NISP', type: 'Asing' },
  { code: '031', name: 'Citibank', shortName: 'Citibank', type: 'Asing' },
  { code: '032', name: 'JP Morgan Chase Bank', shortName: 'JP Morgan', type: 'Asing' },
  { code: '033', name: 'Bank of America', shortName: 'Bank of America', type: 'Asing' },
  { code: '034', name: 'ING Bank', shortName: 'ING', type: 'Asing' },
  { code: '036', name: 'Bank Windu Kentjana International', shortName: 'Windu Kentjana', type: 'Swasta' },
  { code: '037', name: 'Bank Artha Graha Internasional', shortName: 'Artha Graha', type: 'Swasta' },
  { code: '040', name: 'The Bangkok Bank Comp. Ltd', shortName: 'Bangkok Bank', type: 'Asing' },
  { code: '041', name: 'The Hongkong & Shanghai B.C.', shortName: 'HSBC', type: 'Asing' },
  { code: '042', name: 'The Bank of Tokyo Mitsubishi UFJ', shortName: 'Bank Tokyo', type: 'Asing' },
  { code: '045', name: 'Bank Sumitomo Mitsui Indonesia', shortName: 'Sumitomo', type: 'Asing' },
  { code: '046', name: 'Bank DBS Indonesia', shortName: 'DBS', type: 'Asing' },
  { code: '047', name: 'Bank Resona Perdania', shortName: 'Resona', type: 'Asing' },
  { code: '048', name: 'Bank Mizuho Indonesia', shortName: 'Mizuho', type: 'Asing' },
  { code: '050', name: 'Standard Chartered Bank', shortName: 'Standard Chartered', type: 'Asing' },
  { code: '052', name: 'ABN Amro Bank', shortName: 'ABN Amro', type: 'Asing' },
  { code: '053', name: 'Kookmin Bank', shortName: 'Kookmin', type: 'Asing' },
  { code: '054', name: 'Bank Capital Indonesia', shortName: 'Capital', type: 'Swasta' },
  { code: '057', name: 'Bank BNP Paribas Indonesia', shortName: 'BNP Paribas', type: 'Asing' },
  { code: '058', name: 'Bank UOB Buana', shortName: 'UOB Buana', type: 'Asing' },
  { code: '059', name: 'Korea Exchange Bank Danamon', shortName: 'KEB Danamon', type: 'Asing' },
  { code: '060', name: 'Rabobank International Indonesia', shortName: 'Rabobank', type: 'Asing' },
  { code: '061', name: 'ANZ Bank', shortName: 'ANZ', type: 'Asing' },
  { code: '067', name: 'Deutsche Bank', shortName: 'Deutsche Bank', type: 'Asing' },
  { code: '068', name: 'Bank Woori Indonesia', shortName: 'Woori', type: 'Asing' },
  { code: '069', name: 'Bank of China', shortName: 'Bank of China', type: 'Asing' },
  { code: '076', name: 'Bank Bumi Arta', shortName: 'Bumi Arta', type: 'Swasta' },
  { code: '087', name: 'Bank Ekonomi Raharja', shortName: 'Ekonomi', type: 'Swasta' },
  { code: '088', name: 'Bank Antardaerah', shortName: 'Antardaerah', type: 'Swasta' },
  { code: '089', name: 'Bank Haga', shortName: 'Haga', type: 'Swasta' },
  { code: '093', name: 'Bank Ina Perdana', shortName: 'Ina Perdana', type: 'Swasta' },
  { code: '095', name: 'Bank Mitra Niaga', shortName: 'Mitra Niaga', type: 'Swasta' },
  { code: '097', name: 'Bank Mutiara', shortName: 'Mutiara', type: 'Swasta' },
  { code: '110', name: 'Bank Jabar Banten (BJB)', shortName: 'BJB', type: 'BPD' },
  { code: '111', name: 'Bank DKI Jakarta', shortName: 'Bank DKI', type: 'BPD' },
  { code: '112', name: 'BPD DIY', shortName: 'BPD DIY', type: 'BPD' },
  { code: '113', name: 'Bank Jateng', shortName: 'Bank Jateng', type: 'BPD' },
  { code: '114', name: 'Bank Jatim', shortName: 'Bank Jatim', type: 'BPD' },
  { code: '115', name: 'BPD Jambi', shortName: 'BPD Jambi', type: 'BPD' },
  { code: '116', name: 'Bank Aceh Syariah', shortName: 'Bank Aceh', type: 'BPD' },
  { code: '117', name: 'Bank Sumut', shortName: 'Bank Sumut', type: 'BPD' },
  { code: '118', name: 'Bank Nagari (Bank Sumbar)', shortName: 'Bank Nagari', type: 'BPD' },
  { code: '119', name: 'Bank Riau Kepri', shortName: 'Bank Riau', type: 'BPD' },
  { code: '120', name: 'Bank Sumsel Babel', shortName: 'Bank Sumsel', type: 'BPD' },
  { code: '121', name: 'Bank Lampung', shortName: 'Bank Lampung', type: 'BPD' },
  { code: '122', name: 'BPD Kalsel (Bank Kalsel)', shortName: 'Bank Kalsel', type: 'BPD' },
  { code: '123', name: 'BPD Kalimantan Barat', shortName: 'Bank Kalbar', type: 'BPD' },
  { code: '124', name: 'BPD Kaltim dan Kaltara', shortName: 'Bank Kaltim', type: 'BPD' },
  { code: '125', name: 'BPD Kalteng', shortName: 'Bank Kalteng', type: 'BPD' },
  { code: '126', name: 'BPD Sulselbar', shortName: 'Bank Sulselbar', type: 'BPD' },
  { code: '127', name: 'Bank Sulut Go', shortName: 'Bank Sulut', type: 'BPD' },
  { code: '128', name: 'BPD Sulteng', shortName: 'Bank Sulteng', type: 'BPD' },
  { code: '129', name: 'Bank Sultra', shortName: 'Bank Sultra', type: 'BPD' },
  { code: '130', name: 'Bank Gorontalo', shortName: 'Bank Gorontalo', type: 'BPD' },
  { code: '131', name: 'BPD Bali', shortName: 'BPD Bali', type: 'BPD' },
  { code: '132', name: 'Bank NTB Syariah', shortName: 'Bank NTB', type: 'BPD' },
  { code: '133', name: 'Bank NTT', shortName: 'Bank NTT', type: 'BPD' },
  { code: '134', name: 'Bank Maluku Malut', shortName: 'Bank Maluku', type: 'BPD' },
  { code: '135', name: 'BPD Papua', shortName: 'BPD Papua', type: 'BPD' },
  { code: '137', name: 'Bank Bengkulu', shortName: 'Bank Bengkulu', type: 'BPD' },
  { code: '145', name: 'Bank Nusantara Parahyangan', shortName: 'Bank Nusantara', type: 'Swasta' },
  { code: '146', name: 'Bank Swadesi (Bank of India)', shortName: 'Bank Swadesi', type: 'Asing' },
  { code: '147', name: 'Bank Muamalat', shortName: 'Bank Muamalat', type: 'Syariah' },
  { code: '151', name: 'Bank Mestika Dharma', shortName: 'Mestika', type: 'Swasta' },
  { code: '152', name: 'Bank Shinhan Indonesia', shortName: 'Shinhan', type: 'Asing' },
  { code: '153', name: 'Bank Sinarmas', shortName: 'Sinarmas', type: 'Swasta' },
  { code: '157', name: 'Bank Maspion Indonesia', shortName: 'Maspion', type: 'Swasta' },
  { code: '159', name: 'Bank Hagakita', shortName: 'Hagakita', type: 'Swasta' },
  { code: '161', name: 'Bank Ganesha', shortName: 'Ganesha', type: 'Swasta' },
  { code: '162', name: 'Bank Windu Kentjana', shortName: 'Windu Kentjana', type: 'Swasta' },
  { code: '164', name: 'Bank Harmoni International', shortName: 'Harmoni', type: 'Swasta' },
  { code: '166', name: 'Bank Harmoni International', shortName: 'Harmoni', type: 'Swasta' },
  { code: '167', name: 'Bank QNB Indonesia', shortName: 'QNB Indonesia', type: 'Asing' },
  { code: '200', name: 'Bank Tabungan Negara (BTN)', shortName: 'BTN', type: 'BUMN' },
  { code: '212', name: 'Bank Woori Saudara', shortName: 'Woori Saudara', type: 'Asing' },
  { code: '213', name: 'Bank BTPN', shortName: 'BTPN', type: 'Swasta' },
  { code: '441', name: 'Bank Bukopin', shortName: 'Bukopin', type: 'Swasta' },
  { code: '451', name: 'Bank Syariah Indonesia (BSI)', shortName: 'BSI', type: 'Syariah' },
  { code: '484', name: 'Bank KEB Hana Indonesia', shortName: 'KEB Hana', type: 'Asing' },
  { code: '485', name: 'Bank MNC Internasional', shortName: 'MNC', type: 'Swasta' },
  { code: '490', name: 'Bank Yudha Bhakti', shortName: 'Yudha Bhakti', type: 'Swasta' },
  { code: '491', name: 'Bank Mitraniaga', shortName: 'Mitraniaga', type: 'Swasta' },
  { code: '494', name: 'Bank BRI Agroniaga', shortName: 'BRI Agroniaga', type: 'Swasta' },
  { code: '498', name: 'Bank SBI Indonesia', shortName: 'SBI Indonesia', type: 'Swasta' },
  { code: '501', name: 'Bank Digital BCA (Blu)', shortName: 'Blu BCA', type: 'Digital' },
  { code: '503', name: 'Bank Nationalnobu', shortName: 'Nobu', type: 'Swasta' },
  { code: '506', name: 'Bank Mega', shortName: 'Mega', type: 'Swasta' },
  { code: '513', name: 'Bank INA Perdana', shortName: 'INA Perdana', type: 'Swasta' },
  { code: '517', name: 'Bank Panin Dubai Syariah', shortName: 'Panin Dubai', type: 'Syariah' },
  { code: '520', name: 'Bank Prima Master', shortName: 'Prima Master', type: 'Swasta' },
  { code: '521', name: 'Bank Syariah Bukopin', shortName: 'Bukopin Syariah', type: 'Syariah' },
  { code: '523', name: 'Bank Sahabat Sampoerna', shortName: 'Sahabat Sampoerna', type: 'Swasta' },
  { code: '526', name: 'Bank Dinar Indonesia', shortName: 'Dinar', type: 'Swasta' },
  { code: '531', name: 'Bank Anglomas Internasional', shortName: 'Anglomas', type: 'Swasta' },
  { code: '535', name: 'Bank Kesejahteraan Ekonomi', shortName: 'BKE', type: 'Swasta' },
  { code: '536', name: 'Bank BCA Syariah', shortName: 'BCA Syariah', type: 'Syariah' },
  { code: '542', name: 'Bank Multiarta Sentosa', shortName: 'Multiarta', type: 'Swasta' },
  { code: '547', name: 'Bank Sahabat Purba Danarta', shortName: 'Sahabat Purba', type: 'Swasta' },
  { code: '548', name: 'Bank Multiarta Sentosa', shortName: 'Multiarta Sentosa', type: 'Swasta' },
  { code: '553', name: 'Bank Mayora Indonesia', shortName: 'Mayora', type: 'Swasta' },
  { code: '555', name: 'Bank Index Selindo', shortName: 'Index Selindo', type: 'Swasta' },
  { code: '558', name: 'Bank Eksekutif', shortName: 'Eksekutif', type: 'Swasta' },
  { code: '559', name: 'Centratama Nasional Bank', shortName: 'Centratama', type: 'Swasta' },
  { code: '562', name: 'Bank Fama Internasional', shortName: 'Fama', type: 'Swasta' },
  { code: '564', name: 'Bank Mandiri Taspen', shortName: 'Mantap', type: 'Swasta' },
  { code: '566', name: 'Bank Victoria International', shortName: 'Victoria', type: 'Swasta' },
  { code: '567', name: 'Bank Harda Internasional', shortName: 'Harda', type: 'Swasta' },
  { code: '688', name: 'BPR KS (Karyajatnika Sedaya)', shortName: 'BPR KS', type: 'BPR' },
  { code: '699', name: 'BPR EKA', shortName: 'BPR EKA', type: 'BPR' },
  
  // Digital Banks
  { code: '911', name: 'Jenius (BTPN)', shortName: 'Jenius', type: 'Digital' },
  { code: '912', name: 'Bank Jago (Artos)', shortName: 'Jago', type: 'Digital' },
  { code: '913', name: 'Bank Allo (Allo Bank)', shortName: 'Allo', type: 'Digital' },
  { code: '914', name: 'Sea Bank (SeaBank)', shortName: 'SeaBank', type: 'Digital' },
  { code: '915', name: 'Bank Neo Commerce (BNC)', shortName: 'Neo Commerce', type: 'Digital' },
  { code: '916', name: 'Bank Raya Indonesia', shortName: 'Bank Raya', type: 'Digital' },
  { code: '917', name: 'Bank Amar Indonesia', shortName: 'Amar', type: 'Digital' },
  { code: '918', name: 'Bank Bisnis Internasional', shortName: 'Bisnis Internasional', type: 'Digital' },
  { code: '919', name: 'Bank Oke Indonesia', shortName: 'Oke', type: 'Digital' },
  { code: '920', name: 'Bank Aladin Syariah', shortName: 'Aladin', type: 'Digital' },
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized access'
      });
    }

    if (req.method === 'GET') {
      const { search, type, limit } = req.query;
      
      let filteredBanks = indonesianBanks;
      
      // Filter by search term
      if (search && typeof search === 'string') {
        const searchLower = search.toLowerCase();
        filteredBanks = filteredBanks.filter(bank => 
          bank.name.toLowerCase().includes(searchLower) ||
          bank.shortName.toLowerCase().includes(searchLower) ||
          bank.code.includes(searchLower)
        );
      }
      
      // Filter by bank type
      if (type && typeof type === 'string' && type !== 'all') {
        filteredBanks = filteredBanks.filter(bank => bank.type === type);
      }
      
      // Limit results
      if (limit && typeof limit === 'string') {
        const limitNum = parseInt(limit);
        if (!isNaN(limitNum)) {
          filteredBanks = filteredBanks.slice(0, limitNum);
        }
      }
      
      return res.status(200).json({
        success: true,
        data: {
          banks: filteredBanks,
          total: filteredBanks.length,
          types: ['BUMN', 'Swasta', 'Asing', 'BPD', 'Syariah', 'Digital', 'BPR']
        },
        metadata: {
          timestamp: new Date().toISOString(),
          source: 'Bank Indonesia',
          version: '2025.1'
        }
      });
    }
    
    if (req.method === 'POST') {
      const { bankCode } = req.body;
      
      if (!bankCode) {
        return res.status(400).json({
          success: false,
          error: 'Bank code is required'
        });
      }
      
      const bank = indonesianBanks.find(b => b.code === bankCode);
      
      if (!bank) {
        return res.status(404).json({
          success: false,
          error: 'Bank not found'
        });
      }
      
      return res.status(200).json({
        success: true,
        data: bank
      });
    }
    
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
    
  } catch (error) {
    console.error('Error in banks API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}
