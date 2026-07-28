export type PaymentMethod = 'orange' | 'mtn';

export interface Game {
  id: string;
  name: string;
  category: string;
  iconUrl: string;
  bannerUrl: string;
  publisher: string;
  popular?: boolean;
  currencyName: string; // e.g. "Diamants", "UC", "CP", "Coins"
}

export interface Pack {
  id: string;
  gameId: string;
  name: string;
  diamonds: number;
  bonus: number;
  priceFcfa: number;
  badge?: string; // e.g. "Populaire", "Meilleure Offre", "Promo +20%"
}

export interface Order {
  id: string;
  gameId: string;
  gameName: string;
  packName: string;
  priceFcfa: number;
  playerId: string;
  customerPhone?: string;
  paymentMethod: PaymentMethod;
  date: string;
  status: 'en_attente' | 'valide' | 'livre';
  supportContacted?: boolean;
  driveFileUrl?: string | null;
  driveFileName?: string | null;
}

export interface SupportAgent {
  id: string;
  name: string;
  phone: string;
  rawPhone: string;
  label: string;
  status: 'disponible' | 'occupe';
  whatsappUrlTemplate: string;
}

export interface GoogleUser {
  authenticated: boolean;
  user?: {
    email: string;
    name: string;
    picture?: string;
  };
}

export interface CountryCode {
  code: string;       // e.g. "+237"
  country: string;    // e.g. "Cameroun"
  flag: string;       // e.g. "🇨🇲"
  format: string;     // e.g. "6XX XXX XXX"
  digits: number;     // e.g. 9
}

export interface UserAccount {
  phoneNumber: string;   // Full international phone e.g. "+237657108685"
  countryCode: string;   // e.g. "+237"
  localNumber: string;   // e.g. "657108685"
  flag: string;          // e.g. "🇨🇲"
  deviceId: string;      // e.g. "dev_a1b2c3"
  createdAt: string;
  lastLoginAt: string;
}

export interface DriveReceiptFile {
  id: string;
  name: string;
  webViewLink: string;
  createdTime: string;
  size?: string;
}
