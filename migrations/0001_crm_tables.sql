-- CRM Tables Migration
-- Task: ca57fae6-3047-4b09-accb-e29750f27623

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  email text,
  phone text,
  company text,
  status text DEFAULT 'lead' CHECK (status IN ('lead', 'prospect', 'customer', 'churned')),
  notes text,
  user_id uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Deals table
CREATE TABLE IF NOT EXISTS deals (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  value numeric(12,2) DEFAULT 0,
  stage text DEFAULT 'prospect' CHECK (stage IN ('prospect', 'proposal', 'negotiation', 'closed_won', 'closed_lost')),
  notes text,
  user_id uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('call', 'email', 'meeting', 'note')),
  description text,
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  deal_id uuid REFERENCES deals(id) ON DELETE SET NULL,
  user_id uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS customers_user_id_idx ON customers(user_id);
CREATE INDEX IF NOT EXISTS deals_customer_id_idx ON deals(customer_id);
CREATE INDEX IF NOT EXISTS activities_customer_id_idx ON activities(customer_id);
