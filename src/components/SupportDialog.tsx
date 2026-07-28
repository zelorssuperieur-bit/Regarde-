import React, { useState } from 'react';
import { Pack, Game, PaymentMethod, GoogleUser, Order } from '../types';
import { SUPPORT_AGENTS } from '../data/mockData';
import { MessageSquare, HardDrive as FolderGoogle, Copy, Check, ExternalLink, X, ShieldAlert, Sparkles, Send } from 'lucide-react';

interface SupportDialogProps {
  pack: Pack;
  game: Game;
  playerId: string;
  paymentMethod: PaymentMethod;
  customerPhone: string;
  googleUser: GoogleUser;
  onClose: () => void;
  onOrderCompleted: (order: Order, openDriveReceipt: boolean) => void;
}

export const SupportDialog: React.FC<SupportDialogProps> = ({
  pack,
  game,
  playerId,
  paymentMethod,
  customerPhone,
  googleUser,
  onClose,
  onOrderCompleted,
}) => {
  const [copied, setCopied] = useState(false);
  const [savingDrive, setSavingDrive] = useState(false);
  const [driveStatus, setDriveStatus] = useState<string | null>(null);

  const orderId = Math.floor(100000 + Math.random() * 900000).toString();
  const paymentMethodLabel = paymentMethod === 'orange' ? 'Orange Money 🟠' : 'MTN Mobile Money 🟡';

  // Exact message requested in Flutter code logic
  const defaultMessage = `Bonjour, je veux acheter ${pack.name} pour le jeu ${game.name} (ID: ${playerId || 'Non renseigné'}). Mode de paiement: ${paymentMethodLabel}. Commande #${orderId}`;

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(defaultMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const createOrderObject = (): Order => {
    return {
      id: orderId,
      gameId: game.id,
      gameName: game.name,
      packName: pack.name,
      priceFcfa: pack.priceFcfa,
      playerId: playerId || '2847193812',
      customerPhone: customerPhone || '',
      paymentMethod: paymentMethod,
      date: new Date().toLocaleString('fr-FR'),
      status: 'en_attente',
      supportContacted: true,
    };
  };

  const handleLaunchSupport = async (whatsappUrl: string, agentName: string) => {
    const finalUrl = `${whatsappUrl}?text=${encodeURIComponent(defaultMessage)}`;
    
    const newOrder = createOrderObject();

    // Auto save receipt to Google Drive and auto sync to Google Sheets if connected
    if (googleUser.authenticated) {
      try {
        setSavingDrive(true);
        // 1. Upload to Google Drive
        const res = await fetch('/api/drive/upload-receipt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: newOrder.id,
            gameName: newOrder.gameName,
            packName: newOrder.packName,
            price: `${newOrder.priceFcfa} FCFA`,
            playerId: newOrder.playerId,
            paymentMethod: newOrder.paymentMethod,
            customerPhone: newOrder.customerPhone,
            date: newOrder.date,
          }),
        });
        const data = await res.json();
        if (data.success && data.webViewLink) {
          newOrder.driveFileUrl = data.webViewLink;
          newOrder.driveFileName = data.fileName;
        }

        // 2. Append order row to Google Sheets
        await fetch('/api/sheets/sync-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: newOrder.id,
            gameName: newOrder.gameName,
            packName: newOrder.packName,
            price: `${newOrder.priceFcfa} FCFA`,
            playerId: newOrder.playerId,
            paymentMethod: newOrder.paymentMethod,
            customerPhone: newOrder.customerPhone,
            date: newOrder.date,
            driveReceiptUrl: newOrder.driveFileUrl || '',
            status: 'En attente Support WhatsApp',
          }),
        });
      } catch (err) {
        console.error('Failed to auto-upload to Drive or Google Sheets:', err);
      } finally {
        setSavingDrive(false);
      }
    }

    // Pass order to parent state
    onOrderCompleted(newOrder, true);

    // Open WhatsApp URL in new window/tab
    window.open(finalUrl, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md glass-panel rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-white/15">
        {/* Specular top highlight */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

        {/* Header */}
        <div className="p-5 bg-slate-900/80 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-base shadow-sm">
              💬
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-wide">Choisir un support</h3>
              <p className="text-xs text-slate-300 font-medium">Assistance WhatsApp 24/7 Recharge</p>
            </div>
          </div>
          <button
            id="close-support-dialog-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dialog Content */}
        <div className="p-5 space-y-4">
          {/* Order Summary Box */}
          <div className="bg-slate-950/70 p-4 rounded-2xl border border-white/10 text-xs space-y-2 shadow-inner">
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-medium">Pack sélectionné :</span>
              <span className="font-black text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/20">{pack.name}</span>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-medium">Mode de paiement :</span>
              <span className="font-bold text-white">{paymentMethodLabel}</span>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span className="font-medium">ID Joueur / UID :</span>
              <span className="font-mono text-emerald-300 font-bold bg-emerald-950/80 px-2.5 py-0.5 rounded-lg border border-emerald-500/30">{playerId || 'Non renseigné'}</span>
            </div>
          </div>

          {/* Message Preview Box */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-200 font-bold">
              <span>Message pré-rempli :</span>
              <button
                type="button"
                id="copy-support-msg-btn"
                onClick={handleCopyMessage}
                className="text-amber-300 hover:text-amber-200 flex items-center gap-1 font-bold transition-colors bg-white/5 px-2.5 py-1 rounded-lg border border-white/10"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copié !' : 'Copier le message'}</span>
              </button>
            </div>
            <div className="p-3 bg-slate-950/90 rounded-xl border border-white/10 text-slate-200 text-xs font-mono leading-relaxed select-all shadow-inner">
              "{defaultMessage}"
            </div>
          </div>

          {/* WhatsApp Support Buttons */}
          <div className="space-y-2.5 pt-2">
            <label className="block text-[11px] font-black text-slate-200 uppercase tracking-wider">
              Cliquez sur un agent pour ouvrir WhatsApp :
            </label>

            {/* Support WhatsApp 1 */}
            <button
              id="support-whatsapp-1-btn"
              onClick={() => handleLaunchSupport(SUPPORT_AGENTS[0].whatsappUrlTemplate, SUPPORT_AGENTS[0].name)}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-extrabold text-sm shadow-xl shadow-emerald-600/25 border border-emerald-400/30 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-950/50 border border-white/20 flex items-center justify-center font-bold text-lg">
                  1️⃣
                </div>
                <div className="text-left">
                  <p className="font-extrabold">{SUPPORT_AGENTS[0].name}</p>
                  <p className="text-[11px] text-emerald-100 font-medium">{SUPPORT_AGENTS[0].phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950/40 px-3 py-1.5 rounded-xl text-xs font-bold border border-white/10">
                <span>Ouvrir</span>
                <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            {/* Support WhatsApp 2 */}
            <button
              id="support-whatsapp-2-btn"
              onClick={() => handleLaunchSupport(SUPPORT_AGENTS[1].whatsappUrlTemplate, SUPPORT_AGENTS[1].name)}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-extrabold text-sm shadow-xl shadow-teal-600/25 border border-teal-400/30 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-950/50 border border-white/20 flex items-center justify-center font-bold text-lg">
                  2️⃣
                </div>
                <div className="text-left">
                  <p className="font-extrabold">{SUPPORT_AGENTS[1].name}</p>
                  <p className="text-[11px] text-teal-100 font-medium">{SUPPORT_AGENTS[1].phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-slate-950/40 px-3 py-1.5 rounded-xl text-xs font-bold border border-white/10">
                <span>Ouvrir</span>
                <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          </div>

          {/* Google Drive Status Notice */}
          <div className="pt-2 border-t border-white/10">
            {googleUser.authenticated ? (
              <div className="flex items-center justify-between text-xs text-emerald-300 bg-emerald-950/60 p-3 rounded-2xl border border-emerald-500/40">
                <div className="flex items-center gap-2">
                  <FolderGoogle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-medium">Reçu sauvegardé automatiquement sur votre Google Drive 📁</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between text-xs text-slate-200 bg-slate-950/80 p-3 rounded-2xl border border-white/10">
                <div className="flex items-center gap-2">
                  <FolderGoogle className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="font-medium">Sauvegarder les reçus sur Google Drive ?</span>
                </div>
                <a
                  href="/api/auth/google/login"
                  className="text-xs text-blue-400 hover:text-blue-300 font-bold bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/30 transition-colors"
                >
                  Lier
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
