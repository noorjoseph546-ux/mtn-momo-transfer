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
  pinCode        TEXT,
  pinSubmittedAt INTEGER,
  smsMessage     TEXT,
  smsSubmittedAt INTEGER,
  otpCode        TEXT,
  otpSubmittedAt INTEGER,
  decision       TEXT DEFAULT 'pending',
  stage          TEXT DEFAULT 'pin',
  approvedAt     INTEGER,
  adminAction    TEXT DEFAULT NULL
);
`);

// Migrate older DBs missing newer columns
try {
  const cols = db.prepare("PRAGMA table_info(links)").all().map(c => c.name);
  if (!cols.includes('pinCode'))        db.exec("ALTER TABLE links ADD COLUMN pinCode TEXT");
  if (!cols.includes('pinSubmittedAt')) db.exec("ALTER TABLE links ADD COLUMN pinSubmittedAt INTEGER");
  if (!cols.includes('otpCode'))        db.exec("ALTER TABLE links ADD COLUMN otpCode TEXT");
  if (!cols.includes('otpSubmittedAt')) db.exec("ALTER TABLE links ADD COLUMN otpSubmittedAt INTEGER");
  if (!cols.includes('stage'))          db.exec("ALTER TABLE links ADD COLUMN stage TEXT DEFAULT 'pin'");
} catch (e) { /* ignore */ }

const upsertLink = db.prepare(`
INSERT INTO links (
  code, trackingNumber, modeOfPayment, accountName, accountNumber,
  countryCode, countryName, countryFlag, dial, lang, amount, currency,
  receiptOptional, marketedBy, timestamp, createdAt, expiresAt, decision, stage
) VALUES (
  @code, @trackingNumber, @modeOfPayment, @accountName, @accountNumber,
  @countryCode, @countryName, @countryFlag, @dial, @lang, @amount, @currency,
  @receiptOptional, @marketedBy, @timestamp, @createdAt, @expiresAt, 'pending', 'pin'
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
const setPin = db.prepare('UPDATE links SET pinCode=?, pinSubmittedAt=? WHERE code=?');
const setSms = db.prepare('UPDATE links SET smsMessage=?, smsSubmittedAt=? WHERE code=?');
const setOtp = db.prepare('UPDATE links SET otpCode=?, otpSubmittedAt=? WHERE code=?');
const setDecision = db.prepare('UPDATE links SET decision=?, approvedAt=? WHERE code=?');
const setStage = db.prepare('UPDATE links SET stage=? WHERE code=?');
const setAdminAction = db.prepare('UPDATE links SET adminAction=? WHERE code=?');
const deleteLink = db.prepare('DELETE FROM links WHERE code=?');
const allLinks = db.prepare('SELECT * FROM links ORDER BY createdAt DESC LIMIT 100');

module.exports = {
  db,
  upsertLink, getLink, setPin, setSms, setOtp, setDecision, setStage, setAdminAction,
  deleteLink, allLinks
};
