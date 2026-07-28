import React, { useState } from 'react';
import { Order, GoogleUser } from '../types';
import { FileText, Download, HardDrive as FolderGoogle, CheckCircle2, ExternalLink, X, Send, Sparkles, Loader2, AlertCircle } from 'lucide-react';

interface ReceiptModalProps {
  order: Order;
  googleUser: GoogleUser;
  onClose: () => void;
  onUpdateOrder: (updatedOrder: Order) => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  googleUser,
  onClose,
  onUpdateOrder,
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleDownloadTxt = () => {
    const text = `================================================
          RECHARGE - REÇU DE RECHARGE
================================================
Numéro de Commande : #${order.id}
Date               : ${order.date}

--- DÉTAILS DE LA COMMANDE ---
Jeu                : ${order.gameName}
Pack Choisis       : ${order.packName}
Montant            : ${order.priceFcfa.toLocaleString('fr-FR')} FCFA
ID Joueur / UID    : ${order.playerId}
Mode de Paiement   : ${order.paymentMethod === 'orange' ? 'Orange Money 🟠' : 'MTN Mobile Money 🟡'}
Téléphone Client   : ${order.customerPhone || 'N/A'}

--- STATUT DE LA TRANSACTION ---
Statut             : En attente de confirmation via WhatsApp
Support WhatsApp 1 : +237 657 10 86 85
Support WhatsApp 2 : +237 697 58 49 08

Merci d'avoir choisi Recharge !
================================================`;

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Recu_Recharge_${order.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveToDrive = async () => {
    if (!googleUser.authenticated) {
      window.location.href = '/api/auth/google/login';
      return;
    }

    try {
      setUploading(true);
      setUploadError(null);

      const res = await fetch('/api/drive/upload-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          gameName: order.gameName,
          packName: order.packName,
          price: `${order.priceFcfa} FCFA`,
          playerId: order.playerId,
          paymentMethod: order.paymentMethod,
          customerPhone: order.customerPhone,
          date: order.date,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const updated = {
          ...order,
          driveFileUrl: data.webViewLink,
          driveFileName: data.fileName,
        };
        onUpdateOrder(updated);
      } else {
        setUploadError(data.message || 'Erreur lors de la sauvegarde sur Google Drive.');
      }
    } catch (err: any) {
      setUploadError(err.message || 'Impossible de se connecter au serveur.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg glass-panel rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-white/15">
        {/* Specular top highlight */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

        {/* Header */}
        <div className="p-5 bg-slate-900/80 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 font-bold text-base shadow-sm">
              📄
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-wide">Reçu de Commande #{order.id}</h3>
              <p className="text-xs text-slate-300 font-medium">{order.date}</p>
            </div>
          </div>
          <button
            id="close-receipt-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {/* Printable Receipt Paper Card */}
          <div className="bg-slate-950/90 p-5 rounded-2xl border border-white/15 font-mono text-xs space-y-3.5 relative overflow-hidden shadow-inner">
            <div className="text-center pb-3 border-b border-white/10">
              <p className="text-sm font-black text-amber-300 tracking-wider">RECHARGE CAMEROUN 🇨🇲</p>
              <p className="text-[11px] text-slate-300 font-sans font-medium">Reçu Officiel de Recharge Diamant</p>
            </div>

            <div className="space-y-2 text-slate-200">
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Article :</span>
                <span className="font-bold text-white bg-white/5 px-2 py-0.5 rounded border border-white/10">{order.packName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Jeu :</span>
                <span className="font-semibold text-white">{order.gameName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">ID Joueur / UID :</span>
                <span className="font-bold text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">{order.playerId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-300">Mode Paiement :</span>
                <span className="font-medium text-white">{order.paymentMethod === 'orange' ? 'Orange Money 🟠' : 'MTN Mobile Money 🟡'}</span>
              </div>
              <div className="flex justify-between items-center pt-2.5 border-t border-white/10 font-black text-sm text-amber-300">
                <span>Total Payé :</span>
                <span className="bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/30">{order.priceFcfa.toLocaleString('fr-FR')} FCFA</span>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 text-[11px] text-slate-300 font-sans text-center font-medium">
              Statut : En attente de livraison automatique via WhatsApp
            </div>
          </div>

          {/* Drive status */}
          {order.driveFileUrl ? (
            <div className="p-3.5 bg-emerald-950/70 border border-emerald-500/40 rounded-2xl flex items-center justify-between text-xs text-emerald-300 shadow-md">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <p className="font-extrabold text-white">Sauvegardé sur Google Drive</p>
                  <p className="text-[11px] text-emerald-200">{order.driveFileName || 'Recu_Recharge.txt'}</p>
                </div>
              </div>
              <a
                id="view-drive-file-link"
                href={order.driveFileUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-300 font-extrabold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <span>Voir sur Drive</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                id="save-receipt-to-drive-btn"
                onClick={handleSaveToDrive}
                disabled={uploading}
                className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-2 border border-blue-400/30 disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Enregistrement en cours sur Drive...</span>
                  </>
                ) : (
                  <>
                    <FolderGoogle className="w-4.5 h-4.5 text-blue-200" />
                    <span>Enregistrer le reçu sur Google Drive 📁</span>
                  </>
                )}
              </button>
              {uploadError && (
                <p className="text-xs text-rose-300 font-medium flex items-center gap-1.5 bg-rose-950/50 p-2 rounded-xl border border-rose-500/30">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" /> {uploadError}
                </p>
              )}
            </div>
          )}

          {/* Download TXT Button */}
          <button
            id="download-receipt-txt-btn"
            onClick={handleDownloadTxt}
            className="w-full py-2.5 px-4 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-white/10 transition-colors"
          >
            <Download className="w-4 h-4 text-amber-400" />
            <span>Télécharger le reçu (.TXT)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
