import React, { useState } from 'react';
import { Pack, Game, PaymentMethod } from '../types';
import { X, Smartphone, ShieldCheck, CheckCircle2, ArrowRight, Info, CreditCard } from 'lucide-react';

interface PaiementModalProps {
  pack: Pack;
  game: Game;
  playerId: string;
  customerPhone: string;
  onClose: () => void;
  onConfirmPayment: (method: PaymentMethod) => void;
}

export const PaiementModal: React.FC<PaiementModalProps> = ({
  pack,
  game,
  playerId,
  customerPhone,
  onClose,
  onConfirmPayment,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('orange');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg glass-panel rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-white/15">
        {/* Specular top highlight */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

        {/* Header */}
        <div className="bg-slate-900/80 p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-base shadow-sm">
              💳
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-wide">Paiement Mobile Money</h3>
              <p className="text-xs text-slate-300 font-medium">Paiement instantané Cameroun 🇨🇲</p>
            </div>
          </div>
          <button
            id="close-paiement-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Order Details Banner */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-white/10 space-y-2.5 shadow-inner">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-medium">Jeu sélectionné :</span>
              <span className="font-bold text-white bg-white/10 px-2.5 py-0.5 rounded-lg border border-white/10">{game.name}</span>
            </div>
            <div className="text-lg sm:text-xl font-black text-amber-300 tracking-tight">
              {pack.name}
            </div>
            <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-300 font-medium">ID Joueur / UID :</span>
              <span className="font-mono text-emerald-300 font-bold bg-emerald-950/80 px-3 py-1 rounded-lg border border-emerald-500/40 shadow-sm">
                {playerId || "Non spécifié"}
              </span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-black text-slate-200 uppercase tracking-wider mb-3">
              Choisir le mode de paiement :
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Orange Money */}
              <button
                type="button"
                id="select-orange-money-btn"
                onClick={() => {
                  setSelectedMethod('orange');
                  onConfirmPayment('orange');
                }}
                className={`p-4 rounded-2xl border transition-all text-left flex flex-col justify-between h-34 relative overflow-hidden group ${
                  selectedMethod === 'orange'
                    ? 'bg-gradient-to-br from-orange-500/25 via-orange-950/60 to-slate-950 border-orange-400 shadow-xl shadow-orange-500/20'
                    : 'bg-slate-950/60 border-white/10 hover:border-orange-400/60 hover:bg-slate-900/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">🟠</span>
                  <span className="text-[10px] font-extrabold text-orange-300 bg-orange-500/30 border border-orange-400/40 px-2.5 py-0.5 rounded-full">
                    Code #150#
                  </span>
                </div>

                <div>
                  <h4 className="font-extrabold text-sm text-white group-hover:text-orange-300 transition-colors">
                    Orange Money
                  </h4>
                  <p className="text-[11px] text-slate-300 font-medium">Validation instantanée via WhatsApp</p>
                </div>

                <div className="w-full py-2 px-3 bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/20">
                  <span>Payer via Orange 🟠</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              {/* MTN Mobile Money */}
              <button
                type="button"
                id="select-mtn-money-btn"
                onClick={() => {
                  setSelectedMethod('mtn');
                  onConfirmPayment('mtn');
                }}
                className={`p-4 rounded-2xl border transition-all text-left flex flex-col justify-between h-34 relative overflow-hidden group ${
                  selectedMethod === 'mtn'
                    ? 'bg-gradient-to-br from-yellow-500/25 via-amber-950/60 to-slate-950 border-yellow-400 shadow-xl shadow-yellow-500/20'
                    : 'bg-slate-950/60 border-white/10 hover:border-yellow-400/60 hover:bg-slate-900/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">🟡</span>
                  <span className="text-[10px] font-extrabold text-yellow-300 bg-yellow-500/30 border border-yellow-400/40 px-2.5 py-0.5 rounded-full">
                    Code *126#
                  </span>
                </div>

                <div>
                  <h4 className="font-extrabold text-sm text-white group-hover:text-yellow-300 transition-colors">
                    MTN Mobile Money
                  </h4>
                  <p className="text-[11px] text-slate-300 font-medium">Validation instantanée via WhatsApp</p>
                </div>

                <div className="w-full py-2 px-3 bg-gradient-to-r from-yellow-400 to-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-yellow-500/20">
                  <span>Payer via MTN 🟡</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </div>
          </div>

          {/* Quick Notice */}
          <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-white/10 flex items-start gap-2.5 text-xs text-slate-300">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              En sélectionnant votre mode de paiement, vous serez guidé vers l'agent Support WhatsApp pour finaliser la transaction en direct.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
