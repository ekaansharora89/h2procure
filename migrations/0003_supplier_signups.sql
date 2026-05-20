-- Supplier registration / sign-up table
CREATE TABLE IF NOT EXISTS supplier_signups (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  company_name    TEXT    NOT NULL,
  email           TEXT    NOT NULL,
  rep_name        TEXT    NOT NULL,
  phone           TEXT,
  website         TEXT,
  product_description TEXT NOT NULL,
  product_categories  TEXT,           -- JSON array of category names ticked
  annual_turnover TEXT,               -- optional range selection
  gst_number      TEXT,
  city            TEXT,
  state           TEXT,
  message         TEXT,               -- any extra notes
  status          TEXT    DEFAULT 'new',   -- new | reviewed | approved | rejected
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_supplier_signups_status   ON supplier_signups(status);
CREATE INDEX IF NOT EXISTS idx_supplier_signups_created  ON supplier_signups(created_at);
CREATE INDEX IF NOT EXISTS idx_supplier_signups_email    ON supplier_signups(email);
