import express from "express";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { google } from "googleapis";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());

// Helper for Google OAuth setup
function getOAuth2Client(req?: express.Request) {
  const clientId = process.env.CLIENT_ID || process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET;
  
  // Resolve base app URL dynamically if needed
  let baseUrl = process.env.APP_URL || "http://localhost:3000";
  if (req && req.headers.host) {
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    baseUrl = `${protocol}://${req.headers.host}`;
  }
  
  // Remove trailing slashes
  baseUrl = baseUrl.replace(/\/+$/, '');
  const redirectUri = `${baseUrl}/api/auth/google/callback`;

  if (!clientId || !clientSecret) {
    console.warn("Google OAuth warning: CLIENT_ID or CLIENT_SECRET missing in environment variables.");
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

// 1. Google OAuth Initiator
app.get("/api/auth/google/login", (req, res) => {
  try {
    const oauth2Client = getOAuth2Client(req);
    const scopes = [
      "https://www.googleapis.com/auth/drive.file",
      "https://www.googleapis.com/auth/spreadsheets",
      "https://www.googleapis.com/auth/documents",
      "https://www.googleapis.com/auth/contacts",
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email"
    ];

    const url = oauth2Client.generateAuthUrl({
      access_type: "offline",
      scope: scopes,
      prompt: "consent",
    });

    res.redirect(url);
  } catch (error) {
    console.error("Error generating OAuth URL:", error);
    res.status(500).json({ error: "Failed to generate authorization URL" });
  }
});

// 2. Google OAuth Callback
app.get("/api/auth/google/callback", async (req, res) => {
  const code = req.query.code as string;
  if (!code) {
    return res.status(400).send("No authorization code provided in callback.");
  }

  try {
    const oauth2Client = getOAuth2Client(req);
    const { tokens } = await oauth2Client.getToken(code);

    // Set HTTP-Only Cookie with tokens, using SameSite=None and Secure for iframe support
    res.cookie("google_tokens", JSON.stringify(tokens), {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    // Redirect user back to home page with success flag
    res.redirect("/?auth=success");
  } catch (error: any) {
    console.error("Error exchanging code for tokens:", error);
    res.redirect("/?auth=error&message=" + encodeURIComponent(error.message || "Failed to authenticate"));
  }
});

// 3. Google Auth Status Check
app.get("/api/auth/google/status", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.json({ authenticated: false });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    // Get basic user info to verify credentials
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();

    return res.json({
      authenticated: true,
      user: {
        email: userInfo.data.email,
        name: userInfo.data.name,
        picture: userInfo.data.picture,
      },
    });
  } catch (error) {
    console.error("Error verifying tokens:", error);
    return res.json({ authenticated: false });
  }
});

// 4. Google Auth Logout
app.post("/api/auth/google/logout", (req, res) => {
  res.clearCookie("google_tokens", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
  });
  return res.json({ success: true });
});

// 5. Upload Purchase Receipt to User's Google Drive
app.post("/api/drive/upload-receipt", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({
      error: "UNAUTHENTICATED",
      message: "Please connect your Google Drive account first to save receipts.",
    });
  }

  const { orderId, gameName, packName, price, playerId, paymentMethod, date, customerPhone } = req.body;

  if (!orderId || !packName || !price) {
    return res.status(400).json({ error: "Missing required order details." });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const drive = google.drive({ version: "v3", auth: oauth2Client });

    // Check if "Recharge Receipts" or "Final Shop Receipts" folder exists
    let folderId: string | undefined;
    const folderSearch = await drive.files.list({
      q: "(name = 'Recharge Receipts' or name = 'Final Shop Receipts') and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
      fields: "files(id, name)",
    });

    if (folderSearch.data.files && folderSearch.data.files.length > 0) {
      folderId = folderSearch.data.files[0].id!;
    } else {
      // Create folder
      const folderMetadata = {
        name: "Recharge Receipts",
        mimeType: "application/vnd.google-apps.folder",
      };
      const createdFolder = await drive.files.create({
        requestBody: folderMetadata,
        fields: "id",
      });
      folderId = createdFolder.data.id!;
    }

    // Format receipt text
    const receiptContent = `================================================
          RECHARGE - REÇU DE RECHARGE
================================================
Numéro de Commande : #${orderId}
Date               : ${date || new Date().toLocaleString("fr-FR")}

--- DÉTAILS DE LA COMMANDE ---
Jeu                : ${gameName || "Free Fire"}
Pack Choisis       : ${packName}
Montant            : ${price}
ID Joueur / UID    : ${playerId || "Non spécifié"}
Mode de Paiement   : ${paymentMethod === "orange" ? "Orange Money 🟠" : "MTN Mobile Money 🟡"}
Téléphone Client   : ${customerPhone || "N/A"}

--- STATUT DE LA TRANSACTION ---
Statut             : En attente de validation via Support WhatsApp
Support WhatsApp 1 : +237 657 10 868 5
Support WhatsApp 2 : +237 697 58 49 08

Merci d'avoir choisi Recharge pour vos recharges de diamant !
================================================`;

    const fileName = `Recu_Recharge_${orderId}_${gameName.replace(/\s+/g, '_')}.txt`;

    // File metadata
    const fileMetadata = {
      name: fileName,
      parents: folderId ? [folderId] : [],
    };

    const media = {
      mimeType: "text/plain",
      body: receiptContent,
    };

    const uploadedFile = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: "id, name, webViewLink, webContentLink",
    });

    return res.json({
      success: true,
      fileId: uploadedFile.data.id,
      fileName: uploadedFile.data.name,
      webViewLink: uploadedFile.data.webViewLink,
    });
  } catch (error: any) {
    console.error("Google Drive API upload error:", error);
    return res.status(500).json({
      error: "DRIVE_UPLOAD_FAILED",
      message: error.message || "Failed to upload receipt to Google Drive.",
    });
  }
});

// 6. List Receipts in Google Drive
app.get("/api/drive/list-receipts", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED" });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const drive = google.drive({ version: "v3", auth: oauth2Client });

    // Search for files inside "Recharge Receipts" or "Final Shop Receipts" folder
    const folderSearch = await drive.files.list({
      q: "(name = 'Recharge Receipts' or name = 'Final Shop Receipts') and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
      fields: "files(id)",
    });

    if (!folderSearch.data.files || folderSearch.data.files.length === 0) {
      return res.json({ files: [] });
    }

    const folderId = folderSearch.data.files[0].id!;

    const filesList = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: "files(id, name, webViewLink, createdTime, size)",
      orderBy: "createdTime desc",
    });

    return res.json({ files: filesList.data.files || [] });
  } catch (error: any) {
    console.error("Google Drive list receipts error:", error);
    return res.status(500).json({ error: error.message || "Failed to list receipts" });
  }
});

// Helper: Get or Create Google Spreadsheet for Recharges
async function getOrCreateRechargeSpreadsheet(oauth2Client: any) {
  const drive = google.drive({ version: "v3", auth: oauth2Client });
  const sheets = google.sheets({ version: "v4", auth: oauth2Client });

  const sheetName = "Recharge Diamants - Suivi des Commandes";

  // Check if spreadsheet already exists in Drive
  const search = await drive.files.list({
    q: `name = '${sheetName}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`,
    fields: "files(id, name, webViewLink)",
  });

  if (search.data.files && search.data.files.length > 0) {
    const existing = search.data.files[0];
    return {
      spreadsheetId: existing.id!,
      webViewLink: existing.webViewLink || `https://docs.google.com/spreadsheets/d/${existing.id}/edit`,
      created: false,
    };
  }

  // Create new spreadsheet
  const resource = {
    properties: {
      title: sheetName,
    },
    sheets: [
      {
        properties: {
          title: "Commandes Recharges",
          gridProperties: {
            frozenRowCount: 1,
          },
        },
      },
    ],
  };

  const spreadsheet = await sheets.spreadsheets.create({
    requestBody: resource,
    fields: "spreadsheetId, spreadsheetUrl",
  });

  const spreadsheetId = spreadsheet.data.spreadsheetId!;
  const webViewLink = spreadsheet.data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // Write header row
  const headers = [
    [
      "ID Commande",
      "Date & Heure",
      "Jeu",
      "ID Joueur / UID",
      "Pack Diamants",
      "Prix (FCFA)",
      "Mode de Paiement",
      "Téléphone Client",
      "Statut Transaction",
      "Lien Reçu Drive",
    ],
  ];

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: "Commandes Recharges!A1:J1",
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: headers,
    },
  });

  return {
    spreadsheetId,
    webViewLink,
    created: true,
  };
}

// 7. Get or Create Google Sheet Status
app.get("/api/sheets/status-or-create", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED", message: "Connectez votre compte Google pour utiliser Google Sheets." });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const sheetInfo = await getOrCreateRechargeSpreadsheet(oauth2Client);
    return res.json({ success: true, ...sheetInfo });
  } catch (error: any) {
    console.error("Google Sheets status-or-create error:", error);
    return res.status(500).json({ error: "SHEETS_ERROR", message: error.message || "Erreur Google Sheets" });
  }
});

// 8. Append Single Order Row to Google Sheet
app.post("/api/sheets/sync-order", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED" });
  }

  const { orderId, gameName, packName, price, playerId, paymentMethod, date, customerPhone, driveReceiptUrl, status } = req.body;

  if (!orderId || !packName || !price) {
    return res.status(400).json({ error: "Détails de la commande manquants." });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const sheets = google.sheets({ version: "v4", auth: oauth2Client });
    const { spreadsheetId, webViewLink } = await getOrCreateRechargeSpreadsheet(oauth2Client);

    const row = [
      `#${orderId}`,
      date || new Date().toLocaleString("fr-FR"),
      gameName || "Free Fire",
      playerId || "Non spécifié",
      packName,
      price,
      paymentMethod === "orange" ? "Orange Money 🟠" : "MTN Mobile Money 🟡",
      customerPhone || "N/A",
      status || "En attente Support WhatsApp",
      driveReceiptUrl || "",
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: "Commandes Recharges!A:J",
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: [row],
      },
    });

    return res.json({
      success: true,
      spreadsheetId,
      webViewLink,
      message: `Commande #${orderId} ajoutée à Google Sheets !`,
    });
  } catch (error: any) {
    console.error("Google Sheets sync order error:", error);
    return res.status(500).json({ error: "SYNC_FAILED", message: error.message || "Échec de la synchronisation avec Google Sheets" });
  }
});

// 9. List All Rows from Google Sheet
app.get("/api/sheets/list-rows", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED" });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const sheets = google.sheets({ version: "v4", auth: oauth2Client });
    const { spreadsheetId, webViewLink } = await getOrCreateRechargeSpreadsheet(oauth2Client);

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: "Commandes Recharges!A1:J100",
    });

    const rows = response.data.values || [];
    return res.json({
      success: true,
      spreadsheetId,
      webViewLink,
      headers: rows[0] || [],
      rows: rows.slice(1) || [],
    });
  } catch (error: any) {
    console.error("Google Sheets list rows error:", error);
    return res.status(500).json({ error: "FETCH_FAILED", message: error.message || "Impossible de lire la feuille Google Sheets" });
  }
});

// 10. Sync Multiple / All Local Orders to Google Sheet
app.post("/api/sheets/sync-all-orders", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED" });
  }

  const { orders } = req.body;
  if (!Array.isArray(orders) || orders.length === 0) {
    return res.status(400).json({ error: "Aucune commande à synchroniser." });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const sheets = google.sheets({ version: "v4", auth: oauth2Client });
    const { spreadsheetId, webViewLink } = await getOrCreateRechargeSpreadsheet(oauth2Client);

    // Read existing rows to avoid duplicate order IDs
    const existingRes = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: "Commandes Recharges!A:A",
    });

    const existingIds = new Set((existingRes.data.values || []).flat().map((id: any) => String(id).replace('#', '').trim()));

    const newRowsToAppend = orders
      .filter((o: any) => !existingIds.has(String(o.id).trim()))
      .map((o: any) => [
        `#${o.id}`,
        o.date || new Date(o.createdAt || Date.now()).toLocaleString("fr-FR"),
        o.gameName || o.gameId || "Free Fire",
        o.playerId || "Non spécifié",
        o.packName,
        o.price,
        o.paymentMethod === "orange" ? "Orange Money 🟠" : "MTN Mobile Money 🟡",
        o.customerPhone || "N/A",
        o.status || "En attente Support WhatsApp",
        o.driveReceiptUrl || "",
      ]);

    if (newRowsToAppend.length === 0) {
      return res.json({
        success: true,
        spreadsheetId,
        webViewLink,
        addedCount: 0,
        message: "Toutes vos commandes sont déjà synchronisées dans Google Sheets !",
      });
    }

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: "Commandes Recharges!A:J",
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: {
        values: newRowsToAppend,
      },
    });

    return res.json({
      success: true,
      spreadsheetId,
      webViewLink,
      addedCount: newRowsToAppend.length,
      message: `${newRowsToAppend.length} commande(s) synchronisée(s) avec succès dans Google Sheets !`,
    });
  } catch (error: any) {
    console.error("Google Sheets sync all error:", error);
    return res.status(500).json({ error: "BULK_SYNC_FAILED", message: error.message || "Échec de la synchronisation de masse" });
  }
});

// ==========================================
// GOOGLE DOCS API INTEGRATION
// ==========================================

// 11. Create Official Google Doc Receipt
app.post("/api/docs/create-receipt", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED", message: "Veuillez connecter votre compte Google." });
  }

  const { orderId, gameName, packName, price, playerId, paymentMethod, customerPhone, date } = req.body;

  if (!orderId || !packName || !price) {
    return res.status(400).json({ error: "Champs de commande manquants." });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const docs = google.docs({ version: "v1", auth: oauth2Client });
    const drive = google.drive({ version: "v3", auth: oauth2Client });

    const docTitle = `Facture Recharge #${orderId} - ${gameName || 'Free Fire'}`;

    // Create a new blank Google Document
    const createRes = await docs.documents.create({
      requestBody: {
        title: docTitle,
      },
    });

    const documentId = createRes.data.documentId!;

    // Construct rich text document content
    const receiptContent = `
=========================================
      RECHARGE CAMEROUN 🇨🇲
  BOUTIQUE N°1 RECHARGES DIAMANTS & PASS
=========================================

FACTURE OFFICIELLE DE COMMANDE
-----------------------------------------
N° de Commande   : #${orderId}
Date & Heure     : ${date || new Date().toLocaleString("fr-FR")}
Jeu Vidéo        : ${gameName || "Free Fire"}
Identifiant (ID) : ${playerId || "Non spécifié"}
Téléphone Client : ${customerPhone || "Non renseigné"}

DÉTAILS DU PACK & PAIEMENT
-----------------------------------------
Pack Sélectionné : ${packName}
Montant Réglé   : ${price} FCFA
Mode de Paiement : ${paymentMethod === "orange" ? "Orange Money 🟠" : "MTN Mobile Money 🟡"}
Statut          : VALIDE & TRANSMISE AU SUPPORT

INFORMATIONS COMPLÉMENTAIRES
-----------------------------------------
Support Clients  : WhatsApp +237 657 98 76 85
Site Web Officiel : Recharge Cameroun
Merci pour votre confiance !
=========================================
`;

    // Populate document content via batchUpdate
    await docs.documents.batchUpdate({
      documentId,
      requestBody: {
        requests: [
          {
            insertText: {
              location: { index: 1 },
              text: receiptContent,
            },
          },
        ],
      },
    });

    // Get shareable webViewLink from Drive
    const driveFile = await drive.files.get({
      fileId: documentId,
      fields: "webViewLink",
    });

    const webViewLink = driveFile.data.webViewLink || `https://docs.google.com/document/d/${documentId}/edit`;

    return res.json({
      success: true,
      documentId,
      webViewLink,
      title: docTitle,
      message: `Document Google Docs créé avec succès !`,
    });
  } catch (error: any) {
    console.error("Google Docs creation error:", error);
    return res.status(500).json({ error: "DOCS_CREATE_FAILED", message: error.message || "Erreur de création du document Google Docs" });
  }
});

// 12. List Google Docs Receipts
app.get("/api/docs/list-receipts", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED" });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const drive = google.drive({ version: "v3", auth: oauth2Client });

    const response = await drive.files.list({
      q: "mimeType = 'application/vnd.google-apps.document' and name contains 'Facture Recharge' and trashed = false",
      fields: "files(id, name, webViewLink, createdTime, thumbnailLink)",
      orderBy: "createdTime desc",
      pageSize: 20,
    });

    return res.json({
      success: true,
      documents: response.data.files || [],
    });
  } catch (error: any) {
    console.error("Google Docs list error:", error);
    return res.status(500).json({ error: "DOCS_LIST_FAILED", message: error.message || "Erreur lors de la lecture des documents Google Docs" });
  }
});


// ==========================================
// GOOGLE CONTACTS API (PEOPLE API)
// ==========================================

// 13. List User Google Contacts
app.get("/api/contacts/list", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED" });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const people = google.people({ version: "v1", auth: oauth2Client });

    const response = await people.people.connections.list({
      resourceName: "people/me",
      personFields: "names,phoneNumbers,emailAddresses,photos,organizations",
      pageSize: 50,
    });

    const connections = response.data.connections || [];

    const contacts = connections.map((person) => {
      const nameObj = person.names?.[0];
      const displayName = nameObj?.displayName || "Sans Nom";
      const phone = person.phoneNumbers?.[0]?.value || "";
      const email = person.emailAddresses?.[0]?.value || "";
      const photo = person.photos?.[0]?.url || "";

      return {
        resourceName: person.resourceName,
        displayName,
        phone,
        email,
        photo,
      };
    });

    return res.json({
      success: true,
      contacts,
    });
  } catch (error: any) {
    console.error("Google Contacts list error:", error);
    return res.status(500).json({ error: "CONTACTS_LIST_FAILED", message: error.message || "Erreur lors de la lecture des contacts Google" });
  }
});

// 14. Add New Contact to Google Contacts
app.post("/api/contacts/add", async (req, res) => {
  const tokenCookie = req.cookies.google_tokens;
  if (!tokenCookie) {
    return res.status(401).json({ error: "UNAUTHENTICATED" });
  }

  const { givenName, familyName, phoneNumber, email, note } = req.body;

  if (!givenName || !phoneNumber) {
    return res.status(400).json({ error: "Le prénom et le numéro de téléphone sont requis." });
  }

  try {
    const tokens = JSON.parse(tokenCookie);
    const oauth2Client = getOAuth2Client(req);
    oauth2Client.setCredentials(tokens);

    const people = google.people({ version: "v1", auth: oauth2Client });

    const requestBody: any = {
      names: [
        {
          givenName,
          familyName: familyName || "Recharge Client 🇨🇲",
        },
      ],
      phoneNumbers: [
        {
          value: phoneNumber,
          type: "Mobile",
        },
      ],
    };

    if (email) {
      requestBody.emailAddresses = [{ value: email, type: "Work" }];
    }

    if (note) {
      requestBody.biographies = [{ value: note, contentType: "TEXT_PLAIN" }];
    }

    const createdPerson = await people.people.createContact({
      requestBody,
    });

    return res.json({
      success: true,
      contact: {
        resourceName: createdPerson.data.resourceName,
        displayName: `${givenName} ${familyName || ""}`.trim(),
        phone: phoneNumber,
      },
      message: `Contact "${givenName}" ajouté à vos contacts Google avec succès !`,
    });
  } catch (error: any) {
    console.error("Google Contacts add error:", error);
    return res.status(500).json({ error: "CONTACT_ADD_FAILED", message: error.message || "Impossible d'ajouter le contact Google" });
  }
});

// Mount Vite middleware in development or serve static in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Final Shop server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
