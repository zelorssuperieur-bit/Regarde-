import React, { useState } from 'react';
import { Game } from '../types';
import { UserCheck, Info, Check, AlertCircle } from 'lucide-react';

interface PlayerIdFormProps {
  game: Game;
  playerId: string;
  setPlayerId: (id: string) => void;
  customerPhone: string;
  setCustomerPhone: (phone: string) => void;
}

export const PlayerIdForm: React.FC<PlayerIdFormProps> = ({
  game,
  playerId,
  setPlayerId,
  customerPhone,
  setCustomerPhone,
}) => {
  const [showHelper, setShowHelper] = useState(false);

  return (
    <div className="glass-card p-5 sm:p-6 rounded-3xl border border-white/10 shadow-2xl mb-8 relative overflow-hidden">
      {/* Specular highlight */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 font-black text-sm shadow-sm">
            1
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-white">
              Saisir votre ID Joueur ({game.name})
            </h3>
            <p className="text-xs text-slate-300 font-medium">
              Les diamants seront crédités directement sur cet identifiant
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowHelper(!showHelper)}
          className="text-xs font-extrabold text-amber-300 hover:text-amber-200 flex items-center gap-1.5 bg-amber-500/15 px-3 py-1.5 rounded-xl border border-amber-400/30 transition-all shadow-sm"
        >
          <Info className="w-3.5 h-3.5" />
          <span>Où trouver l'ID ?</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Player ID Field */}
        <div>
          <label htmlFor="player-id-input" className="block text-xs font-black text-slate-200 mb-1.5 uppercase tracking-wider">
            ID Joueur / UID <span className="text-amber-400">*</span>
          </label>
          <div className="relative">
            <input
              id="player-id-input"
              type="text"
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              placeholder="Ex: 2847193812"
              className="w-full glass-input border border-white/20 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-400 font-mono transition-all shadow-inner"
            />
            {playerId.trim().length >= 6 && (
              <div className="absolute right-3.5 top-3 text-emerald-300 flex items-center gap-1 text-xs font-extrabold bg-emerald-950/80 px-2 py-0.5 rounded-lg border border-emerald-500/40">
                <Check className="w-4 h-4" /> Validé
              </div>
            )}
          </div>
        </div>

        {/* Customer WhatsApp Phone */}
        <div>
          <label htmlFor="customer-phone-input" className="block text-xs font-black text-slate-200 mb-1.5 uppercase tracking-wider">
            Numéro Téléphone / WhatsApp <span className="text-slate-400 font-normal">(Optionnel)</span>
          </label>
          <div className="relative">
            <input
              id="customer-phone-input"
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Ex: 657108685 ou 697584908"
              className="w-full glass-input border border-white/20 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-400 font-mono transition-all shadow-inner"
            />
          </div>
        </div>
      </div>

      {showHelper && (
        <div className="mt-4 p-4 bg-slate-950/90 rounded-2xl border border-amber-400/30 text-xs text-slate-200 animate-fadeIn shadow-inner">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-amber-300 mb-1">Comment obtenir votre ID Joueur {game.name} :</p>
              <ul className="list-disc list-inside space-y-1 text-slate-300 text-[11px] font-medium leading-relaxed">
                <li>Ouvrez votre jeu <strong className="text-white">{game.name}</strong>.</li>
                <li>Cliquez sur votre photo de profil en haut à gauche.</li>
                <li>Votre ID numérique (ex: <em className="text-amber-300 font-mono">2847193812</em>) se trouve à côté de votre pseudo.</li>
                <li>Cliquez sur le petit icône de copie et collez-le dans le champ ci-dessus.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
