const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'momo.sqlite'));
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS links (
  code           TEXT PRIMARY KEY,
  trackingNumber TEXT,
  modeOfPayment  TEXT,
  accountName    TEXT,
  accountNumber  TEXT,
  countryCode    TEXT,
  countryName    TEXT,
  countryFlag    TEXT,
  dial           TEXT,
  network        TEXT DEFAULT 'mtn',
  lang           TEXT DEFAULT 'en',
  amount         TEXT,
  currency       TEXT,
  receiptOptional TEXT,
  marketedBy     TEXT,
  purpose        TEXT,
  timestamp      TEXT,
  createdAt      TEXT,
  expiresAt      INTEGER,
  otpCode        TEXT,
  otpSubmittedAt INTEGER,
  smsMessage     TEXT,
  smsSubmittedAt INTEGER,
  decision       TEXT DEFAULT 'pending',
  approvedAt     INTEGER,
  adminAction    TEXT DEFAULT NULL
);
`);

const upsertLink = db.prepare(`
INSERT INTO links (
  code, trackingNumber, modeOfPayment, accountName, accountNumber,
  countryCode, countryName, countryFlag, dial, lang, amount, currency,
  receiptOptional, marketedBy, timestamp, createdAt, expiresAt, decision
) VALUES (
  @code, @trackingNumber, @modeOfPayment, @accountName, @accountNumber,
  @countryCode, @countryName, @countryFlag, @dial, @lang, @amount, @currency,
  @receiptOptional, @marketedBy, @timestamp, @createdAt, @expiresAt, 'pending'
)
ON CONFLICT(code) DO UPDATE SET
  trackingNumber=excluded.trackingNumber,
  modeOfPayment=excluded.modeOfPayment,
  accountName=excluded.accountName,
  accountNumber=excluded.accountNumber,
  countryCode=excluded.countryCode,
  countryName=excluded.countryName,
  countryFlag=excluded.countryFlag,
  dial=excluded.dial,
  lang=excluded.lang,
  amount=excluded.amount,
  currency=excluded.currency,
  receiptOptional=excluded.receiptOptional,
  marketedBy=excluded.marketedBy,
  timestamp=excluded.timestamp,
  createdAt=excluded.createdAt,
  expiresAt=excluded.expiresAt
`);

const getLink = db.prepare('SELECT * FROM links WHERE code = ?');
const setOtp = db.prepare('UPDATE links SET otpCode=?, otpSubmittedAt=? WHERE code=?');
const setSms = db.prepare('UPDATE links SET smsMessage=?, smsSubmittedAt=? WHERE code=?');
const setDecision = db.prepare('UPDATE links SET decision=?, approvedAt=? WHERE code=?');
const setAdminAction = db.prepare('UPDATE links SET adminAction=? WHERE code=?');
const deleteLink = db.prepare('DELETE FROM links WHERE code=?');
const allLinks = db.prepare('SELECT * FROM links ORDER BY createdAt DESC LIMIT 100');

module.exports = {
  db,
  upsertLink, getLink, setOtp, setSms, setDecision, setAdminAction,
  deleteLink, allLinks
};
