import React from 'react';
import { Order, GoogleUser } from '../types';
import { History, X, HardDrive as FolderGoogle, ExternalLink, Send, Gem, ShoppingBag } from 'lucide-react';

interface OrderHistoryModalProps {
  orders: Order[];
  googleUser: GoogleUser;
  onClose: () => void;
  onSelectOrder: (order: Order) => void;
}

export const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({
  orders,
  googleUser,
  onClose,
  onSelectOrder,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl glass-panel rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-white/15 flex flex-col max-h-[85vh]">
        {/* Specular top highlight */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/40 to-transparent" />

        {/* Header */}
        <div className="p-5 bg-slate-900/80 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 font-bold shadow-sm">
              <History className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-wide">Historique des Commandes</h3>
              <p className="text-xs text-slate-300 font-medium">{orders.length} commande(s) enregistrée(s)</p>
            </div>
          </div>
          <button
            id="close-order-history-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Orders List */}
        <div className="p-6 overflow-y-auto space-y-3.5 grow">
          {orders.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-slate-400 shadow-inner">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="text-base font-bold text-white">Aucune commande pour le moment</p>
              <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
                Choisissez un pack de diamants et effectuez votre premier paiement via Orange Money ou MTN Mobile Money.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-slate-950/70 p-4 rounded-2xl border border-white/10 hover:border-amber-400/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm group"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-sm text-white group-hover:text-amber-300 transition-colors">{order.packName}</span>
                    <span className="text-[10px] bg-white/10 text-slate-200 px-2 py-0.5 rounded-md font-mono border border-white/10">
                      #{order.id}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                    <span>Jeu: <strong className="text-white font-bold">{order.gameName}</strong></span>
                    <span>ID: <strong className="text-emerald-300 font-mono bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">{order.playerId}</strong></span>
                    <span>Paiement: <strong className="text-amber-300">{order.paymentMethod === 'orange' ? 'Orange Money 🟠' : 'MTN Money 🟡'}</strong></span>
                  </div>
                  <p className="text-[11px] text-slate-300 font-medium">{order.date}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {order.driveFileUrl ? (
                    <a
                      href={order.driveFileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2.5 rounded-xl bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                      title="Ouvrir dans Google Drive"
                    >
                      <FolderGoogle className="w-4 h-4 text-emerald-400" />
                      <span className="hidden sm:inline">Drive</span>
                    </a>
                  ) : null}

                  <button
                    onClick={() => onSelectOrder(order)}
                    className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-extrabold transition-all flex items-center gap-1 shadow-sm"
                  >
                    <span>Voir le Reçu</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
