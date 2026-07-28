import React from 'react';
import { ShoppingBag, History, HardDrive as FolderGoogle, Smartphone, Download, Gamepad2, UserCheck, Smartphone as PhoneIcon } from 'lucide-react';
import { GoogleUser, UserAccount } from '../types';

interface HeaderProps {
  googleUser: GoogleUser;
  userAccount: UserAccount | null;
  onOpenDriveManager: () => void;
  onOpenOrderHistory: () => void;
  onOpenPhoneAuthModal: () => void;
  onOpenPwaModal: () => void;
  orderCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  googleUser,
  userAccount,
  onOpenDriveManager,
  onOpenOrderHistory,
  onOpenPhoneAuthModal,
  onOpenPwaModal,
  orderCount,
}) => {
  // Format masked phone number e.g. "+237 657•••685"
  const getMaskedPhone = (num: string) => {
    if (num.length > 8) {
      return `${num.slice(0, 5)}•••${num.slice(-3)}`;
    }
    return num;
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 via-amber-500 to-yellow-400 p-0.5 shadow-lg shadow-orange-500/25">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-amber-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-xl tracking-tight text-white drop-shadow-sm">
                Recharge
              </span>
              <span className="bg-amber-500/25 text-amber-300 border border-amber-400/40 text-[10px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shadow-sm">
                Cameroun 🇨🇲
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium hidden md:block">
              Boutique N°1 de Recharges Diamants & Pass Gaming
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Add to Home Screen Button */}
          <button
            id="pwa-install-header-btn"
            onClick={onOpenPwaModal}
            className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-extrabold border border-amber-400/40 transition-all flex items-center gap-1.5 shadow-sm"
            title="Ajouter l'application à l'écran d'accueil"
          >
            <Smartphone className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="hidden sm:inline">Installer App</span>
          </button>

          {/* User Phone Account Button */}
          <button
            id="user-phone-account-btn"
            onClick={onOpenPhoneAuthModal}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition-all flex items-center gap-1.5 shadow-sm ${
              userAccount
                ? 'bg-slate-900/90 text-amber-300 border-amber-400/40 hover:border-amber-400'
                : 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 border-amber-300/40 hover:from-orange-400 hover:to-amber-400'
            }`}
          >
            <PhoneIcon className="w-4 h-4" />
            {userAccount ? (
              <span className="font-mono">
                {userAccount.flag} {getMaskedPhone(userAccount.phoneNumber)}
              </span>
            ) : (
              <span>Se connecter</span>
            )}
          </button>

          {/* Order History Button */}
          <button
            id="order-history-btn"
            onClick={onOpenOrderHistory}
            className="relative px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-100 text-xs sm:text-sm font-bold border border-white/10 transition-all flex items-center gap-2 group shadow-sm"
          >
            <History className="w-4 h-4 text-amber-400 group-hover:rotate-[-12deg] transition-transform" />
            <span className="hidden lg:inline">Commandes</span>
            {orderCount > 0 && (
              <span className="bg-amber-500 text-slate-950 font-black text-[10px] px-1.5 py-0.5 rounded-full min-w-[18px] text-center shadow-sm">
                {orderCount}
              </span>
            )}
          </button>

          {/* Google Sheets & Drive Account Button */}
          {googleUser.authenticated ? (
            <button
              id="google-drive-status-btn"
              onClick={onOpenDriveManager}
              className="px-3 py-2 rounded-xl bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 shadow-sm"
              title="Google Sheets & Drive connecté"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <FolderGoogle className="w-4 h-4 text-emerald-400" />
              <span className="hidden xl:inline max-w-[110px] truncate">
                {googleUser.user?.name || googleUser.user?.email}
              </span>
            </button>
          ) : (
            <a
              id="connect-google-drive-link"
              href="/api/auth/google/login"
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 hover:from-emerald-500 hover:to-blue-500 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-1.5 border border-emerald-400/30"
              title="Lier Google Sheets & Drive"
            >
              <FolderGoogle className="w-4 h-4 text-emerald-200" />
              <span className="hidden xl:inline">Sheets & Drive</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
};

