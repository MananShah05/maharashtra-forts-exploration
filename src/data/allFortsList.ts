/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DirectoryFort {
  name: string;
  isUnesco: boolean;
  letter: string;
  locationDetails?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export const ALL_FORTS_DIRECTORY: DirectoryFort[] = [
  // A
  { name: "Ahmednagar Fort", isUnesco: false, letter: "A" },
  { name: "Ajobagad Fort", isUnesco: false, letter: "A" },
  { name: "Ajinkyatara Fort", isUnesco: false, letter: "A" },
  { name: "Akluj Fort", isUnesco: false, letter: "A" },
  { name: "Akola Fort", isUnesco: false, letter: "A" },
  { name: "Alang Fort", isUnesco: false, letter: "A", coordinates: { lat: 19.5779, lng: 73.6669 } },
  { name: "Ambolgad Fort", isUnesco: false, letter: "A" },
  { name: "Anjaneri Fort", isUnesco: false, letter: "A" },
  { name: "Anjanvel Fort", isUnesco: false, letter: "A" },
  { name: "Ankai Fort", isUnesco: false, letter: "A" },
  { name: "Antur Fort", isUnesco: false, letter: "A" },
  { name: "Arnala Fort", isUnesco: false, letter: "A", coordinates: { lat: 19.4678, lng: 72.7317 } },
  { name: "Asava Fort", isUnesco: false, letter: "A" },
  { name: "Asheri Fort", isUnesco: false, letter: "A" },
  { name: "Avandha Fort", isUnesco: false, letter: "A" },
  { name: "Avchitgad Fort", isUnesco: false, letter: "A" },

  // B
  { name: "Bahadur Fort", isUnesco: false, letter: "B" },
  { name: "Balapur Fort", isUnesco: false, letter: "B" },
  { name: "Ballarpur Fort", isUnesco: false, letter: "B" },
  { name: "Bankot Fort", isUnesco: false, letter: "B" },
  { name: "Belapur Fort", isUnesco: false, letter: "B" },
  { name: "Bhagwantgad Fort", isUnesco: false, letter: "B" },
  { name: "Bhairavgad Fort", isUnesco: false, letter: "B", locationDetails: "Has 4 distinct historical locations" },
  { name: "Bhamer Fort", isUnesco: false, letter: "B" },
  { name: "Bharatgad Fort", isUnesco: false, letter: "B" },
  { name: "Bhaskargad Fort", isUnesco: false, letter: "B" },
  { name: "Bhawangad Fort", isUnesco: false, letter: "B" },
  { name: "Bhivgad Fort", isUnesco: false, letter: "B" },
  { name: "Bhorgiri Fort", isUnesco: false, letter: "B" },
  { name: "Bhudargad Fort", isUnesco: false, letter: "B" },
  { name: "Bhupatgad Fort", isUnesco: false, letter: "B" },
  { name: "Bhushangad Fort", isUnesco: false, letter: "B" },
  { name: "Birwadi Fort", isUnesco: false, letter: "B" },
  { name: "Bitangad Fort", isUnesco: false, letter: "B" },
  { name: "Bombay Castle", isUnesco: false, letter: "B" },
  { name: "Bandra Fort (Castella de Aguada)", isUnesco: false, letter: "B" },

  // C
  { name: "Chanda Fort", isUnesco: false, letter: "C" },
  { name: "Chandan Fort", isUnesco: false, letter: "C" },
  { name: "Chandragad Fort", isUnesco: false, letter: "C" },
  { name: "Chandwad Fort", isUnesco: false, letter: "C" },
  { name: "Chauler / Chaurgad Fort", isUnesco: false, letter: "C" },
  { name: "Chavand Fort", isUnesco: false, letter: "C" },

  // D
  { name: "Dategad Fort", isUnesco: false, letter: "D" },
  { name: "Dativare Fort", isUnesco: false, letter: "D" },
  { name: "Daulatabad (Devgiri) Fort", isUnesco: false, letter: "D" },
  { name: "Dermal Fort", isUnesco: false, letter: "D" },
  { name: "Devgad Fort", isUnesco: false, letter: "D" },
  { name: "Dhak Bahiri", isUnesco: false, letter: "D" },
  { name: "Dhawalgad Fort", isUnesco: false, letter: "D" },
  { name: "Dhodap Fort", isUnesco: false, letter: "D" },
  { name: "Dhunda Fort", isUnesco: false, letter: "D" },
  { name: "Dongri Fort", isUnesco: false, letter: "D" },
  { name: "Dronagiri Fort", isUnesco: false, letter: "D" },
  { name: "Dubergad Fort", isUnesco: false, letter: "D" },
  { name: "Durgabhandar Fort", isUnesco: false, letter: "D" },
  { name: "Durgadi Fort", isUnesco: false, letter: "D" },

  // F
  { name: "Fatte Gad Fort", isUnesco: false, letter: "F" },
  { name: "Fort George", isUnesco: false, letter: "F" },

  // G
  { name: "Gagangad Fort", isUnesco: false, letter: "G" },
  { name: "Galna Fort", isUnesco: false, letter: "G" },
  { name: "Gambhirgad Fort", isUnesco: false, letter: "G" },
  { name: "Gawilghur Fort", isUnesco: false, letter: "G" },
  { name: "Ghangad Fort", isUnesco: false, letter: "G" },
  { name: "Ghargad Fort", isUnesco: false, letter: "G" },
  { name: "Ghodbunder Fort", isUnesco: false, letter: "G" },
  { name: "Ghosalegad Fort", isUnesco: false, letter: "G" },
  { name: "Goa Fort", isUnesco: false, letter: "G" },
  { name: "Gondhanapur Fort", isUnesco: false, letter: "G" },
  { name: "Gopalgad Fort", isUnesco: false, letter: "G" },
  { name: "Gorakhgad Fort", isUnesco: false, letter: "G" },
  { name: "Gowalkot Fort", isUnesco: false, letter: "G" },
  { name: "Gumtara Fort", isUnesco: false, letter: "G" },

  // H
  { name: "Hadsar Fort", isUnesco: false, letter: "H" },
  { name: "Hargad Fort", isUnesco: false, letter: "H" },
  { name: "Harihar Fort", isUnesco: false, letter: "H", coordinates: { lat: 19.9037, lng: 73.4716 } },
  { name: "Harishchandragad Fort", isUnesco: false, letter: "H", coordinates: { lat: 19.3842, lng: 73.7749 } },
  { name: "Hatgad Fort", isUnesco: false, letter: "H" },

  // I
  { name: "Indori Fort", isUnesco: false, letter: "I" },
  { name: "Indrai Fort", isUnesco: false, letter: "I" },
  { name: "Irshalgad Fort", isUnesco: false, letter: "I", coordinates: { lat: 18.9329, lng: 73.2384 } },

  // J
  { name: "Jadhavgadh Fort", isUnesco: false, letter: "J" },
  { name: "Jaigad Fort", isUnesco: false, letter: "J" },
  { name: "Jamgaon Fort", isUnesco: false, letter: "J" },
  { name: "Jamner Fort", isUnesco: false, letter: "J" },
  { name: "Jangali Jayagad Fort", isUnesco: false, letter: "J" },
  { name: "Janjira (Murud-Janjira) Fort", isUnesco: false, letter: "J", coordinates: { lat: 18.2995, lng: 72.9634 } },
  { name: "Javlya Fort", isUnesco: false, letter: "J" },
  { name: "Jivdhan Fort", isUnesco: false, letter: "J" },

  // K
  { name: "Kaladgad Fort", isUnesco: false, letter: "K" },
  { name: "Kalanandigad Fort", isUnesco: false, letter: "K" },
  { name: "Kalavantin Durg", isUnesco: false, letter: "K", coordinates: { lat: 18.9837, lng: 73.2238 } },
  { name: "Kaldurg Fort", isUnesco: false, letter: "K" },
  { name: "Kalyangad Fort", isUnesco: false, letter: "K" },
  { name: "Kamalgad Fort", isUnesco: false, letter: "K" },
  { name: "Kamandurg Fort", isUnesco: false, letter: "K" },
  { name: "Kandhar Fort", isUnesco: false, letter: "K" },
  { name: "Kanchana Fort", isUnesco: false, letter: "K" },
  { name: "Kanhera Fort", isUnesco: false, letter: "K" },
  { name: "Kankrala Fort", isUnesco: false, letter: "K" },
  { name: "Karnala Fort", isUnesco: false, letter: "K", coordinates: { lat: 18.8953, lng: 73.1197 } },
  { name: "Kavnai Fort", isUnesco: false, letter: "K" },
  { name: "Kelve Fort", isUnesco: false, letter: "K" },
  { name: "Kenjalgad Fort", isUnesco: false, letter: "K" },
  { name: "Khanderi Fort", isUnesco: true, letter: "K", locationDetails: "Part of 'Maratha Military Landscapes of India'", coordinates: { lat: 18.7031, lng: 72.8122 } },
  { name: "Kharda Fort", isUnesco: false, letter: "K" },
  { name: "Kohoj Fort", isUnesco: false, letter: "K" },
  { name: "Kolaba Fort", isUnesco: false, letter: "K" },
  { name: "Koldher Fort", isUnesco: false, letter: "K" },
  { name: "Konkan Diva Fort", isUnesco: false, letter: "K" },
  { name: "Korigad Fort", isUnesco: false, letter: "K", coordinates: { lat: 18.6231, lng: 73.3824 } },
  { name: "Korlai Fort", isUnesco: false, letter: "K" },
  { name: "Kothaligad Fort", isUnesco: false, letter: "K", coordinates: { lat: 18.9958, lng: 73.4079 } },
  { name: "Kulang Fort", isUnesco: false, letter: "K", coordinates: { lat: 19.5938, lng: 73.6338 } },
  { name: "Kunjargad Fort", isUnesco: false, letter: "K" },
  { name: "Kurdugad Fort", isUnesco: false, letter: "K" },

  // L
  { name: "Laling Fort", isUnesco: false, letter: "L" },
  { name: "Lingana Fort", isUnesco: false, letter: "L" },
  { name: "Lohagad Fort", isUnesco: true, letter: "L", locationDetails: "Part of 'Maratha Military Landscapes of India'", coordinates: { lat: 18.6978, lng: 73.4795 } },

  // M
  { name: "Machindragad Fort", isUnesco: false, letter: "M" },
  { name: "Machnur Fort", isUnesco: false, letter: "M" },
  { name: "Madangad Fort", isUnesco: false, letter: "M" },
  { name: "Madh Fort", isUnesco: false, letter: "M" },
  { name: "Mahim Fort", isUnesco: false, letter: "M" },
  { name: "Mahimangad Fort", isUnesco: false, letter: "M" },
  { name: "Mahipalgad Fort", isUnesco: false, letter: "M" },
  { name: "Mahipatgad Fort", isUnesco: false, letter: "M" },
  { name: "Mahuli Fort", isUnesco: false, letter: "M" },
  { name: "Mahur Fort", isUnesco: false, letter: "M" },
  { name: "Mailagad Fort", isUnesco: false, letter: "M" },
  { name: "Makrandgad Fort", isUnesco: false, letter: "M" },
  { name: "Malanggad Fort", isUnesco: false, letter: "M" },
  { name: "Malegaon Fort", isUnesco: false, letter: "M" },
  { name: "Malhargad / Sonori Fort", isUnesco: false, letter: "M" },
  { name: "Manaranjan Fort", isUnesco: false, letter: "M" },
  { name: "Mandangad Fort", isUnesco: false, letter: "M" },
  { name: "Mangad Fort", isUnesco: false, letter: "M" },
  { name: "Mangalgad Fort", isUnesco: false, letter: "M" },
  { name: "Mangi-Tungi", isUnesco: false, letter: "M" },
  { name: "Manikgad Fort", isUnesco: false, letter: "M", locationDetails: "Has 2 distinct historical locations" },
  { name: "Manjarsubha Fort", isUnesco: false, letter: "M" },
  { name: "Mankigad Fort", isUnesco: false, letter: "M" },
  { name: "Manohargad Fort", isUnesco: false, letter: "M" },
  { name: "Mansantoshgad Fort", isUnesco: false, letter: "M" },
  { name: "Markanda Fort", isUnesco: false, letter: "M" },
  { name: "Mazagon Fort", isUnesco: false, letter: "M" },
  { name: "Mohandar Fort", isUnesco: false, letter: "M" },
  { name: "Mohangad Fort", isUnesco: false, letter: "M" },
  { name: "Mora Fort", isUnesco: false, letter: "M" },
  { name: "Morgiri Fort", isUnesco: false, letter: "M" },
  { name: "Mrugagad Fort", isUnesco: false, letter: "M" },
  { name: "Mulher Fort", isUnesco: false, letter: "M" },

  // N
  { name: "Naldurg Fort", isUnesco: false, letter: "N" },
  { name: "Nanded Fort", isUnesco: false, letter: "N" },
  { name: "Nandoshi Fort", isUnesco: false, letter: "N" },
  { name: "Narayangad Fort", isUnesco: false, letter: "N" },
  { name: "Narnala Fort", isUnesco: false, letter: "N" },
  { name: "Narsimhagad Fort", isUnesco: false, letter: "N" },
  { name: "Nhavigad Fort", isUnesco: false, letter: "N" },
  { name: "Nimgiri-Hanumantgad", isUnesco: false, letter: "N" },
  { name: "Nivati Fort", isUnesco: false, letter: "N" },

  // P
  { name: "Pabargad Fort", isUnesco: false, letter: "P" },
  { name: "Padargad Fort", isUnesco: false, letter: "P" },
  { name: "Padmadurg Fort", isUnesco: false, letter: "P" },
  { name: "Palgad Fort", isUnesco: false, letter: "P" },
  { name: "Pandavgad Fort", isUnesco: false, letter: "P" },
  { name: "Panhala Fort", isUnesco: true, letter: "P", locationDetails: "Part of 'Maratha Military Landscapes of India'", coordinates: { lat: 16.8111, lng: 74.1082 } },
  { name: "Paranda Fort", isUnesco: false, letter: "P" },
  { name: "Pargadh Fort", isUnesco: false, letter: "P" },
  { name: "Parola Fort", isUnesco: false, letter: "P" },
  { name: "Patta Fort", isUnesco: false, letter: "P" },
  { name: "Pavangad Fort", isUnesco: false, letter: "P" },
  { name: "Pisola Fort", isUnesco: false, letter: "P" },
  { name: "Prabalgad Fort", isUnesco: false, letter: "P", coordinates: { lat: 18.9774, lng: 73.2201 } },
  { name: "Prachitgad Fort", isUnesco: false, letter: "P" },
  { name: "Pratapgad Fort", isUnesco: true, letter: "P", locationDetails: "Part of 'Maratha Military Landscapes of India'" },
  { name: "Purandar Fort", isUnesco: false, letter: "P" },
  { name: "Purnagad Fort", isUnesco: false, letter: "P" },

  // R
  { name: "Raigad Fort", isUnesco: true, letter: "R", locationDetails: "Capital Seat of Maratha Empire · 'Maratha Military Landscapes'" },
  { name: "Raireshwar Fort", isUnesco: false, letter: "R" },
  { name: "Rajgad Fort", isUnesco: true, letter: "R", locationDetails: "First Capital of Maratha Empire · 'Maratha Military Landscapes'" },
  { name: "Rajdher Fort", isUnesco: false, letter: "R" },
  { name: "Ramshej Fort", isUnesco: false, letter: "R" },
  { name: "Ramtek Fort", isUnesco: false, letter: "R" },
  { name: "Rangana Fort", isUnesco: false, letter: "R" },
  { name: "Rasalgad Fort", isUnesco: false, letter: "R" },
  { name: "Ratandurg Fort", isUnesco: false, letter: "R" },
  { name: "Ratangad Fort", isUnesco: false, letter: "R", coordinates: { lat: 19.5164, lng: 73.7107 } },
  { name: "Ratnagiri Fort", isUnesco: false, letter: "R" },
  { name: "Ravlya Fort", isUnesco: false, letter: "R" },
  { name: "Revdanda Fort", isUnesco: false, letter: "R" },
  { name: "Riwa Fort", isUnesco: false, letter: "R" },
  { name: "Rohida Fort", isUnesco: false, letter: "R" },

  // S
  { name: "Sagargad Fort", isUnesco: false, letter: "S" },
  { name: "Sajjangad Fort", isUnesco: false, letter: "S" },
  { name: "Salher Fort", isUnesco: true, letter: "S", locationDetails: "Highest fort in Maharashtra · 'Maratha Military Landscapes'", coordinates: { lat: 20.7247, lng: 73.9319 } },
  { name: "Salota Fort", isUnesco: false, letter: "S" },
  { name: "Samangad Fort", isUnesco: false, letter: "S" },
  { name: "Sangram Durg", isUnesco: false, letter: "S" },
  { name: "Santoshgad Fort", isUnesco: false, letter: "S" },
  { name: "Sarasgad Fort", isUnesco: false, letter: "S", coordinates: { lat: 18.5447, lng: 73.3445 } },
  { name: "Sarjekot Fort", isUnesco: false, letter: "S" },
  { name: "Sewri Fort", isUnesco: false, letter: "S" },
  { name: "Shaniwar Wada", isUnesco: false, letter: "S" },
  { name: "Shirgaon Fort", isUnesco: false, letter: "S" },
  { name: "Shivgad Fort", isUnesco: false, letter: "S" },
  { name: "Shivneri Fort", isUnesco: true, letter: "S", locationDetails: "Birthplace of Shivaji Maharaj · 'Maratha Military Landscapes'", coordinates: { lat: 19.1979, lng: 73.8617 } },
  { name: "Shrivardhan Fort", isUnesco: false, letter: "S" },
  { name: "Siddhagad Fort", isUnesco: false, letter: "S" },
  { name: "Sindhudurg Fort", isUnesco: true, letter: "S", locationDetails: "Grand Maritime Stronghold · 'Maratha Military Landscapes'" },
  { name: "Sinhagad Fort", isUnesco: false, letter: "S", coordinates: { lat: 18.3629, lng: 73.7554 } },
  { name: "Sion Hillock Fort", isUnesco: false, letter: "S" },
  { name: "Sitabuldi Fort", isUnesco: false, letter: "S" },
  { name: "Suvarnadurg Fort", isUnesco: false, letter: "S" },

  // T
  { name: "Torna Fort (Prachandgad)", isUnesco: true, letter: "T", locationDetails: "First Conquest of Shivaji Maharaj · 'Maratha Military Landscapes'" },
  { name: "Tikona Fort", isUnesco: false, letter: "T", coordinates: { lat: 18.6269, lng: 73.4988 } },
  { name: "Trimbak Fort", isUnesco: false, letter: "T" },

  // V
  { name: "Vasai Fort (Bassein)", isUnesco: false, letter: "V", coordinates: { lat: 19.3308, lng: 72.8164 } },
  { name: "Vasota Fort", isUnesco: false, letter: "V" },
  { name: "Vijaydurg Fort", isUnesco: true, letter: "V", locationDetails: "Impregnable Naval Fortress · 'Maratha Military Landscapes'", coordinates: { lat: 16.5592, lng: 73.3340 } },
  { name: "Visapur Fort", isUnesco: false, letter: "V", coordinates: { lat: 18.7208, lng: 73.4862 } },

  // W / Y
  { name: "Wardha Fort", isUnesco: false, letter: "W" },
  { name: "Yashwantgad Fort", isUnesco: false, letter: "Y" }
];
