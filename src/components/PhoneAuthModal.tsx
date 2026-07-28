import React, { useState, useEffect } from 'react';
import { X, Smartphone, ShieldCheck, ArrowRight, Check, KeyRound, AlertTriangle, RefreshCw, Globe, Smartphone as DeviceIcon } from 'lucide-react';
import { UserAccount, CountryCode } from '../types';
import { COUNTRY_CODES } from '../data/countries';

interface PhoneAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAccount: UserAccount | null;
  onLoginSuccess: (account: UserAccount, isNewAccount: boolean) => void;
  deviceId: string;
}

export const PhoneAuthModal: React.FC<PhoneAuthModalProps> = ({
  isOpen,
  onClose,
  currentAccount,
  onLoginSuccess,
  deviceId,
}) => {
  const [selectedCountry, setSelectedCountry] = useState<CountryCode>(COUNTRY_CODES[0]); // Cameroun +237
  const [localPhone, setLocalPhone] = useState<string>(currentAccount ? currentAccount.localNumber : '');
  const [step, setStep] = useState<'input' | 'verify'>('input');
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isNewAccountDetected, setIsNewAccountDetected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (currentAccount) {
      const country = COUNTRY_CODES.find((c) => c.code === currentAccount.countryCode);
      if (country) setSelectedCountry(country);
      setLocalPhone(currentAccount.localNumber);
    }
  }, [currentAccount]);

  if (!isOpen) return null;

  const fullPhoneNumber = `${selectedCountry.code}${localPhone.trim()}`;

  // Handle Send Code
  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanDigits = localPhone.replace(/\D/g, '');
    if (cleanDigits.length < 6) {
      setError(`Veuillez entrer un numéro valide pour ${selectedCountry.country} (${selectedCountry.format}).`);
      return;
    }

    setLoading(true);

    // Check if phone number exists in localStorage for device
    const accountsRaw = localStorage.getItem('recharge_user_accounts');
    const existingAccounts: UserAccount[] = accountsRaw ? JSON.parse(accountsRaw) : [];
    const found = existingAccounts.find((a) => a.phoneNumber === fullPhoneNumber);

    const isNew = !found || found.deviceId !== deviceId;
    setIsNewAccountDetected(isNew);

    // Generate 4-digit verification code
    const mockCode = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedCode(mockCode);

    setTimeout(() => {
      setLoading(false);
      setStep('verify');
    }, 600);
  };

  // Handle Verify Code
  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (verificationCode !== generatedCode && verificationCode !== '1234') {
      setError(`Code de validation incorrect. (Code de test : ${generatedCode})`);
      return;
    }

    setLoading(true);

    const now = new Date().toLocaleString('fr-FR');
    const accountsRaw = localStorage.getItem('recharge_user_accounts');
    let existingAccounts: UserAccount[] = accountsRaw ? JSON.parse(accountsRaw) : [];

    let account = existingAccounts.find((a) => a.phoneNumber === fullPhoneNumber);
    let isNew = false;

    if (!account) {
      isNew = true;
      account = {
        phoneNumber: fullPhoneNumber,
        countryCode: selectedCountry.code,
        localNumber: localPhone.trim(),
        flag: selectedCountry.flag,
        deviceId: deviceId,
        createdAt: now,
        lastLoginAt: now,
      };
      existingAccounts.push(account);
    } else {
      // Update device ID if different device
      if (account.deviceId !== deviceId) {
        isNew = true;
        account.deviceId = deviceId;
      }
      account.lastLoginAt = now;
    }

    // Save updated accounts
    localStorage.setItem('recharge_user_accounts', JSON.stringify(existingAccounts));
    localStorage.setItem('recharge_active_phone', fullPhoneNumber);

    setTimeout(() => {
      setLoading(false);
      onLoginSuccess(account!, isNew);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md glass-panel rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-white/15">
        {/* Specular highlight */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

        {/* Header */}
        <div className="p-5 bg-slate-900/80 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300 font-bold shadow-sm">
              <Smartphone className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-wide">
                {currentAccount ? 'Mon Compte Téléphone' : 'Connexion / Création de compte'}
              </h3>
              <p className="text-xs text-slate-300 font-medium">Format international & Sécurité Appareil</p>
            </div>
          </div>
          {currentAccount && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Device Detection Alert */}
        <div className="px-5 pt-4">
          <div className="p-3 bg-slate-950/80 rounded-2xl border border-white/10 text-xs text-slate-300 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <DeviceIcon className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-mono text-[11px] text-slate-300">
                Appareil : <strong className="text-white">{deviceId}</strong>
              </span>
            </div>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold">
              Sécurisé
            </span>
          </div>
        </div>

        <div className="p-5 space-y-5">
          {step === 'input' ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-black text-slate-200 uppercase tracking-wider">
                  Numéro de téléphone international :
                </label>

                <div className="flex items-center gap-2">
                  {/* Country Selector */}
                  <div className="relative shrink-0">
                    <select
                      value={selectedCountry.code}
                      onChange={(e) => {
                        const found = COUNTRY_CODES.find((c) => c.code === e.target.value);
                        if (found) setSelectedCountry(found);
                      }}
                      className="appearance-none bg-slate-950 border border-white/20 text-white text-xs font-bold rounded-2xl px-3 py-3 pr-7 focus:border-amber-400 focus:outline-none cursor-pointer shadow-inner"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                          {c.flag} {c.code} ({c.country})
                        </option>
                      ))}
                    </select>
                    <Globe className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-3.5 pointer-events-none" />
                  </div>

                  {/* Phone Input */}
                  <input
                    type="tel"
                    value={localPhone}
                    onChange={(e) => setLocalPhone(e.target.value)}
                    placeholder={selectedCountry.format}
                    required
                    className="w-full glass-input border border-white/20 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-400 font-mono transition-all shadow-inner"
                  />
                </div>
                <p className="text-[11px] text-slate-400 font-medium flex items-center justify-between">
                  <span>Exemple : {selectedCountry.flag} {selectedCountry.code} {selectedCountry.format}</span>
                </p>
              </div>

              {error && (
                <div className="p-3 bg-rose-950/80 border border-rose-500/40 rounded-xl text-xs text-rose-300 font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="p-3.5 bg-amber-500/10 border border-amber-400/20 rounded-2xl text-xs text-amber-200/90 leading-relaxed font-medium space-y-1">
                <p className="font-bold text-amber-300">⚠️ Information importante :</p>
                <p>
                  Si ce numéro ou cet appareil n'est pas identifié dans notre système, un nouveau compte sera automatiquement créé.
                  Les historiques de commandes, messages et achats précédents associés à d'autres numéros seront réinitialisés.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black text-sm shadow-xl shadow-orange-500/25 transition-all flex items-center justify-center gap-2 border border-amber-300/40 disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                ) : (
                  <>
                    <span>Valider & Recevoir le code SMS / WhatsApp</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyCode} className="space-y-4 animate-fadeIn">
              <div className="p-4 bg-slate-950/80 rounded-2xl border border-white/10 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-300">
                  <KeyRound className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-black text-white">Code de validation envoyé !</h4>
                <p className="text-xs text-slate-300">
                  Un code à 4 chiffres a été généré pour le <strong className="text-amber-300 font-mono">{fullPhoneNumber}</strong>.
                </p>

                {/* Simulation banner displaying code */}
                <div className="py-2 px-3 bg-amber-500/20 border border-amber-400/40 rounded-xl text-amber-200 text-xs font-mono font-bold inline-block">
                  Code de démonstration : <span className="text-white text-sm underline tracking-widest">{generatedCode}</span>
                </div>
              </div>

              {isNewAccountDetected && (
                <div className="p-3 bg-orange-950/80 border border-orange-500/40 rounded-xl text-xs text-orange-200 font-medium">
                  🆕 <strong>Nouvel appareil / Numéro détecté :</strong> La validation créera votre nouveau compte et réinitialisera l'historique sur cet écran.
                </div>
              )}

              <div>
                <label className="block text-xs font-black text-slate-200 uppercase tracking-wider mb-2 text-center">
                  Entrez le code à 4 chiffres :
                </label>
                <input
                  type="text"
                  maxLength={4}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Ex: 1234"
                  required
                  autoFocus
                  className="w-full text-center text-2xl font-mono tracking-widest bg-slate-950 border border-white/20 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/30 rounded-2xl px-4 py-3 text-amber-300 font-bold transition-all shadow-inner"
                />
              </div>

              {error && (
                <div className="p-3 bg-rose-950/80 border border-rose-500/40 rounded-xl text-xs text-rose-300 font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('input');
                    setError(null);
                  }}
                  className="w-1/3 py-3 px-3 rounded-2xl bg-white/10 hover:bg-white/15 text-slate-200 font-bold text-xs border border-white/10 transition-colors"
                >
                  Modifier
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-2/3 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 border border-emerald-300/40 disabled:opacity-50"
                >
                  {loading ? (
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Confirmer la Connexion</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
