const MEMBERS_ = Object.freeze({'成員 A': '成員A明細', '成員 B': '成員B明細'});
const FIRST_DETAIL_ROW_ = 4;
const DETAIL_ROWS_ = 1000;
const LEDGER_ZONE_ = 'Asia/Taipei';

function doGet() {
  requireMember_();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('家庭記帳').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function requireMember_() {
  const config = PropertiesService.getScriptProperties();
  const ledgerId = config.getProperty('LEDGER_SPREADSHEET_ID');
  const email = Session.getActiveUser().getEmail().trim().toLowerCase();
  const members = JSON.parse(config.getProperty('LEDGER_MEMBERS') || '{}');
  const role = Object.prototype.hasOwnProperty.call(members, email) ? members[email] : '';
  if (!ledgerId || !email || !Object.prototype.hasOwnProperty.call(MEMBERS_, role)) {
    throw new Error('請使用已設定的 Google 帳號，並確認帳本與成員設定。');
  }
  return {ledgerId, role};
}

function openMemberLedger_() {
  const {ledgerId, role} = requireMember_();
  const book = SpreadsheetApp.openById(ledgerId);
  if (book.getSpreadsheetTimeZone() !== LEDGER_ZONE_) {
    throw new Error('請先將試算表時區設為台北。');
  }
  const detail = book.getSheetByName(MEMBERS_[role]);
  if (!detail || detail.getRange('A3').getDisplayValue() !== '消費日期' ||
      detail.getRange('J3').getDisplayValue() !== '來源識別碼') {
    throw new Error('明細分頁或欄位不符，請確認綁定的是空白總表範本。');
  }
  return {book, role, detail};
}

function readOptions_(book, role) {
  const config = book.getSheetByName('分類設定');
  const payments = book.getSheetByName('付款帳戶');
  if (!config || !payments) throw new Error('找不到分類設定或付款帳戶分頁。');
  const categories = new Map();
  for (const [owner, group, detail, , , , status] of config.getDataRange().getDisplayValues().slice(1, 501)) {
    if (owner !== role || !group || !detail || status !== '啟用') continue;
    if (!categories.has(group)) categories.set(group, new Set());
    categories.get(group).add(detail);
  }
  const accounts = new Set();
  for (const [owner, name, status] of payments.getDataRange().getDisplayValues().slice(1)) {
    if ((owner === role || owner === '共用') && name && status === '啟用') accounts.add(name);
  }
  return {
    categories: [...categories].map(([name, details]) => ({name, details: [...details]})),
    accounts: [...accounts]
  };
}

function getLedgerHome() {
  const {book, role, detail} = openMemberLedger_();
  const today = Utilities.formatDate(new Date(), LEDGER_ZONE_, 'yyyy-MM-dd');
  const rows = detail.getRange(FIRST_DETAIL_ROW_, 1, DETAIL_ROWS_, 17).getValues()
    .flatMap(([date, , group, category, amount, account, note, , , , , reportGroup, reportCategory, , , , trip]) => {
      if (!(date instanceof Date) || typeof amount !== 'number') return [];
      const day = Utilities.formatDate(date, LEDGER_ZONE_, 'yyyy-MM-dd');
      return [{date: day, group, category, amount, account, note, reportGroup, reportCategory, trip}];
    });
  return {role, today, rows, ...readOptions_(book, role)};
}

function submitLedgerExpense(input) {
  const {book, role, detail} = openMemberLedger_();
  const options = readOptions_(book, role);
  const {date, group, category, account, id} = input || {};
  const note = typeof input?.note === 'string' ? input.note.trim() : '';
  const amount = Number(input?.amount);
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(amount) || amount === 0 || Math.abs(amount) > 9999999.99 ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001 || note.length > 300 ||
      typeof id !== 'string' || !/^[a-f0-9-]{36}$/i.test(id) ||
      !options.accounts.includes(account) ||
      !options.categories.some(entry => entry.name === group && entry.details.includes(category))) {
    throw new Error('請核對日期、金額、分類與付款帳戶。');
  }
  const localDate = Utilities.parseDate(date, LEDGER_ZONE_, 'yyyy-MM-dd');
  if (Utilities.formatDate(localDate, LEDGER_ZONE_, 'yyyy-MM-dd') !== date) {
    throw new Error('日期無效。');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const values = detail.getRange(FIRST_DETAIL_ROW_, 1, DETAIL_ROWS_, 10).getValues();
    const receipt = 'mobile-' + id;
    if (values.some(row => row[9] === receipt)) return {saved: true};
    const rowIndex = values.findIndex(row => row.every(value => value === ''));
    if (rowIndex < 0) throw new Error('明細已達範本預留容量。');
    const target = detail.getRange(FIRST_DETAIL_ROW_ + rowIndex, 1, 1, 10);
    target.setValues([[localDate, role, literalText_(group), literalText_(category), amount,
      literalText_(account), literalText_(note), '手機', '', receipt]]);
    SpreadsheetApp.flush();
    if (target.getValues()[0][9] !== receipt) throw new Error('尚未確認寫入，可再次送出以核對。');
    return {saved: true};
  } finally {
    lock.releaseLock();
  }
}

function literalText_(value) {
  return /^['=+\-@]/.test(value) ? "'" + value : value;
}
