-- Run this once in Supabase SQL Editor before enabling the WhatsApp webhook.
ALTER TABLE messages ADD COLUMN IF NOT EXISTS external_id VARCHAR(255) UNIQUE;
CREATE INDEX IF NOT EXISTS idx_contacts_org_phone ON contacts(org_id, phone);
