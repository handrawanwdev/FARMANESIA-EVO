// Define clickable regions for the anatomy viewer with precise coordinates
// Coordinates are normalized (0-1) for different screen sizes

// Body Part type definition 
export interface BodyPart {
  id: string;
  name: string;
  nameId: string; // Indonesian name
  description: string; 
  descriptionId: string; // Indonesian description
  regions: {
    front?: ClickableRegion[];
    back?: ClickableRegion[];
  };
  relatedSymptoms?: string[];
  relatedDiagnoses?: string[];
}

// Region definition for clickable areas
export interface ClickableRegion {
  shape: 'circle' | 'rectangle' | 'polygon';
  coordinates: number[]; // For circle: [centerX, centerY, radius], for rectangle: [x, y, width, height], for polygon: [x1, y1, x2, y2, ...]
}

// Define the main body regions
export const BODY_PARTS: BodyPart[] = [
  // Head and Face - More detailed regions
  {
    id: 'head',
    name: 'Head',
    nameId: 'Kepala',
    description: 'The head contains the brain, sensory organs, and is protected by the skull.',
    descriptionId: 'Kepala mengandung otak, organ sensorik, dan dilindungi oleh tengkorak.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.5, 0.08, 0.08] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.5, 0.08, 0.08] }
      ]
    },
    relatedSymptoms: ['headache', 'dizziness', 'migraine'],
    relatedDiagnoses: ['concussion', 'sinusitis', 'migraine']
  },
  {
    id: 'forehead',
    name: 'Forehead',
    nameId: 'Dahi',
    description: 'The forehead is part of the face above the eyes and below the hairline.',
    descriptionId: 'Dahi adalah bagian wajah di atas mata dan di bawah garis rambut.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.4, 0.05, 0.2, 0.04] }
      ]
    },
    relatedSymptoms: ['headache', 'fever', 'sinus pain'],
    relatedDiagnoses: ['sinusitis', 'tension headache', 'migraine']
  },
  {
    id: 'eyes',
    name: 'Eyes',
    nameId: 'Mata',
    description: 'The eyes are the organs of vision, allowing perception of light and visual information.',
    descriptionId: 'Mata adalah organ penglihatan, memungkinkan persepsi cahaya dan informasi visual.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.45, 0.095, 0.025] }, // Left eye
        { shape: 'circle', coordinates: [0.55, 0.095, 0.025] }  // Right eye
      ]
    },
    relatedSymptoms: ['eye pain', 'blurry vision', 'dry eyes', 'redness'],
    relatedDiagnoses: ['conjunctivitis', 'cataracts', 'glaucoma', 'eye strain']
  },
  {
    id: 'nose',
    name: 'Nose',
    nameId: 'Hidung',
    description: 'The nose is the organ of smell and part of the respiratory system.',
    descriptionId: 'Hidung adalah organ penciuman dan bagian dari sistem pernapasan.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.5, 0.12, 0.025] }
      ]
    },
    relatedSymptoms: ['nasal congestion', 'runny nose', 'loss of smell', 'nosebleed'],
    relatedDiagnoses: ['rhinitis', 'sinusitis', 'nasal polyps', 'common cold']
  },
  {
    id: 'mouth',
    name: 'Mouth',
    nameId: 'Mulut',
    description: 'The mouth is the opening through which food is consumed and where speech is produced.',
    descriptionId: 'Mulut adalah bukaan tempat makanan dikonsumsi dan tempat produksi ucapan.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.45, 0.14, 0.1, 0.025] }
      ]
    },
    relatedSymptoms: ['sore throat', 'difficulty swallowing', 'dry mouth', 'bad breath'],
    relatedDiagnoses: ['stomatitis', 'oral thrush', 'tonsillitis', 'gum disease']
  },
  {
    id: 'ears',
    name: 'Ears',
    nameId: 'Telinga',
    description: 'The ears are organs for hearing and maintaining balance.',
    descriptionId: 'Telinga adalah organ untuk pendengaran dan menjaga keseimbangan.',
    regions: {
      front: [],
      back: []
    },
    relatedSymptoms: ['ear pain', 'hearing loss', 'ringing in ears', 'vertigo'],
    relatedDiagnoses: ['ear infection', 'tinnitus', 'Meniere\'s disease', 'acoustic neuroma']
  },
  {
    id: 'neck',
    name: 'Neck',
    nameId: 'Leher',
    description: 'The neck connects the head to the body and contains vital structures like the windpipe and blood vessels.',
    descriptionId: 'Leher menghubungkan kepala ke tubuh dan berisi struktur vital seperti tenggorokan dan pembuluh darah.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.45, 0.165, 0.1, 0.05] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.45, 0.15, 0.1, 0.05] }
      ]
    },
    relatedSymptoms: ['neck pain', 'stiffness', 'difficulty swallowing', 'swollen lymph nodes'],
    relatedDiagnoses: ['cervical strain', 'meningitis', 'thyroid disorders', 'lymphadenitis']
  },
  // Chest - More detailed regions
  {
    id: 'chest',
    name: 'Chest',
    nameId: 'Dada',
    description: 'The chest contains the heart, lungs, and major blood vessels.',
    descriptionId: 'Dada berisi jantung, paru-paru, dan pembuluh darah utama.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.35, 0.18, 0.3, 0.15] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.35, 0.18, 0.3, 0.15] }
      ]
    },
    relatedSymptoms: ['chest pain', 'difficulty breathing', 'palpitations'],
    relatedDiagnoses: ['pneumonia', 'angina', 'bronchitis']
  },
  {
    id: 'right_lung',
    name: 'Right Lung',
    nameId: 'Paru-paru Kanan',
    description: 'The right lung is one of the two organs of respiration in the chest.',
    descriptionId: 'Paru-paru kanan adalah salah satu dari dua organ pernapasan di dada.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.4, 0.2, 0.1, 0.12] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.4, 0.2, 0.1, 0.12] }
      ]
    },
    relatedSymptoms: ['cough', 'shortness of breath', 'wheezing', 'chest pain'],
    relatedDiagnoses: ['pneumonia', 'bronchitis', 'asthma', 'pleurisy']
  },
  {
    id: 'left_lung',
    name: 'Left Lung',
    nameId: 'Paru-paru Kiri',
    description: 'The left lung is one of the two organs of respiration in the chest.',
    descriptionId: 'Paru-paru kiri adalah salah satu dari dua organ pernapasan di dada.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.5, 0.2, 0.1, 0.12] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.5, 0.2, 0.1, 0.12] }
      ]
    },
    relatedSymptoms: ['cough', 'shortness of breath', 'wheezing', 'chest pain'],
    relatedDiagnoses: ['pneumonia', 'bronchitis', 'asthma', 'pleurisy']
  },
  {
    id: 'heart',
    name: 'Heart',
    nameId: 'Jantung',
    description: 'The heart is a muscular organ responsible for pumping blood throughout the body.',
    descriptionId: 'Jantung adalah organ berotot yang bertanggung jawab untuk memompa darah ke seluruh tubuh.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.45, 0.22, 0.04] }
      ],
      back: []
    },
    relatedSymptoms: ['chest pain', 'palpitations', 'shortness of breath', 'dizziness'],
    relatedDiagnoses: ['hypertension', 'coronary artery disease', 'heart attack', 'heart failure']
  },
  {
    id: 'sternum',
    name: 'Sternum',
    nameId: 'Tulang Dada',
    description: 'The sternum is a long, flat bone in the middle of the chest that protects the heart and lungs.',
    descriptionId: 'Tulang dada adalah tulang panjang dan rata di tengah dada yang melindungi jantung dan paru-paru.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.48, 0.2, 0.04, 0.14] }
      ],
      back: []
    },
    relatedSymptoms: ['chest pain', 'tenderness', 'bruising'],
    relatedDiagnoses: ['costochondritis', 'sternum fracture', 'pectus excavatum']
  },
  // Abdomen - Enhanced with specific regions
  {
    id: 'abdomen',
    name: 'Abdomen',
    nameId: 'Perut',
    description: 'The abdomen contains digestive organs including the stomach, liver, intestines, and kidneys.',
    descriptionId: 'Perut berisi organ pencernaan termasuk lambung, hati, usus, dan ginjal.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.35, 0.33, 0.3, 0.17] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.35, 0.33, 0.3, 0.12] }
      ]
    },
    relatedSymptoms: ['abdominal pain', 'nausea', 'bloating'],
    relatedDiagnoses: ['gastritis', 'appendicitis', 'irritable bowel syndrome']
  },
  {
    id: 'upper_abdomen',
    name: 'Upper Abdomen',
    nameId: 'Perut Bagian Atas',
    description: 'The upper abdomen contains the stomach, liver, gallbladder, and pancreas.',
    descriptionId: 'Perut bagian atas berisi lambung, hati, kantong empedu, dan pankreas.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.35, 0.33, 0.3, 0.08] }
      ]
    },
    relatedSymptoms: ['indigestion', 'heartburn', 'upper abdominal pain', 'nausea'],
    relatedDiagnoses: ['gastritis', 'peptic ulcer', 'cholecystitis', 'pancreatitis']
  },
  {
    id: 'lower_abdomen',
    name: 'Lower Abdomen',
    nameId: 'Perut Bagian Bawah',
    description: 'The lower abdomen contains the intestines, bladder, and reproductive organs.',
    descriptionId: 'Perut bagian bawah berisi usus, kandung kemih, dan organ reproduksi.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.35, 0.41, 0.3, 0.09] }
      ]
    },
    relatedSymptoms: ['lower abdominal pain', 'bloating', 'constipation', 'diarrhea'],
    relatedDiagnoses: ['appendicitis', 'irritable bowel syndrome', 'urinary tract infection', 'inflammatory bowel disease']
  },
  {
    id: 'liver',
    name: 'Liver',
    nameId: 'Hati',
    description: 'The liver is a vital organ responsible for detoxification, protein synthesis, and digestion.',
    descriptionId: 'Hati adalah organ vital yang bertanggung jawab untuk detoksifikasi, sintesis protein, dan pencernaan.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.4, 0.325, 0.035] }
      ]
    },
    relatedSymptoms: ['right upper abdominal pain', 'jaundice', 'fatigue', 'nausea'],
    relatedDiagnoses: ['hepatitis', 'cirrhosis', 'fatty liver disease', 'liver cancer']
  },
  {
    id: 'gallbladder',
    name: 'Gallbladder',
    nameId: 'Kantong Empedu',
    description: 'The gallbladder stores bile produced by the liver for fat digestion.',
    descriptionId: 'Kantong empedu menyimpan empedu yang diproduksi oleh hati untuk pencernaan lemak.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.42, 0.34, 0.02] }
      ]
    },
    relatedSymptoms: ['right upper abdominal pain', 'nausea after fatty meals', 'indigestion'],
    relatedDiagnoses: ['gallstones', 'cholecystitis', 'biliary colic']
  },
  {
    id: 'stomach',
    name: 'Stomach',
    nameId: 'Lambung',
    description: 'The stomach is a muscular organ that breaks down food and begins the digestive process.',
    descriptionId: 'Lambung adalah organ berotot yang memecah makanan dan memulai proses pencernaan.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.47, 0.35, 0.035] }
      ]
    },
    relatedSymptoms: ['stomach pain', 'acid reflux', 'nausea', 'indigestion'],
    relatedDiagnoses: ['gastritis', 'peptic ulcer', 'acid reflux disease', 'stomach cancer']
  },
  {
    id: 'small_intestine',
    name: 'Small Intestine',
    nameId: 'Usus Kecil',
    description: 'The small intestine is where most digestive processes occur and nutrients are absorbed.',
    descriptionId: 'Usus kecil adalah tempat sebagian besar proses pencernaan terjadi dan nutrisi diserap.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.42, 0.38, 0.16, 0.04] }
      ]
    },
    relatedSymptoms: ['abdominal cramping', 'diarrhea', 'bloating', 'gas'],
    relatedDiagnoses: ['Crohn\'s disease', 'celiac disease', 'intestinal obstruction', 'enteritis']
  },
  {
    id: 'large_intestine',
    name: 'Large Intestine',
    nameId: 'Usus Besar',
    description: 'The large intestine absorbs water and compacts the remaining waste for elimination.',
    descriptionId: 'Usus besar menyerap air dan memadatkan sisa limbah untuk dikeluarkan.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.35, 0.43, 0.3, 0.04] }
      ]
    },
    relatedSymptoms: ['abdominal pain', 'constipation', 'diarrhea', 'bloating'],
    relatedDiagnoses: ['irritable bowel syndrome', 'ulcerative colitis', 'diverticulitis', 'colorectal cancer']
  },
  {
    id: 'appendix',
    name: 'Appendix',
    nameId: 'Usus Buntu',
    description: 'The appendix is a small pouch attached to the large intestine with unclear function.',
    descriptionId: 'Usus buntu adalah kantong kecil yang melekat pada usus besar dengan fungsi yang belum jelas.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.38, 0.44, 0.015] }
      ]
    },
    relatedSymptoms: ['right lower abdominal pain', 'nausea', 'fever', 'loss of appetite'],
    relatedDiagnoses: ['appendicitis']
  },
  {
    id: 'pancreas',
    name: 'Pancreas',
    nameId: 'Pankreas',
    description: 'The pancreas produces enzymes for digestion and hormones for blood sugar regulation.',
    descriptionId: 'Pankreas menghasilkan enzim untuk pencernaan dan hormon untuk regulasi gula darah.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.5, 0.33, 0.025] }
      ]
    },
    relatedSymptoms: ['upper abdominal pain', 'nausea', 'unintended weight loss', 'oily stool'],
    relatedDiagnoses: ['pancreatitis', 'pancreatic cancer', 'diabetes']
  },
  // Upper Limbs (Arms) - Enhanced with detailed regions
  {
    id: 'arms',
    name: 'Arms',
    nameId: 'Lengan',
    description: 'The arms include the shoulders, biceps, elbows, forearms, wrists and hands.',
    descriptionId: 'Lengan meliputi bahu, bisep, siku, lengan bawah, pergelangan tangan dan tangan.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.2, 0.25, 0.1, 0.2] }, // Left arm
        { shape: 'rectangle', coordinates: [0.7, 0.25, 0.1, 0.2] }  // Right arm
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.2, 0.25, 0.1, 0.2] }, // Left arm
        { shape: 'rectangle', coordinates: [0.7, 0.25, 0.1, 0.2] }  // Right arm
      ]
    },
    relatedSymptoms: ['arm pain', 'weakness', 'numbness'],
    relatedDiagnoses: ['tendinitis', 'carpal tunnel', 'fracture']
  },
  {
    id: 'left_shoulder',
    name: 'Left Shoulder',
    nameId: 'Bahu Kiri',
    description: 'The shoulder is a ball-and-socket joint connecting the arm to the body.',
    descriptionId: 'Bahu adalah sendi bola-dan-mangkuk yang menghubungkan lengan ke tubuh.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.27, 0.19, 0.04] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.27, 0.19, 0.04] }
      ]
    },
    relatedSymptoms: ['shoulder pain', 'limited range of motion', 'clicking or popping'],
    relatedDiagnoses: ['rotator cuff tear', 'frozen shoulder', 'bursitis', 'arthritis']
  },
  {
    id: 'right_shoulder',
    name: 'Right Shoulder',
    nameId: 'Bahu Kanan',
    description: 'The shoulder is a ball-and-socket joint connecting the arm to the body.',
    descriptionId: 'Bahu adalah sendi bola-dan-mangkuk yang menghubungkan lengan ke tubuh.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.73, 0.19, 0.04] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.73, 0.19, 0.04] }
      ]
    },
    relatedSymptoms: ['shoulder pain', 'limited range of motion', 'clicking or popping'],
    relatedDiagnoses: ['rotator cuff tear', 'frozen shoulder', 'bursitis', 'arthritis']
  },
  {
    id: 'left_elbow',
    name: 'Left Elbow',
    nameId: 'Siku Kiri',
    description: 'The elbow is a hinge joint connecting the upper and lower arm.',
    descriptionId: 'Siku adalah sendi engsel yang menghubungkan lengan atas dan lengan bawah.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.2, 0.32, 0.03] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.2, 0.32, 0.03] }
      ]
    },
    relatedSymptoms: ['elbow pain', 'stiffness', 'swelling', 'limited motion'],
    relatedDiagnoses: ['tennis elbow', 'golfer\'s elbow', 'bursitis', 'arthritis']
  },
  {
    id: 'right_elbow',
    name: 'Right Elbow',
    nameId: 'Siku Kanan',
    description: 'The elbow is a hinge joint connecting the upper and lower arm.',
    descriptionId: 'Siku adalah sendi engsel yang menghubungkan lengan atas dan lengan bawah.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.8, 0.32, 0.03] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.8, 0.32, 0.03] }
      ]
    },
    relatedSymptoms: ['elbow pain', 'stiffness', 'swelling', 'limited motion'],
    relatedDiagnoses: ['tennis elbow', 'golfer\'s elbow', 'bursitis', 'arthritis']
  },
  {
    id: 'left_wrist',
    name: 'Left Wrist',
    nameId: 'Pergelangan Tangan Kiri',
    description: 'The wrist is a complex joint connecting the forearm to the hand.',
    descriptionId: 'Pergelangan tangan adalah sendi kompleks yang menghubungkan lengan bawah ke tangan.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.2, 0.39, 0.025] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.2, 0.39, 0.025] }
      ]
    },
    relatedSymptoms: ['wrist pain', 'numbness', 'tingling', 'weakness'],
    relatedDiagnoses: ['carpal tunnel syndrome', 'tendinitis', 'arthritis', 'sprain']
  },
  {
    id: 'right_wrist',
    name: 'Right Wrist',
    nameId: 'Pergelangan Tangan Kanan',
    description: 'The wrist is a complex joint connecting the forearm to the hand.',
    descriptionId: 'Pergelangan tangan adalah sendi kompleks yang menghubungkan lengan bawah ke tangan.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.8, 0.39, 0.025] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.8, 0.39, 0.025] }
      ]
    },
    relatedSymptoms: ['wrist pain', 'numbness', 'tingling', 'weakness'],
    relatedDiagnoses: ['carpal tunnel syndrome', 'tendinitis', 'arthritis', 'sprain']
  },
  {
    id: 'left_hand',
    name: 'Left Hand',
    nameId: 'Tangan Kiri',
    description: 'The hand is a complex structure with bones, joints, muscles, tendons and nerves.',
    descriptionId: 'Tangan adalah struktur kompleks dengan tulang, sendi, otot, tendon, dan saraf.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.2, 0.43, 0.035] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.2, 0.43, 0.035] }
      ]
    },
    relatedSymptoms: ['hand pain', 'numbness', 'weakness', 'stiffness'],
    relatedDiagnoses: ['arthritis', 'carpal tunnel syndrome', 'trigger finger', 'fracture']
  },
  {
    id: 'right_hand',
    name: 'Right Hand',
    nameId: 'Tangan Kanan',
    description: 'The hand is a complex structure with bones, joints, muscles, tendons and nerves.',
    descriptionId: 'Tangan adalah struktur kompleks dengan tulang, sendi, otot, tendon, dan saraf.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.8, 0.43, 0.035] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.8, 0.43, 0.035] }
      ]
    },
    relatedSymptoms: ['hand pain', 'numbness', 'weakness', 'stiffness'],
    relatedDiagnoses: ['arthritis', 'carpal tunnel syndrome', 'trigger finger', 'fracture']
  },
  // Lower Limbs (Legs) - Enhanced with detailed regions
  {
    id: 'legs',
    name: 'Legs',
    nameId: 'Kaki',
    description: 'The legs include the thighs, knees, calves, ankles and feet.',
    descriptionId: 'Kaki meliputi paha, lutut, betis, pergelangan kaki dan telapak kaki.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.4, 0.6, 0.1, 0.3] }, // Left leg
        { shape: 'rectangle', coordinates: [0.5, 0.6, 0.1, 0.3] }  // Right leg
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.4, 0.6, 0.1, 0.3] }, // Left leg
        { shape: 'rectangle', coordinates: [0.5, 0.6, 0.1, 0.3] }  // Right leg
      ]
    },
    relatedSymptoms: ['leg pain', 'swelling', 'difficulty walking'],
    relatedDiagnoses: ['sprain', 'fracture', 'sciatica']
  },
  {
    id: 'pelvis',
    name: 'Pelvis',
    nameId: 'Panggul',
    description: 'The pelvis is a basin-shaped structure that supports the spinal column and protects the abdominal organs.',
    descriptionId: 'Panggul adalah struktur berbentuk cekungan yang mendukung tulang belakang dan melindungi organ perut.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.4, 0.5, 0.2, 0.08] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.4, 0.5, 0.2, 0.08] }
      ]
    },
    relatedSymptoms: ['pelvic pain', 'hip pain', 'lower back pain'],
    relatedDiagnoses: ['sacroiliac joint dysfunction', 'pelvic fracture', 'hip arthritis']
  },
  {
    id: 'left_hip',
    name: 'Left Hip',
    nameId: 'Pinggul Kiri',
    description: 'The hip is a ball-and-socket joint that connects the leg to the pelvis.',
    descriptionId: 'Pinggul adalah sendi bola-dan-mangkuk yang menghubungkan kaki ke panggul.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.41, 0.5, 0.04] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.41, 0.5, 0.04] }
      ]
    },
    relatedSymptoms: ['hip pain', 'difficulty walking', 'stiffness'],
    relatedDiagnoses: ['hip arthritis', 'bursitis', 'hip fracture', 'labral tear']
  },
  {
    id: 'right_hip',
    name: 'Right Hip',
    nameId: 'Pinggul Kanan',
    description: 'The hip is a ball-and-socket joint that connects the leg to the pelvis.',
    descriptionId: 'Pinggul adalah sendi bola-dan-mangkuk yang menghubungkan kaki ke panggul.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.59, 0.5, 0.04] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.59, 0.5, 0.04] }
      ]
    },
    relatedSymptoms: ['hip pain', 'difficulty walking', 'stiffness'],
    relatedDiagnoses: ['hip arthritis', 'bursitis', 'hip fracture', 'labral tear']
  },
  {
    id: 'left_thigh',
    name: 'Left Thigh',
    nameId: 'Paha Kiri',
    description: 'The thigh contains the femur (thigh bone) and powerful muscles for movement.',
    descriptionId: 'Paha berisi tulang paha (femur) dan otot-otot kuat untuk pergerakan.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.4, 0.53, 0.09, 0.15] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.4, 0.53, 0.09, 0.15] }
      ]
    },
    relatedSymptoms: ['thigh pain', 'muscle weakness', 'swelling'],
    relatedDiagnoses: ['muscle strain', 'quadriceps tear', 'hamstring strain']
  },
  {
    id: 'right_thigh',
    name: 'Right Thigh',
    nameId: 'Paha Kanan',
    description: 'The thigh contains the femur (thigh bone) and powerful muscles for movement.',
    descriptionId: 'Paha berisi tulang paha (femur) dan otot-otot kuat untuk pergerakan.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.51, 0.53, 0.09, 0.15] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.51, 0.53, 0.09, 0.15] }
      ]
    },
    relatedSymptoms: ['thigh pain', 'muscle weakness', 'swelling'],
    relatedDiagnoses: ['muscle strain', 'quadriceps tear', 'hamstring strain']
  },
  {
    id: 'left_knee',
    name: 'Left Knee',
    nameId: 'Lutut Kiri',
    description: 'The knee is a complex hinge joint connecting the thigh and lower leg.',
    descriptionId: 'Lutut adalah sendi engsel kompleks yang menghubungkan paha dan kaki bawah.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.43, 0.68, 0.035] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.43, 0.68, 0.035] }
      ]
    },
    relatedSymptoms: ['knee pain', 'swelling', 'stiffness', 'locking'],
    relatedDiagnoses: ['osteoarthritis', 'meniscus tear', 'ACL tear', 'patellar tendinitis']
  },
  {
    id: 'right_knee',
    name: 'Right Knee',
    nameId: 'Lutut Kanan',
    description: 'The knee is a complex hinge joint connecting the thigh and lower leg.',
    descriptionId: 'Lutut adalah sendi engsel kompleks yang menghubungkan paha dan kaki bawah.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.57, 0.68, 0.035] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.57, 0.68, 0.035] }
      ]
    },
    relatedSymptoms: ['knee pain', 'swelling', 'stiffness', 'locking'],
    relatedDiagnoses: ['osteoarthritis', 'meniscus tear', 'ACL tear', 'patellar tendinitis']
  },
  {
    id: 'left_calf',
    name: 'Left Calf',
    nameId: 'Betis Kiri',
    description: 'The calf contains the gastrocnemius and soleus muscles, essential for walking and running.',
    descriptionId: 'Betis berisi otot gastrocnemius dan soleus, penting untuk berjalan dan berlari.',
    regions: {
      front: [],
      back: [
        { shape: 'rectangle', coordinates: [0.43, 0.75, 0.06, 0.1] }
      ]
    },
    relatedSymptoms: ['calf pain', 'cramping', 'swelling', 'tightness'],
    relatedDiagnoses: ['muscle strain', 'deep vein thrombosis', 'Achilles tendinitis']
  },
  {
    id: 'right_calf',
    name: 'Right Calf',
    nameId: 'Betis Kanan',
    description: 'The calf contains the gastrocnemius and soleus muscles, essential for walking and running.',
    descriptionId: 'Betis berisi otot gastrocnemius dan soleus, penting untuk berjalan dan berlari.',
    regions: {
      front: [],
      back: [
        { shape: 'rectangle', coordinates: [0.57, 0.75, 0.06, 0.1] }
      ]
    },
    relatedSymptoms: ['calf pain', 'cramping', 'swelling', 'tightness'],
    relatedDiagnoses: ['muscle strain', 'deep vein thrombosis', 'Achilles tendinitis']
  },
  {
    id: 'left_ankle',
    name: 'Left Ankle',
    nameId: 'Pergelangan Kaki Kiri',
    description: 'The ankle is a hinge joint connecting the leg to the foot.',
    descriptionId: 'Pergelangan kaki adalah sendi engsel yang menghubungkan kaki ke telapak kaki.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.43, 0.85, 0.025] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.43, 0.85, 0.025] }
      ]
    },
    relatedSymptoms: ['ankle pain', 'swelling', 'instability', 'stiffness'],
    relatedDiagnoses: ['ankle sprain', 'Achilles tendinitis', 'ankle fracture']
  },
  {
    id: 'right_ankle',
    name: 'Right Ankle',
    nameId: 'Pergelangan Kaki Kanan',
    description: 'The ankle is a hinge joint connecting the leg to the foot.',
    descriptionId: 'Pergelangan kaki adalah sendi engsel yang menghubungkan kaki ke telapak kaki.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.57, 0.85, 0.025] }
      ],
      back: [
        { shape: 'circle', coordinates: [0.57, 0.85, 0.025] }
      ]
    },
    relatedSymptoms: ['ankle pain', 'swelling', 'instability', 'stiffness'],
    relatedDiagnoses: ['ankle sprain', 'Achilles tendinitis', 'ankle fracture']
  },
  {
    id: 'left_foot',
    name: 'Left Foot',
    nameId: 'Kaki Kiri',
    description: 'The foot contains 26 bones and supports the weight of the body.',
    descriptionId: 'Kaki berisi 26 tulang dan mendukung berat tubuh.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.42, 0.9, 0.06, 0.07] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.42, 0.9, 0.06, 0.07] }
      ]
    },
    relatedSymptoms: ['foot pain', 'numbness', 'swelling'],
    relatedDiagnoses: ['plantar fasciitis', 'bunions', 'flat feet', 'fracture']
  },
  {
    id: 'right_foot',
    name: 'Right Foot',
    nameId: 'Kaki Kanan',
    description: 'The foot contains 26 bones and supports the weight of the body.',
    descriptionId: 'Kaki berisi 26 tulang dan mendukung berat tubuh.',
    regions: {
      front: [
        { shape: 'rectangle', coordinates: [0.52, 0.9, 0.06, 0.07] }
      ],
      back: [
        { shape: 'rectangle', coordinates: [0.52, 0.9, 0.06, 0.07] }
      ]
    },
    relatedSymptoms: ['foot pain', 'numbness', 'swelling'],
    relatedDiagnoses: ['plantar fasciitis', 'bunions', 'flat feet', 'fracture']
  },
  // Spine Regions
  {
    id: 'cervical_spine',
    name: 'Cervical Spine',
    nameId: 'Tulang Leher',
    description: 'The cervical spine consists of 7 vertebrae in the neck region.',
    descriptionId: 'Tulang leher terdiri dari 7 vertebra di daerah leher.',
    regions: {
      back: [
        { shape: 'rectangle', coordinates: [0.48, 0.15, 0.04, 0.08] }
      ]
    },
    relatedSymptoms: ['neck pain', 'stiffness', 'headaches', 'arm pain'],
    relatedDiagnoses: ['cervical spondylosis', 'herniated disc', 'muscle strain']
  },
  {
    id: 'thoracic_spine',
    name: 'Thoracic Spine',
    nameId: 'Tulang Punggung Tengah',
    description: 'The thoracic spine consists of 12 vertebrae in the mid-back.',
    descriptionId: 'Tulang punggung tengah terdiri dari 12 vertebra di punggung tengah.',
    regions: {
      back: [
        { shape: 'rectangle', coordinates: [0.48, 0.25, 0.04, 0.15] }
      ]
    },
    relatedSymptoms: ['mid-back pain', 'stiffness', 'pain with breathing'],
    relatedDiagnoses: ['kyphosis', 'scoliosis', 'compression fracture']
  },
  {
    id: 'lumbar_spine',
    name: 'Lumbar Spine',
    nameId: 'Tulang Punggung Bawah',
    description: 'The lumbar spine consists of 5 vertebrae in the lower back.',
    descriptionId: 'Tulang punggung bawah terdiri dari 5 vertebra di punggung bawah.',
    regions: {
      back: [
        { shape: 'rectangle', coordinates: [0.48, 0.42, 0.04, 0.12] }
      ]
    },
    relatedSymptoms: ['lower back pain', 'sciatica', 'stiffness'],
    relatedDiagnoses: ['herniated disc', 'spinal stenosis', 'spondylolisthesis']
  },
  {
    id: 'sacrum',
    name: 'Sacrum',
    nameId: 'Tulang Kelangkang',
    description: 'The sacrum is a triangular bone at the base of the spine.',
    descriptionId: 'Tulang kelangkang adalah tulang segitiga di dasar tulang belakang.',
    regions: {
      back: [
        { shape: 'rectangle', coordinates: [0.48, 0.55, 0.04, 0.06] }
      ]
    },
    relatedSymptoms: ['sacral pain', 'tailbone pain', 'pelvic pain'],
    relatedDiagnoses: ['sacroiliac joint dysfunction', 'sacral fracture', 'coccydynia']
  },
  // Joint Systems
  {
    id: 'joints',
    name: 'Joints',
    nameId: 'Sendi',
    description: 'Joints are connections between bones that provide support and help with movement.',
    descriptionId: 'Sendi adalah hubungan antara tulang yang memberikan dukungan dan membantu pergerakan.',
    regions: {
      front: [
        { shape: 'circle', coordinates: [0.27, 0.19, 0.03] }, // L shoulder
        { shape: 'circle', coordinates: [0.73, 0.19, 0.03] }, // R shoulder
        { shape: 'circle', coordinates: [0.2, 0.32, 0.03] },  // L elbow
        { shape: 'circle', coordinates: [0.8, 0.32, 0.03] },  // R elbow
        { shape: 'circle', coordinates: [0.2, 0.39, 0.03] },  // L wrist
        { shape: 'circle', coordinates: [0.8, 0.39, 0.03] },  // R wrist
        { shape: 'circle', coordinates: [0.41, 0.5, 0.03] },  // L hip
        { shape: 'circle', coordinates: [0.59, 0.5, 0.03] },  // R hip
        { shape: 'circle', coordinates: [0.43, 0.68, 0.03] }, // L knee
        { shape: 'circle', coordinates: [0.57, 0.68, 0.03] }, // R knee
        { shape: 'circle', coordinates: [0.43, 0.85, 0.03] }, // L ankle
        { shape: 'circle', coordinates: [0.57, 0.85, 0.03] }  // R ankle
      ],
      back: [
        { shape: 'circle', coordinates: [0.27, 0.19, 0.03] }, // L shoulder
        { shape: 'circle', coordinates: [0.73, 0.19, 0.03] }, // R shoulder
        { shape: 'circle', coordinates: [0.2, 0.32, 0.03] },  // L elbow
        { shape: 'circle', coordinates: [0.8, 0.32, 0.03] },  // R elbow
        { shape: 'circle', coordinates: [0.2, 0.39, 0.03] },  // L wrist
        { shape: 'circle', coordinates: [0.8, 0.39, 0.03] },  // R wrist
        { shape: 'circle', coordinates: [0.41, 0.5, 0.03] },  // L hip
        { shape: 'circle', coordinates: [0.59, 0.5, 0.03] },  // R hip
        { shape: 'circle', coordinates: [0.43, 0.68, 0.03] }, // L knee
        { shape: 'circle', coordinates: [0.57, 0.68, 0.03] }, // R knee
        { shape: 'circle', coordinates: [0.43, 0.85, 0.03] }, // L ankle
        { shape: 'circle', coordinates: [0.57, 0.85, 0.03] }  // R ankle
      ]
    },
    relatedSymptoms: ['joint pain', 'swelling', 'stiffness', 'reduced motion'],
    relatedDiagnoses: ['arthritis', 'gout', 'bursitis', 'tendinitis', 'osteoarthritis']
  }
];

// Helper function to find a body part by ID
export const getBodyPartById = (id: string): BodyPart | undefined => {
  return BODY_PARTS.find(part => part.id === id);
};

// Helper function to check if a point is inside a region
export const isPointInRegion = (x: number, y: number, region: ClickableRegion): boolean => {
  if (region.shape === 'circle') {
    const [centerX, centerY, radius] = region.coordinates;
    const distance = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
    return distance <= radius;
  } else if (region.shape === 'rectangle') {
    const [rectX, rectY, width, height] = region.coordinates;
    return x >= rectX && x <= rectX + width && y >= rectY && y <= rectY + height;
  } else if (region.shape === 'polygon') {
    // Complex polygon check (ray casting algorithm)
    let inside = false;
    const points = [];
    for (let i = 0; i < region.coordinates.length; i += 2) {
      points.push([region.coordinates[i], region.coordinates[i + 1]]);
    }
    
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const xi = points[i][0], yi = points[i][1];
      const xj = points[j][0], yj = points[j][1];
      
      const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    
    return inside;
  }
  
  return false;
};

// Function to get body part for a point
export const getBodyPartForPoint = (x: number, y: number, view: 'front' | 'back'): BodyPart | null => {
  for (const part of BODY_PARTS) {
    const regions = part.regions[view];
    if (!regions) continue;
    
    for (const region of regions) {
      if (isPointInRegion(x, y, region)) {
        return part;
      }
    }
  }
  
  return null;
};
