const { GoogleSpreadsheet } = require('google-spreadsheet');
const { JWT } = require('google-auth-library');

let doc;

async function initGoogleSheet() {
  if (doc) return doc;

  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY ? process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n') : null;
  const sheetId = process.env.GOOGLE_SHEET_ID;

  if (!email || !key || !sheetId) {
    console.warn("Google Sheets credentials not fully provided in .env");
    return null;
  }

  const serviceAccountAuth = new JWT({
    email: email,
    key: key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  doc = new GoogleSpreadsheet(sheetId, serviceAccountAuth);
  await doc.loadInfo();
  return doc;
}

async function getEventDetails() {
  const document = await initGoogleSheet();
  if (!document) return {};

  const sheet = document.sheetsByTitle['Event Details'];
  if (!sheet) return {};

  const rows = await sheet.getRows();
  const details = {};
  rows.forEach(row => {
    if (row.get('Key') && row.get('Value')) {
      details[row.get('Key')] = row.get('Value');
    }
  });
  return details;
}

async function getInviteBySlug(slug) {
  const document = await initGoogleSheet();
  if (!document) return null;

  const sheet = document.sheetsByTitle['Invites'];
  if (!sheet) return null;

  const rows = await sheet.getRows();
  const inviteRow = rows.find(row => row.get('Slug') === slug);

  if (inviteRow) {
    return {
      slug: inviteRow.get('Slug'),
      email: inviteRow.get('Email'),
      phone: inviteRow.get('Phone'),
      maxGuests: parseInt(inviteRow.get('Max Guests Allowed')) || 1
    };
  }
  return null;
}

async function searchInvite(query) {
  const document = await initGoogleSheet();
  if (!document) return null;

  const sheet = document.sheetsByTitle['Invites'];
  if (!sheet) return null;

  const rows = await sheet.getRows();
  const lowerQuery = query.toLowerCase().trim();
  const inviteRow = rows.find(row => {
    const email = (row.get('Email') || '').toLowerCase().trim();
    const phone = (row.get('Phone') || '').toLowerCase().trim();
    return email === lowerQuery || phone === lowerQuery;
  });

  if (inviteRow) {
    return {
      slug: inviteRow.get('Slug'),
      email: inviteRow.get('Email'),
      phone: inviteRow.get('Phone'),
      maxGuests: parseInt(inviteRow.get('Max Guests Allowed')) || 1
    };
  }
  return null;
}

async function checkAlreadyRsvpd(email, phone) {
  const document = await initGoogleSheet();
  if (!document) return false;

  const sheet = document.sheetsByTitle['RSVPs'];
  if (!sheet) return false;

  const rows = await sheet.getRows();
  const lowerEmail = (email || '').toLowerCase().trim();
  const lowerPhone = (phone || '').toLowerCase().trim();

  const existingRow = rows.find(row => {
    const rowEmail = (row.get('Email') || '').toLowerCase().trim();
    const rowPhone = (row.get('Phone') || '').toLowerCase().trim();

    if (lowerEmail && rowEmail === lowerEmail) return true;
    if (lowerPhone && rowPhone === lowerPhone) return true;
    return false;
  });

  return existingRow !== undefined;
}

async function addRsvp(rsvpData) {
  const document = await initGoogleSheet();
  if (!document) throw new Error("Could not initialize Google Sheet");

  const sheet = document.sheetsByTitle['RSVPs'];
  if (!sheet) throw new Error("RSVPs sheet not found");

  const isAlreadyRsvpd = await checkAlreadyRsvpd(rsvpData.email, rsvpData.phone);
  if (isAlreadyRsvpd) {
    throw new Error("This email or phone number has already RSVP'd.");
  }

  await sheet.addRow({
    'Slug': rsvpData.slug,
    'Main Guest Name': rsvpData.mainGuestName,
    'Main Guest Gender': rsvpData.mainGuestGender,
    'Email': rsvpData.email,
    'Phone': rsvpData.phone,
    'Number of Adults': rsvpData.numAdults,
    'Number of Children': rsvpData.numChildren,
    'Additional Guest Details': JSON.stringify(rsvpData.additionalGuests || [])
  });
}

module.exports = {
  getEventDetails,
  getInviteBySlug,
  searchInvite,
  addRsvp
};
