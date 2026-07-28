import React from 'react';
import { Smartphone, Download, X } from 'lucide-react';

interface PwaBannerProps {
  onOpenInstallModal: () => void;
  onDismiss: () => void;
}

export const PwaBanner: React.FC<PwaBannerProps> = ({ onOpenInstallModal, onDismiss }) => {
  return (
    <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-600 text-slate-950 px-4 py-2.5 shadow-lg flex items-center justify-between gap-3 text-xs font-black relative z-30">
      <div className="flex items-center gap-2 overflow-hidden">
        <span className="bg-slate-950 text-amber-300 p-1.5 rounded-xl shrink-0">
          <Smartphone className="w-4 h-4" />
        </span>
        <span className="truncate">
          📲 <strong>Installation Obligatoire :</strong> Ajoutez l'application Recharge à votre écran d'accueil !
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenInstallModal}
          className="bg-slate-950 hover:bg-slate-900 text-white font-extrabold text-xs px-3 py-1.5 rounded-xl border border-white/20 shadow-sm flex items-center gap-1.5 transition-all"
        >
          <Download className="w-3.5 h-3.5 text-amber-300" />
          <span>Installer</span>
        </button>
        <button
          onClick={onDismiss}
          className="p-1 text-slate-900 hover:text-slate-950 transition-colors"
          title="Fermer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
