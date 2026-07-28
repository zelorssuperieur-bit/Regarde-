import React, { useState, useEffect } from 'react';
import { GoogleUser, DriveReceiptFile, Order } from '../types';
import {
  HardDrive as FolderGoogle,
  Table,
  FileText,
  Users,
  RefreshCw,
  LogOut,
  ExternalLink,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Send,
  Plus,
  UserPlus,
  BookOpen,
  PhoneCall,
  Sparkles
} from 'lucide-react';

interface GoogleDriveManagerProps {
  googleUser: GoogleUser;
  orders?: Order[];
  onClose: () => void;
  onRefreshAuth: () => void;
}

export const GoogleDriveManager: React.FC<GoogleDriveManagerProps> = ({
  googleUser,
  orders = [],
  onClose,
  onRefreshAuth,
}) => {
  const [activeTab, setActiveTab] = useState<'sheets' | 'docs' | 'contacts' | 'drive'>('sheets');

  // Drive Receipts state
  const [files, setFiles] = useState<DriveReceiptFile[]>([]);
  const [loadingDrive, setLoadingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  // Google Sheets state
  const [sheetStatus, setSheetStatus] = useState<{
    spreadsheetId?: string;
    webViewLink?: string;
  } | null>(null);
  const [sheetRows, setSheetRows] = useState<string[][]>([]);
  const [loadingSheets, setLoadingSheets] = useState(false);
  const [sheetsError, setSheetsError] = useState<string | null>(null);
  const [syncingSheets, setSyncingSheets] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Google Docs state
  const [docsList, setDocsList] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [docsError, setDocsError] = useState<string | null>(null);
  const [creatingDocForOrderId, setCreatingDocForOrderId] = useState<string | null>(null);
  const [docSuccessMessage, setDocSuccessMessage] = useState<string | null>(null);

  // Google Contacts state
  const [contactsList, setContactsList] = useState<any[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [contactsError, setContactsError] = useState<string | null>(null);
  const [addingContact, setAddingContact] = useState(false);
  const [contactForm, setContactForm] = useState({ givenName: '', familyName: 'Recharge Client', phoneNumber: '', note: '' });
  const [contactSuccessMsg, setContactSuccessMsg] = useState<string | null>(null);

  const fetchReceipts = async () => {
    if (!googleUser.authenticated) return;
    try {
      setLoadingDrive(true);
      setDriveError(null);
      const res = await fetch('/api/drive/list-receipts');
      const data = await res.json();
      if (res.ok) {
        setFiles(data.files || []);
      } else {
        setDriveError(data.error || 'Impossible de récupérer les fichiers.');
      }
    } catch (err: any) {
      setDriveError(err.message || 'Erreur réseau.');
    } finally {
      setLoadingDrive(false);
    }
  };

  const fetchSheetData = async () => {
    if (!googleUser.authenticated) return;
    try {
      setLoadingSheets(true);
      setSheetsError(null);

      const statusRes = await fetch('/api/sheets/status-or-create');
      const statusData = await statusRes.json();
      if (statusRes.ok && statusData.success) {
        setSheetStatus({
          spreadsheetId: statusData.spreadsheetId,
          webViewLink: statusData.webViewLink,
        });

        const rowsRes = await fetch('/api/sheets/list-rows');
        const rowsData = await rowsRes.json();
        if (rowsRes.ok && rowsData.success) {
          setSheetRows(rowsData.rows || []);
        }
      } else {
        setSheetsError(statusData.message || 'Erreur de connexion à Google Sheets.');
      }
    } catch (err: any) {
      setSheetsError(err.message || 'Erreur réseau lors de la lecture de Google Sheets.');
    } finally {
      setLoadingSheets(false);
    }
  };

  const fetchDocsData = async () => {
    if (!googleUser.authenticated) return;
    try {
      setLoadingDocs(true);
      setDocsError(null);
      const res = await fetch('/api/docs/list-receipts');
      const data = await res.json();
      if (res.ok && data.success) {
        setDocsList(data.documents || []);
      } else {
        setDocsError(data.message || 'Impossible de charger les documents Google Docs.');
      }
    } catch (err: any) {
      setDocsError(err.message || 'Erreur lors du chargement de Google Docs.');
    } finally {
      setLoadingDocs(false);
    }
  };

  const fetchContactsData = async () => {
    if (!googleUser.authenticated) return;
    try {
      setLoadingContacts(true);
      setContactsError(null);
      const res = await fetch('/api/contacts/list');
      const data = await res.json();
      if (res.ok && data.success) {
        setContactsList(data.contacts || []);
      } else {
        setContactsError(data.message || 'Impossible de charger vos contacts Google.');
      }
    } catch (err: any) {
      setContactsError(err.message || 'Erreur lors de la lecture des contacts Google.');
    } finally {
      setLoadingContacts(false);
    }
  };

  useEffect(() => {
    if (googleUser.authenticated) {
      if (activeTab === 'sheets') fetchSheetData();
      else if (activeTab === 'docs') fetchDocsData();
      else if (activeTab === 'contacts') fetchContactsData();
      else if (activeTab === 'drive') fetchReceipts();
    }
  }, [googleUser.authenticated, activeTab]);

  const handleSyncAllOrders = async () => {
    if (!googleUser.authenticated || orders.length === 0) return;
    try {
      setSyncingSheets(true);
      setSyncMessage(null);
      setSheetsError(null);

      const res = await fetch('/api/sheets/sync-all-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orders }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSyncMessage(data.message);
        fetchSheetData();
      } else {
        setSheetsError(data.message || 'Échec de la synchronisation.');
      }
    } catch (err: any) {
      setSheetsError(err.message || 'Erreur lors de la synchronisation.');
    } finally {
      setSyncingSheets(false);
    }
  };

  const handleCreateDocForOrder = async (order: Order) => {
    try {
      setCreatingDocForOrderId(order.id);
      setDocsError(null);
      setDocSuccessMessage(null);

      const res = await fetch('/api/docs/create-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          gameName: order.gameName,
          packName: order.packName,
          price: order.priceFcfa,
          playerId: order.playerId,
          paymentMethod: order.paymentMethod,
          customerPhone: order.customerPhone,
          date: order.date,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setDocSuccessMessage(`Facture Google Docs créée : ${data.title}`);
        fetchDocsData();
      } else {
        setDocsError(data.message || 'Échec de la création du document Google Docs.');
      }
    } catch (err: any) {
      setDocsError(err.message || 'Erreur réseau.');
    } finally {
      setCreatingDocForOrderId(null);
    }
  };

  const handleAddContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.givenName || !contactForm.phoneNumber) return;

    try {
      setAddingContact(true);
      setContactsError(null);
      setContactSuccessMsg(null);

      const res = await fetch('/api/contacts/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setContactSuccessMsg(data.message);
        setContactForm({ givenName: '', familyName: 'Recharge Client', phoneNumber: '', note: '' });
        fetchContactsData();
      } else {
        setContactsError(data.message || "Échec de l'ajout du contact.");
      }
    } catch (err: any) {
      setContactsError(err.message || "Erreur lors de l'ajout.");
    } finally {
      setAddingContact(false);
    }
  };

  const handleAddSupportContact = async () => {
    try {
      setAddingContact(true);
      setContactsError(null);
      setContactSuccessMsg(null);

      const res = await fetch('/api/contacts/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          givenName: 'Support Client',
          familyName: 'Recharge Cameroun 🇨🇲',
          phoneNumber: '+237657987685',
          note: 'Service Client Officiel Recharges Diamants Free Fire & PUBG',
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setContactSuccessMsg(data.message);
        fetchContactsData();
      } else {
        setContactsError(data.message || 'Erreur lors de l\'ajout du support.');
      }
    } catch (err: any) {
      setContactsError(err.message || 'Erreur réseau.');
    } finally {
      setAddingContact(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/google/logout', { method: 'POST' });
      onRefreshAuth();
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-3xl glass-panel rounded-3xl overflow-hidden shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border border-white/15 flex flex-col max-h-[90vh]">
        {/* Top highlight gradient */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400" />

        {/* Header */}
        <div className="p-5 bg-slate-900/90 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 via-blue-500/20 to-indigo-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-wide">Espace Google Workspace</h3>
              <p className="text-xs text-slate-300 font-medium">
                {googleUser.authenticated
                  ? `Connecté : ${googleUser.user?.email}`
                  : 'Compte Google non connecté'}
              </p>
            </div>
          </div>
          <button
            id="close-drive-manager-btn"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Workspace Navigation Tabs Bar */}
        {googleUser.authenticated && (
          <div className="bg-slate-950/90 px-4 sm:px-6 pt-3 border-b border-white/10 flex items-center gap-1.5 overflow-x-auto shrink-0 scrollbar-none">
            <button
              onClick={() => setActiveTab('sheets')}
              className={`px-3.5 py-2.5 rounded-t-xl text-xs font-extrabold transition-all border-t border-x flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'sheets'
                  ? 'bg-slate-900 text-emerald-400 border-emerald-500/40 border-b-slate-900 -mb-px'
                  : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              <Table className="w-4 h-4 text-emerald-400" />
              <span>Google Sheets</span>
            </button>

            <button
              onClick={() => setActiveTab('docs')}
              className={`px-3.5 py-2.5 rounded-t-xl text-xs font-extrabold transition-all border-t border-x flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'docs'
                  ? 'bg-slate-900 text-blue-400 border-blue-500/40 border-b-slate-900 -mb-px'
                  : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              <FileText className="w-4 h-4 text-blue-400" />
              <span>Google Docs</span>
            </button>

            <button
              onClick={() => setActiveTab('contacts')}
              className={`px-3.5 py-2.5 rounded-t-xl text-xs font-extrabold transition-all border-t border-x flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'contacts'
                  ? 'bg-slate-900 text-purple-400 border-purple-500/40 border-b-slate-900 -mb-px'
                  : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              <Users className="w-4 h-4 text-purple-400" />
              <span>Google Contacts</span>
            </button>

            <button
              onClick={() => setActiveTab('drive')}
              className={`px-3.5 py-2.5 rounded-t-xl text-xs font-extrabold transition-all border-t border-x flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'drive'
                  ? 'bg-slate-900 text-amber-400 border-amber-500/40 border-b-slate-900 -mb-px'
                  : 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              <FolderGoogle className="w-4 h-4 text-amber-400" />
              <span>Google Drive</span>
            </button>
          </div>
        )}

        {/* Content Area */}
        <div className="p-6 overflow-y-auto space-y-5 grow">
          {googleUser.authenticated ? (
            <>
              {/* Profile Card */}
              <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-white/10 flex items-center justify-between shadow-inner">
                <div className="flex items-center gap-3">
                  {googleUser.user?.picture ? (
                    <img
                      src={googleUser.user.picture}
                      alt="Avatar"
                      className="w-9 h-9 rounded-full border border-white/20 shadow-sm"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-emerald-600/30 text-emerald-300 flex items-center justify-center font-bold text-xs border border-emerald-400/30">
                      {googleUser.user?.name?.[0] || 'G'}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-extrabold text-white">{googleUser.user?.name}</p>
                    <p className="text-[11px] text-slate-300 font-medium">{googleUser.user?.email}</p>
                  </div>
                </div>

                <button
                  id="google-drive-logout-btn"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Déconnexion</span>
                </button>
              </div>

              {/* TAB 1: GOOGLE SHEETS */}
              {activeTab === 'sheets' && (
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-emerald-950/60 to-teal-950/60 rounded-2xl border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
                    <div>
                      <div className="flex items-center gap-2">
                        <Table className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-sm font-extrabold text-white">Suivi des Commandes Google Sheets</h4>
                      </div>
                      <p className="text-[11px] text-slate-300 font-medium mt-0.5">
                        Tableur : <span className="text-emerald-300 font-bold">Recharge Diamants - Suivi des Commandes</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {sheetStatus?.webViewLink && (
                        <a
                          href={sheetStatus.webViewLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-sm"
                        >
                          <span>Ouvrir Tableur</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}

                      <button
                        onClick={handleSyncAllOrders}
                        disabled={syncingSheets || orders.length === 0}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 disabled:opacity-50 transition-all flex items-center gap-1.5 shadow-md"
                      >
                        {syncingSheets ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                        <span>Sync Tout ({orders.length})</span>
                      </button>
                    </div>
                  </div>

                  {syncMessage && (
                    <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-xs text-emerald-200 flex items-center gap-2 font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{syncMessage}</span>
                    </div>
                  )}

                  {sheetsError && (
                    <div className="p-3 bg-rose-950/80 border border-rose-500/40 rounded-xl text-xs text-rose-200 flex items-center gap-2 font-medium">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{sheetsError}</span>
                    </div>
                  )}

                  {/* Sheet Rows Table */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <span>Aperçu du Tableur</span>
                        <span className="text-[10px] bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 rounded-full font-mono font-bold">
                          {sheetRows.length} ligne(s)
                        </span>
                      </span>

                      <button
                        onClick={fetchSheetData}
                        disabled={loadingSheets}
                        className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white transition-colors"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingSheets ? 'animate-spin text-emerald-400' : ''}`} />
                      </button>
                    </div>

                    {loadingSheets ? (
                      <div className="py-8 text-center space-y-2 text-xs text-slate-300 font-medium">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto text-emerald-400" />
                        <span>Lecture de Google Sheets...</span>
                      </div>
                    ) : sheetRows.length === 0 ? (
                      <div className="p-6 bg-slate-950/70 rounded-2xl border border-white/10 text-center space-y-2">
                        <Table className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-300 font-medium">
                          Tableur vide. Cliquez sur "Sync Tout" pour envoyer vos commandes vers Google Sheets.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/80 max-h-60 shadow-inner">
                        <table className="w-full text-left text-[11px]">
                          <thead className="bg-slate-900 text-slate-300 font-bold border-b border-white/10 sticky top-0">
                            <tr>
                              <th className="p-2.5">ID</th>
                              <th className="p-2.5">Date</th>
                              <th className="p-2.5">Jeu</th>
                              <th className="p-2.5">Pack</th>
                              <th className="p-2.5">Prix</th>
                              <th className="p-2.5">Paiement</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 text-slate-200">
                            {sheetRows.map((row, idx) => (
                              <tr key={idx} className="hover:bg-white/5 transition-colors">
                                <td className="p-2.5 font-bold text-amber-300">{row[0] || 'N/A'}</td>
                                <td className="p-2.5 text-slate-400 font-mono text-[10px]">{row[1] || ''}</td>
                                <td className="p-2.5 font-medium">{row[2] || ''}</td>
                                <td className="p-2.5 text-emerald-300 font-bold">{row[4] || ''}</td>
                                <td className="p-2.5 font-bold">{row[5] || ''}</td>
                                <td className="p-2.5 text-slate-300">{row[6] || ''}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: GOOGLE DOCS */}
              {activeTab === 'docs' && (
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-blue-950/60 to-indigo-950/60 rounded-2xl border border-blue-500/30 shadow-md">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4.5 h-4.5 text-blue-400" />
                      <h4 className="text-sm font-extrabold text-white">Générateur de Factures Google Docs</h4>
                    </div>
                    <p className="text-[11px] text-slate-300 font-medium mt-1 leading-relaxed">
                      Transformez n'importe quelle commande en une facture officielle formelle modifiable et imprimable sur Google Docs.
                    </p>
                  </div>

                  {docSuccessMessage && (
                    <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-xs text-emerald-200 flex items-center gap-2 font-bold animate-fadeIn">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{docSuccessMessage}</span>
                    </div>
                  )}

                  {docsError && (
                    <div className="p-3 bg-rose-950/80 border border-rose-500/40 rounded-xl text-xs text-rose-200 flex items-center gap-2 font-medium">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{docsError}</span>
                    </div>
                  )}

                  {/* Create Doc from Recent Orders */}
                  {orders.length > 0 && (
                    <div className="space-y-2">
                      <h5 className="text-xs font-black text-slate-300 uppercase tracking-wider">
                        Créer un Document pour une commande récente :
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {orders.slice(0, 4).map((order) => (
                          <div
                            key={order.id}
                            className="p-3 bg-slate-950/80 rounded-xl border border-white/10 flex items-center justify-between text-xs gap-2"
                          >
                            <div className="truncate">
                              <p className="font-extrabold text-white truncate">#{order.id} - {order.packName}</p>
                              <p className="text-[10px] text-slate-400">{order.priceFcfa} FCFA • {order.gameName}</p>
                            </div>

                            <button
                              onClick={() => handleCreateDocForOrder(order)}
                              disabled={creatingDocForOrderId === order.id}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-[10px] shrink-0 transition-all shadow-sm flex items-center gap-1"
                            >
                              {creatingDocForOrderId === order.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Plus className="w-3 h-3" />
                              )}
                              <span>Google Doc</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Saved Google Docs List */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <span>Documents Factures Créés</span>
                        <span className="text-[10px] bg-blue-500/30 text-blue-300 border border-blue-400/40 px-2 py-0.5 rounded-full font-mono font-bold">
                          {docsList.length} doc(s)
                        </span>
                      </span>

                      <button
                        onClick={fetchDocsData}
                        disabled={loadingDocs}
                        className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white transition-colors"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingDocs ? 'animate-spin text-blue-400' : ''}`} />
                      </button>
                    </div>

                    {loadingDocs ? (
                      <div className="py-8 text-center space-y-2 text-xs text-slate-300 font-medium">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto text-blue-400" />
                        <span>Recherche de vos documents Google Docs...</span>
                      </div>
                    ) : docsList.length === 0 ? (
                      <div className="p-6 bg-slate-950/70 rounded-2xl border border-white/10 text-center space-y-2">
                        <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-300 font-medium">
                          Aucun document Google Docs de facture trouvé. Générez un document ci-dessus.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {docsList.map((doc) => (
                          <div
                            key={doc.id}
                            className="p-3.5 bg-slate-950/80 rounded-2xl border border-white/10 flex items-center justify-between text-xs hover:border-blue-400/40 transition-colors shadow-sm"
                          >
                            <div className="flex items-center gap-3 truncate">
                              <FileText className="w-4.5 h-4.5 text-blue-400 shrink-0" />
                              <div className="truncate">
                                <p className="font-extrabold text-white truncate">{doc.name}</p>
                                <p className="text-[10px] text-slate-400 font-medium">
                                  {new Date(doc.createdTime).toLocaleString('fr-FR')}
                                </p>
                              </div>
                            </div>

                            <a
                              href={doc.webViewLink}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-400/40 font-extrabold text-[11px] flex items-center gap-1.5 shrink-0 transition-colors shadow-sm"
                            >
                              <span>Ouvrir Doc</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 3: GOOGLE CONTACTS */}
              {activeTab === 'contacts' && (
                <div className="space-y-4">
                  <div className="p-4 bg-gradient-to-r from-purple-950/60 to-pink-950/60 rounded-2xl border border-purple-500/30 shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4.5 h-4.5 text-purple-400" />
                        <h4 className="text-sm font-extrabold text-white">Gestionnaire Google Contacts</h4>
                      </div>
                      <p className="text-[11px] text-slate-300 font-medium mt-1">
                        Accédez à vos contacts Google et enregistrez le support ou vos numéros clients.
                      </p>
                    </div>

                    <button
                      onClick={handleAddSupportContact}
                      disabled={addingContact}
                      className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs transition-all shadow-md flex items-center gap-1.5 shrink-0"
                    >
                      {addingContact ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <UserPlus className="w-3.5 h-3.5" />}
                      <span>+ Ajouter Support WhatsApp</span>
                    </button>
                  </div>

                  {contactSuccessMsg && (
                    <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-xs text-emerald-200 flex items-center gap-2 font-bold animate-fadeIn">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{contactSuccessMsg}</span>
                    </div>
                  )}

                  {contactsError && (
                    <div className="p-3 bg-rose-950/80 border border-rose-500/40 rounded-xl text-xs text-rose-200 flex items-center gap-2 font-medium">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{contactsError}</span>
                    </div>
                  )}

                  {/* Add New Contact Form */}
                  <form onSubmit={handleAddContactSubmit} className="p-4 bg-slate-950/80 rounded-2xl border border-white/10 space-y-3">
                    <h5 className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                      <UserPlus className="w-3.5 h-3.5 text-purple-400" />
                      <span>Ajouter un nouveau contact dans Google Contacts</span>
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Prénom (Ex: Jean)"
                        value={contactForm.givenName}
                        onChange={(e) => setContactForm({ ...contactForm, givenName: e.target.value })}
                        required
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs focus:border-purple-400 outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Téléphone (Ex: +237657987685)"
                        value={contactForm.phoneNumber}
                        onChange={(e) => setContactForm({ ...contactForm, phoneNumber: e.target.value })}
                        required
                        className="px-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-white text-xs focus:border-purple-400 outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={addingContact}
                      className="w-full py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-xs transition-all shadow-md flex items-center justify-center gap-1.5"
                    >
                      {addingContact ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>Enregistrer dans mes contacts Google</span>
                    </button>
                  </form>

                  {/* Google Contacts List */}
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <span>Vos Contacts Google</span>
                        <span className="text-[10px] bg-purple-500/30 text-purple-300 border border-purple-400/40 px-2 py-0.5 rounded-full font-mono font-bold">
                          {contactsList.length} contact(s)
                        </span>
                      </span>

                      <button
                        onClick={fetchContactsData}
                        disabled={loadingContacts}
                        className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white transition-colors"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingContacts ? 'animate-spin text-purple-400' : ''}`} />
                      </button>
                    </div>

                    {loadingContacts ? (
                      <div className="py-8 text-center space-y-2 text-xs text-slate-300 font-medium">
                        <Loader2 className="w-5 h-5 animate-spin mx-auto text-purple-400" />
                        <span>Chargement de vos contacts Google...</span>
                      </div>
                    ) : contactsList.length === 0 ? (
                      <div className="p-6 bg-slate-950/70 rounded-2xl border border-white/10 text-center space-y-2">
                        <Users className="w-8 h-8 text-slate-400 mx-auto" />
                        <p className="text-xs text-slate-300 font-medium">
                          Aucun contact trouvé dans votre compte Google.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                        {contactsList.map((c, i) => (
                          <div key={i} className="p-3 bg-slate-950/80 rounded-xl border border-white/10 flex items-center gap-3">
                            {c.photo ? (
                              <img src={c.photo} alt={c.displayName} className="w-8 h-8 rounded-full border border-white/20" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-purple-600/30 text-purple-300 font-bold flex items-center justify-center text-xs border border-purple-400/30">
                                {c.displayName[0] || 'C'}
                              </div>
                            )}
                            <div className="truncate">
                              <p className="font-extrabold text-white text-xs truncate">{c.displayName}</p>
                              <p className="text-[10px] text-purple-300 font-mono">{c.phone || 'Pas de numéro'}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: GOOGLE DRIVE */}
              {activeTab === 'drive' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <span>Dossier : Recharge Receipts</span>
                      <span className="text-[10px] bg-amber-500/30 text-amber-300 border border-amber-400/40 px-2.5 py-0.5 rounded-full font-mono font-bold">
                        {files.length} reçu(s)
                      </span>
                    </h4>

                    <button
                      onClick={fetchReceipts}
                      disabled={loadingDrive}
                      className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white transition-colors"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingDrive ? 'animate-spin text-amber-400' : ''}`} />
                    </button>
                  </div>

                  {loadingDrive ? (
                    <div className="py-8 text-center space-y-2 text-xs text-slate-300 font-medium">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400" />
                      <span>Chargement de vos reçus Drive...</span>
                    </div>
                  ) : driveError ? (
                    <div className="p-3.5 bg-rose-950/60 border border-rose-500/40 rounded-2xl text-xs text-rose-200 flex items-center gap-2 font-medium">
                      <AlertCircle className="w-4.5 h-4.5 text-rose-400 shrink-0" />
                      <span>{driveError}</span>
                    </div>
                  ) : files.length === 0 ? (
                    <div className="p-6 bg-slate-950/70 rounded-2xl border border-white/10 text-center space-y-2">
                      <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                      <p className="text-xs text-slate-300 font-medium">
                        Aucun reçu texte brut trouvé dans votre dossier Google Drive.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {files.map((file) => (
                        <div
                          key={file.id}
                          className="p-3.5 bg-slate-950/80 rounded-2xl border border-white/10 flex items-center justify-between text-xs hover:border-amber-400/40 transition-colors shadow-sm"
                        >
                          <div className="flex items-center gap-3 truncate">
                            <FileText className="w-4.5 h-4.5 text-amber-400 shrink-0" />
                            <div className="truncate">
                              <p className="font-extrabold text-white truncate">{file.name}</p>
                              <p className="text-[10px] text-slate-400 font-medium">
                                {new Date(file.createdTime).toLocaleString('fr-FR')}
                              </p>
                            </div>
                          </div>

                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 font-extrabold text-[11px] flex items-center gap-1.5 shrink-0 transition-colors shadow-sm"
                          >
                            <span>Voir</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="py-8 text-center space-y-4">
              <BookOpen className="w-12 h-12 text-emerald-400 mx-auto animate-pulse" />
              <div>
                <h4 className="text-base font-extrabold text-white">Lier Google Workspace Complexe</h4>
                <p className="text-xs text-slate-300 max-w-sm mx-auto mt-1 leading-relaxed">
                  Connectez votre compte Google pour débloquer la suite complète : Google Sheets, Google Docs, Google Contacts et Google Drive.
                </p>
              </div>

              <a
                href="/api/auth/google/login"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-blue-600 to-purple-600 hover:from-emerald-500 hover:to-purple-500 text-white font-extrabold text-sm shadow-xl shadow-emerald-500/25 transition-all border border-white/20"
              >
                <BookOpen className="w-5 h-5 text-emerald-200" />
                <span>Se connecter avec Google Workspace</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
