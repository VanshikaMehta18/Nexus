-- Create the transactions table
create table transactions (
  id uuid primary key default gen_random_uuid(),
  "principalValue" numeric not null,
  "assetDescription" text not null,
  proposer text not null,
  counterparty text not null,
  "feePercentage" numeric not null,
  "agentFee" numeric not null,
  "asset1Status" text not null default 'Pending',
  "asset2Status" text not null default 'Pending',
  status text not null default 'ContractGenerated',
  "createdAt" timestamp with time zone default timezone('utc'::text, now()) not null,
  "completedAt" timestamp with time zone
);

-- Enable Row Level Security (RLS)
alter table transactions enable row level security;

-- Create a policy that allows anyone to read/write for this hackathon demo
-- In a real app, you would restrict this based on authenticated user IDs
create policy "Public Access"
on transactions
for all
using (true)
with check (true);
