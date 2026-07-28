import React, { useState, useEffect } from 'react';
import { GAMES, INITIAL_PACKS, SUPPORT_AGENTS } from './data/mockData';
import { Game, Pack, Order, PaymentMethod, GoogleUser, UserAccount } from './types';
import { Header } from './components/Header';
import { GameSelector } from './components/GameSelector';
import { PlayerIdForm } from './components/PlayerIdForm';
import { PacksList } from './components/PacksList';
import { PaiementModal } from './components/PaiementModal';
import { SupportDialog } from './components/SupportDialog';
import { ReceiptModal } from './components/ReceiptModal';
import { OrderHistoryModal } from './components/OrderHistoryModal';
import { GoogleDriveManager } from './components/GoogleDriveManager';
import { PhoneAuthModal } from './components/PhoneAuthModal';
import { PwaInstallModal } from './components/PwaInstallModal';
import { PwaBanner } from './components/PwaBanner';
import { ShieldCheck, Flame, Smartphone, HelpCircle, Check, ArrowRight, HardDrive as FolderGoogle, Sparkles, User, RefreshCw } from 'lucide-react';

export default function App() {
  const [selectedGame, setSelectedGame] = useState<Game>(GAMES[0]); // Default: Free Fire
  const [playerId, setPlayerId] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');

  const [selectedPack, setSelectedPack] = useState<Pack | null>(null);
  const [chosenPaymentMethod, setChosenPaymentMethod] = useState<PaymentMethod>('orange');

  // Device ID Management
  const [deviceId] = useState<string>(() => {
    try {
      let id = localStorage.getItem('recharge_device_id');
      if (!id) {
        id = 'dev_' + Math.random().toString(36).substring(2, 10);
        localStorage.setItem('recharge_device_id', id);
      }
      return id;
    } catch (e) {
      return 'dev_unknown';
    }
  });

  // User Phone Account Management
  const [currentAccount, setCurrentAccount] = useState<UserAccount | null>(() => {
    try {
      const activePhone = localStorage.getItem('recharge_active_phone');
      if (!activePhone) return null;
      const accountsRaw = localStorage.getItem('recharge_user_accounts');
      const accounts: UserAccount[] = accountsRaw ? JSON.parse(accountsRaw) : [];
      return accounts.find((a) => a.phoneNumber === activePhone) || null;
    } catch (e) {
      return null;
    }
  });

  // Modals state
  const [showPaiementModal, setShowPaiementModal] = useState<boolean>(false);
  const [showSupportDialog, setShowSupportDialog] = useState<boolean>(false);
  const [showReceiptModal, setShowReceiptModal] = useState<boolean>(false);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);
  const [showDriveManager, setShowDriveManager] = useState<boolean>(false);
  const [showPhoneAuthModal, setShowPhoneAuthModal] = useState<boolean>(false);
  const [showPwaModal, setShowPwaModal] = useState<boolean>(false);
  const [showPwaBanner, setShowPwaBanner] = useState<boolean>(() => {
    return !localStorage.getItem('recharge_pwa_banner_dismissed');
  });

  // Active or selected order for receipt viewing
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  // All Saved Orders in LocalStorage
  const [allOrders, setAllOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem('final_shop_orders');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Google OAuth User
  const [googleUser, setGoogleUser] = useState<GoogleUser>({ authenticated: false });
  const [authNotification, setAuthNotification] = useState<string | null>(null);

  // Filter orders by active user phone number (isolate history per phone number)
  const orders = currentAccount
    ? allOrders.filter((o) => o.customerPhone && o.customerPhone.includes(currentAccount.localNumber))
    : allOrders;

  // On mount: Open phone auth modal if no account is set
  useEffect(() => {
    if (!currentAccount) {
      setShowPhoneAuthModal(true);
    } else if (currentAccount.localNumber) {
      setCustomerPhone(currentAccount.localNumber);
    }
  }, [currentAccount]);

  // Fetch Google Auth Status
  const fetchAuthStatus = async () => {
    try {
      const res = await fetch('/api/auth/google/status');
      const data = await res.json();
      setGoogleUser(data);
    } catch (err) {
      console.error('Failed to fetch Google auth status:', err);
    }
  };

  useEffect(() => {
    fetchAuthStatus();

    // Check query params for OAuth result
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('auth') === 'success') {
      setAuthNotification('Compte Google Drive connecté avec succès ! 📁');
      window.history.replaceState({}, document.title, window.location.pathname);
      setTimeout(() => setAuthNotification(null), 5000);
    }
  }, []);

  // Save allOrders to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('final_shop_orders', JSON.stringify(allOrders));
    } catch (e) {
      console.error('Failed to save orders to localStorage:', e);
    }
  }, [allOrders]);

  // Handle Login Success from PhoneAuthModal
  const handleLoginSuccess = (account: UserAccount, isNewAccount: boolean) => {
    setCurrentAccount(account);
    setCustomerPhone(account.localNumber);

    if (isNewAccount) {
      setAuthNotification(
        `Nouveau compte créé (${account.phoneNumber}) ! L'historique des messages et commandes sur cet appareil a été réinitialisé.`
      );
    } else {
      setAuthNotification(`Bon retour ! Connecté sous le compte ${account.phoneNumber}.`);
    }

    setTimeout(() => setAuthNotification(null), 6000);
  };

  // Handle selecting a pack (from PacksList)
  const handleSelectPack = (pack: Pack) => {
    if (!currentAccount) {
      setShowPhoneAuthModal(true);
      return;
    }
    setSelectedPack(pack);
    setShowPaiementModal(true);
  };

  // Confirm payment method in PaiementModal
  const handleConfirmPaymentMethod = (method: PaymentMethod) => {
    setChosenPaymentMethod(method);
    setShowPaiementModal(false);
    setShowSupportDialog(true);
  };

  // Complete Order from SupportDialog
  const handleOrderCompleted = (newOrder: Order, openReceipt: boolean) => {
    const updatedOrder = {
      ...newOrder,
      customerPhone: newOrder.customerPhone || currentAccount?.phoneNumber,
    };
    setAllOrders((prev) => [updatedOrder, ...prev]);
    setActiveOrder(updatedOrder);
    setShowSupportDialog(false);
    if (openReceipt) {
      setShowReceiptModal(true);
    }
  };

  // Update order (e.g. after Google Drive receipt upload)
  const handleUpdateOrder = (updatedOrder: Order) => {
    setAllOrders((prev) => prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o)));
    setActiveOrder(updatedOrder);
  };

  const currentPacks = INITIAL_PACKS[selectedGame.id] || INITIAL_PACKS['free-fire'];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Obligatory PWA Banner */}
      {showPwaBanner && (
        <PwaBanner
          onOpenInstallModal={() => setShowPwaModal(true)}
          onDismiss={() => {
            setShowPwaBanner(false);
            localStorage.setItem('recharge_pwa_banner_dismissed', 'true');
          }}
        />
      )}

      {/* Header */}
      <Header
        googleUser={googleUser}
        userAccount={currentAccount}
        onOpenDriveManager={() => setShowDriveManager(true)}
        onOpenOrderHistory={() => setShowHistoryModal(true)}
        onOpenPhoneAuthModal={() => setShowPhoneAuthModal(true)}
        onOpenPwaModal={() => setShowPwaModal(true)}
        orderCount={orders.length}
      />

      {/* Auth Notification Banner */}
      {authNotification && (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-black py-3 px-4 text-center flex items-center justify-center gap-2 animate-fadeIn shadow-md">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{authNotification}</span>
        </div>
      )}

      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 pt-8 pb-6 border-b border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-orange-950/60 via-slate-900 to-amber-950/50 p-6 sm:p-8 rounded-3xl border border-orange-500/20 shadow-2xl relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-bold">
                <Flame className="w-4 h-4 text-orange-500 animate-pulse" />
                <span>Super Deals Free Fire 2026 🇨🇲</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                Achetez vos Diamants <span className="text-amber-400">Free Fire</span> & Pass Instantanément
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Paiement ultra-sécurisé par <strong className="text-orange-400">Orange Money 🟠</strong> et <strong className="text-yellow-400">MTN Mobile Money 🟡</strong>. Validation directe avec notre assistance WhatsApp 24/7 et enregistrement automatique des reçus sur <strong className="text-blue-400">Google Drive 📁</strong>.
              </p>

              {/* Badges */}
              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400">
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <ShieldCheck className="w-4 h-4" /> Account Sécurisé : {currentAccount ? currentAccount.phoneNumber : 'Paiement Valide'}
                </span>
                <span className="flex items-center gap-1.5 text-orange-400 font-bold">
                  <Smartphone className="w-4 h-4" /> Orange & MTN MoMo
                </span>
                <span className="flex items-center gap-1.5 text-blue-400 font-bold">
                  <FolderGoogle className="w-4 h-4" /> Reçus Google Drive
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step 1: Game Selector */}
        <GameSelector
          games={GAMES}
          selectedGame={selectedGame}
          onSelectGame={(game) => {
            setSelectedGame(game);
          }}
        />

        {/* Step 2: Player ID Input */}
        <PlayerIdForm
          game={selectedGame}
          playerId={playerId}
          setPlayerId={setPlayerId}
          customerPhone={customerPhone}
          setCustomerPhone={setCustomerPhone}
        />

        {/* Step 3: Packs List */}
        <PacksList
          game={selectedGame}
          packs={currentPacks}
          onSelectPack={handleSelectPack}
          playerId={playerId}
        />

        {/* Payment USSD Guide Footer Section */}
        <section className="mt-12 bg-slate-900/60 p-6 rounded-3xl border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-white">Guide de Paiement Mobile Money au Cameroun</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Orange Money Guide */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-orange-500/20 space-y-2">
              <div className="flex items-center justify-between font-bold text-orange-400 text-sm">
                <span>Orange Money Cameroun 🟠</span>
                <span className="bg-orange-500/20 px-2 py-0.5 rounded text-xs">USSD #150#</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                1. Composez <strong>#150#</strong> sur votre téléphone.<br />
                2. Choisissez l'option transfert d'argent.<br />
                3. Entrez le numéro de l'agent fourni par notre Support WhatsApp.<br />
                4. Entrez le montant exact et validez avec votre code secret.<br />
                5. Envoyez la capture ou la référence du SMS sur WhatsApp.
              </p>
            </div>

            {/* MTN MoMo Guide */}
            <div className="p-4 bg-slate-950 rounded-2xl border border-yellow-500/20 space-y-2">
              <div className="flex items-center justify-between font-bold text-yellow-400 text-sm">
                <span>MTN Mobile Money 🟡</span>
                <span className="bg-yellow-500/20 px-2 py-0.5 rounded text-xs">USSD *126#</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                1. Composez <strong>*126#</strong> sur votre téléphone.<br />
                2. Sélectionnez transfert d'argent.<br />
                3. Entrez le numéro du Support WhatsApp MTN.<br />
                4. Indiquez le montant du pack et confirmez le PIN.<br />
                5. Partagez le SMS de confirmation avec l'agent.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-slate-950 border-t border-slate-900 py-8 text-center text-xs text-slate-500 space-y-2">
        <p className="font-bold text-slate-400">Recharge Cameroun — Boutique de Recharges Gaming & Diamants</p>
        <p>© 2026 Recharge. Tous droits réservés. Service client disponible 7j/7 par WhatsApp.</p>
      </footer>

      {/* MODALS */}
      {showPhoneAuthModal && (
        <PhoneAuthModal
          isOpen={showPhoneAuthModal}
          onClose={() => setShowPhoneAuthModal(false)}
          currentAccount={currentAccount}
          onLoginSuccess={handleLoginSuccess}
          deviceId={deviceId}
        />
      )}

      {showPwaModal && (
        <PwaInstallModal
          isOpen={showPwaModal}
          onClose={() => setShowPwaModal(false)}
        />
      )}

      {showPaiementModal && selectedPack && (
        <PaiementModal
          pack={selectedPack}
          game={selectedGame}
          playerId={playerId}
          customerPhone={customerPhone}
          onClose={() => setShowPaiementModal(false)}
          onConfirmPayment={handleConfirmPaymentMethod}
        />
      )}

      {showSupportDialog && selectedPack && (
        <SupportDialog
          pack={selectedPack}
          game={selectedGame}
          playerId={playerId}
          paymentMethod={chosenPaymentMethod}
          customerPhone={customerPhone}
          googleUser={googleUser}
          onClose={() => setShowSupportDialog(false)}
          onOrderCompleted={handleOrderCompleted}
        />
      )}

      {showReceiptModal && activeOrder && (
        <ReceiptModal
          order={activeOrder}
          googleUser={googleUser}
          onClose={() => setShowReceiptModal(false)}
          onUpdateOrder={handleUpdateOrder}
        />
      )}

      {showHistoryModal && (
        <OrderHistoryModal
          orders={orders}
          googleUser={googleUser}
          onClose={() => setShowHistoryModal(false)}
          onSelectOrder={(order) => {
            setActiveOrder(order);
            setShowHistoryModal(false);
            setShowReceiptModal(true);
          }}
        />
      )}

      {showDriveManager && (
        <GoogleDriveManager
          googleUser={googleUser}
          onClose={() => setShowDriveManager(false)}
          onRefreshAuth={fetchAuthStatus}
        />
      )}
    </div>
  );
}

