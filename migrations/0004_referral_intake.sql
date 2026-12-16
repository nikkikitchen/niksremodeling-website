CREATE TABLE IF NOT EXISTS referral_enquiries (
 id TEXT PRIMARY KEY,
 request_key TEXT NOT NULL UNIQUE,
 fingerprint TEXT NOT NULL,
 customer_name TEXT NOT NULL,
 phone TEXT NOT NULL DEFAULT '',
 email TEXT NOT NULL DEFAULT '',
 town TEXT NOT NULL,
 zip TEXT NOT NULL DEFAULT '',
 details TEXT NOT NULL,
 contact_consent INTEGER NOT NULL CHECK(contact_consent=1),
 sharing_consent INTEGER NOT NULL CHECK(sharing_consent IN (0,1)),
 status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','verified','contacted','matched','closed')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS referral_owner_notices (
 enquiry_id TEXT PRIMARY KEY REFERENCES referral_enquiries(id),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sent','failed')),
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS referral_enquiries_recent ON referral_enquiries(created_at DESC);
