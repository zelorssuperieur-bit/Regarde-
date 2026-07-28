import React, { useState, useEffect } from 'react';
import { X, Download, Share, PlusSquare, Smartphone, Check, Sparkles, ArrowRight, ShieldCheck, Monitor } from 'lucide-react';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({ isOpen, onClose }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState<boolean>(false);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [installedSuccess, setInstalledSuccess] = useState<boolean>(false);

  useEffect(() => {
    // Check if running in standalone (already installed as PWA)
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
    setIsStandalone(isStandaloneMode);

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(ios);

    // Capture beforeinstallprompt
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleNativeInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setInstalledSuccess(true);
        setTimeout(() => {
          onClose();
        }, 2000);
      }
      setDeferredPrompt(null);
    } else {
      setInstalledSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg glass-panel rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-amber-400/30">
        {/* Top gradient highlight */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400" />

        {/* Header */}
        <div className="p-5 bg-slate-900/90 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 p-0.5 shadow-md shadow-orange-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-amber-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white tracking-wide">
                  Ajouter à l'Écran d'Accueil
                </h3>
                <span className="text-[10px] bg-amber-500/25 text-amber-300 border border-amber-400/40 px-2 py-0.5 rounded-md font-black uppercase">
                  Obligatoire 📲
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">Installation rapide de l'application Recharge</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {installedSuccess ? (
            <div className="text-center py-6 space-y-3 animate-fadeIn">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
                <Check className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-black text-white">Application installée avec succès ! 🎉</h4>
              <p className="text-xs text-slate-300">
                Vous pouvez maintenant retrouver <strong>Recharge</strong> directement sur l'écran d'accueil de votre téléphone.
              </p>
            </div>
          ) : isStandalone ? (
            <div className="p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-2xl text-center space-y-2">
              <Check className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="text-sm font-bold text-white">Application déjà installée !</p>
              <p className="text-xs text-slate-300">
                Vous profitez actuellement de l'expérience native sur votre écran d'accueil.
              </p>
            </div>
          ) : (
            <>
              {/* Feature Highlights */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/10 space-y-1">
                  <Sparkles className="w-5 h-5 text-amber-400 mx-auto" />
                  <p className="text-[11px] font-bold text-white">Accès Instantané</p>
                  <p className="text-[9px] text-slate-400">En 1 clic sans navigateur</p>
                </div>
                <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/10 space-y-1">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 mx-auto" />
                  <p className="text-[11px] font-bold text-white">Mode Sécurisé</p>
                  <p className="text-[9px] text-slate-400">Connexion automatique</p>
                </div>
                <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/10 space-y-1">
                  <Monitor className="w-5 h-5 text-blue-400 mx-auto" />
                  <p className="text-[11px] font-bold text-white">Plein Écran</p>
                  <p className="text-[9px] text-slate-400">Interface 100% fluide</p>
                </div>
              </div>

              {/* Installation Guide for iOS or Android */}
              {isIOS ? (
                <div className="p-4 bg-slate-950/80 rounded-2xl border border-amber-400/30 space-y-3">
                  <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <span>Instructions pour iPhone / iPad (Safari) :</span>
                  </h4>
                  <ol className="space-y-2.5 text-xs text-slate-200">
                    <li className="flex items-start gap-2.5 bg-slate-900/80 p-2.5 rounded-xl border border-white/10">
                      <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center shrink-0 text-xs">
                        1
                      </div>
                      <p className="leading-relaxed">
                        Appuyez sur le bouton <strong>Partager</strong> <Share className="w-4 h-4 inline text-blue-400" /> en bas de votre écran.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5 bg-slate-900/80 p-2.5 rounded-xl border border-white/10">
                      <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center shrink-0 text-xs">
                        2
                      </div>
                      <p className="leading-relaxed">
                        Faites défiler vers le bas et sélectionnez <strong>Sur l'écran d'accueil</strong> <PlusSquare className="w-4 h-4 inline text-amber-400" />.
                      </p>
                    </li>
                    <li className="flex items-start gap-2.5 bg-slate-900/80 p-2.5 rounded-xl border border-white/10">
                      <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center shrink-0 text-xs">
                        3
                      </div>
                      <p className="leading-relaxed">
                        Appuyez sur <strong>Ajouter</strong> en haut à droite.
                      </p>
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-4 bg-slate-950/80 rounded-2xl border border-white/10 space-y-2 text-xs text-slate-300">
                    <p className="font-bold text-white">Instructions pour Android / PC (Chrome) :</p>
                    <p>
                      Cliquez sur le bouton ci-dessous ou ouvrez le menu de votre navigateur (⋮) puis sélectionnez <strong>"Installer l'application"</strong> ou <strong>"Ajouter à l'écran d'accueil"</strong>.
                    </p>
                  </div>

                  <button
                    id="pwa-install-action-btn"
                    onClick={handleNativeInstall}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black text-sm shadow-xl shadow-orange-500/25 transition-all flex items-center justify-center gap-2 border border-amber-300/40"
                  >
                    <Download className="w-5 h-5 text-slate-950" />
                    <span>Installer sur mon écran d'accueil 📲</span>
                  </button>
                </div>
              )}

              <div className="pt-2 text-center">
                <button
                  onClick={onClose}
                  className="text-xs text-slate-400 hover:text-slate-200 underline font-medium"
                >
                  Continuer dans le navigateur pour l'instant
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
