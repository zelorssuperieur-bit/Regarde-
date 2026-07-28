import React from 'react';
import { Pack, Game } from '../types';
import { Gem, ShoppingCart, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';

interface PacksListProps {
  game: Game;
  packs: Pack[];
  onSelectPack: (pack: Pack) => void;
  playerId: string;
}

export const PacksList: React.FC<PacksListProps> = ({
  game,
  packs,
  onSelectPack,
  playerId,
}) => {
  return (
    <div className="glass-card p-5 sm:p-6 rounded-3xl border border-white/10 shadow-2xl relative overflow-hidden">
      {/* Specular highlight */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/40 to-transparent" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 border border-orange-400/30 flex items-center justify-center text-orange-300 font-black text-sm shadow-sm">
            2
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <span>Choisir un pack</span>
              <span className="text-xs font-bold text-amber-300 bg-amber-500/20 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                {game.name}
              </span>
            </h3>
            <p className="text-xs text-slate-300 font-medium">
              Sélectionnez la quantité de {game.currencyName} à recharger
            </p>
          </div>
        </div>

        {playerId.trim() ? (
          <div className="text-xs text-emerald-300 bg-emerald-950/80 border border-emerald-500/40 px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 font-mono font-bold shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>ID: {playerId}</span>
          </div>
        ) : (
          <div className="text-xs text-amber-300 bg-amber-950/60 border border-amber-400/30 px-3 py-1.5 rounded-xl font-bold">
            Saisissez votre ID ci-dessus
          </div>
        )}
      </div>

      {/* Grid of Packs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {packs.map((pack) => {
          return (
            <div
              key={pack.id}
              className="group relative bg-slate-950/80 hover:bg-slate-900/90 border border-white/10 hover:border-amber-400/60 rounded-2xl p-5 transition-all duration-300 hover:shadow-2xl hover:shadow-orange-500/15 flex flex-col justify-between overflow-hidden"
            >
              {/* Badge if present */}
              {pack.badge && (
                <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-md tracking-wide border border-amber-300/40">
                  {pack.badge}
                </div>
              )}

              <div>
                <div className="flex items-center gap-3.5 mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform shadow-inner">
                    <Gem className="w-6 h-6 text-amber-300" />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-white group-hover:text-amber-300 transition-colors">
                      {pack.name}
                    </h4>
                    {pack.bonus > 0 && (
                      <span className="text-[11px] text-emerald-300 font-bold flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400" /> +{pack.bonus} {game.currencyName} Bonus
                      </span>
                    )}
                  </div>
                </div>

                <div className="my-3 py-2.5 px-3.5 bg-slate-900/90 rounded-xl border border-white/10 flex items-center justify-between shadow-inner">
                  <span className="text-xs text-slate-300 font-semibold">Prix total :</span>
                  <span className="text-base font-black text-amber-300 font-mono">
                    {pack.priceFcfa.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
              </div>

              {/* Action Button: Acheter */}
              <button
                id={`buy-btn-${pack.id}`}
                onClick={() => onSelectPack(pack)}
                className="w-full mt-3 py-3 px-4 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-orange-500/25 transition-all duration-200 flex items-center justify-center gap-2 group-hover:translate-y-[-1px] border border-amber-300/40"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Acheter</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
