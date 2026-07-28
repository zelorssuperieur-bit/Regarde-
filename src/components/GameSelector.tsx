import React from 'react';
import { Game } from '../types';
import { Sparkles, Flame } from 'lucide-react';

interface GameSelectorProps {
  games: Game[];
  selectedGame: Game;
  onSelectGame: (game: Game) => void;
}

export const GameSelector: React.FC<GameSelectorProps> = ({
  games,
  selectedGame,
  onSelectGame,
}) => {
  return (
    <div className="w-full glass-card p-5 rounded-3xl border border-white/10 shadow-2xl mb-8 relative overflow-hidden">
      {/* Accent glow line */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
          <h2 className="text-sm sm:text-base font-black text-white uppercase tracking-wider">
            Sélectionner un jeu
          </h2>
        </div>
        <span className="text-xs font-bold text-amber-300 bg-amber-500/20 border border-amber-400/30 px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Recharges Instantanées ⚡
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {games.map((game) => {
          const isSelected = game.id === selectedGame.id;
          return (
            <button
              key={game.id}
              id={`game-select-${game.id}`}
              onClick={() => onSelectGame(game)}
              className={`relative p-3.5 rounded-2xl transition-all text-left flex flex-col justify-between h-26 overflow-hidden border ${
                isSelected
                  ? 'bg-gradient-to-br from-amber-500/25 via-orange-500/15 to-slate-950 border-amber-400 shadow-xl shadow-amber-500/15 scale-[1.02]'
                  : 'bg-slate-950/60 hover:bg-slate-900/80 border-white/10 opacity-90 hover:opacity-100 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-2.5xl drop-shadow-md">{game.iconUrl}</span>
                {game.popular && (
                  <span className="bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm">
                    POPULAIRE
                  </span>
                )}
              </div>

              <div>
                <p className={`text-xs font-extrabold truncate ${isSelected ? 'text-amber-300' : 'text-white'}`}>
                  {game.name}
                </p>
                <p className="text-[11px] font-medium text-slate-300">
                  {game.currencyName}
                </p>
              </div>

              {isSelected && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
