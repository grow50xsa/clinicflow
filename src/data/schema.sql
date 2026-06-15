-- ClinicFlow Supabase PostgreSQL Multi-Tenant Schema (Option 1 RLS)
-- Enables secure isolation using Row Level Security (RLS) policies

-- Enable UUID generation extension
create extension if not exists "uuid-ossp";

-- 1. CLINICTORGANIZATIONS TABLE
create table if not exists organizations (
  id varchar primary key,
  name varchar not null,
  city varchar not null,
  logo varchar,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on organizations
alter table organizations enable row level security;

-- All authenticated roles can read clinics, but modifications are restricted
create policy "Read clinics availability" on organizations
  for select using (true);

create policy "Write clinics configuration" on organizations
  for all using (true); -- Custom authentication check can go here (e.g. auth.role() = 'service_role')


-- 2. PATIENT FILES TABLE
create table if not exists patients (
  id uuid default uuid_generate_v4() primary key,
  clinic_id varchar references organizations(id) on delete cascade not null,
  name varchar not null,
  age integer not null,
  gender varchar not null,
  whatsapp varchar not null,
  email varchar not null,
  city varchar not null,
  notes text,
  avatar_url varchar,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on patients
alter table patients enable row level security;

-- Isolation Policy: Filter rows by the current request's tenant setting or JWT claim
create policy "Clinic Tenant Isolation for Patients" on patients
  for all using (
    clinic_id = coalesce(
      current_setting('app.current_clinic_id', true),
      (auth.jwt() ->> 'clinic_id')
    )
  );


-- 3. APPOINTMENTS TABLE
create table if not exists appointments (
  id uuid default uuid_generate_v4() primary key,
  clinic_id varchar references organizations(id) on delete cascade not null,
  patient_id uuid references patients(id) on delete cascade not null,
  service varchar not null,
  practitioner varchar not null,
  appt_date date not null,
  appt_time varchar not null,
  status varchar not null, -- Confirmed, Pending AI Auto-Confirm, Completed, Cancelled
  assigned_room varchar,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on appointments
alter table appointments enable row level security;

-- Isolation Policy: Filter appointments by clinic_id
create policy "Clinic Tenant Isolation for Appointments" on appointments
  for all using (
    clinic_id = coalesce(
      current_setting('app.current_clinic_id', true),
      (auth.jwt() ->> 'clinic_id')
    )
  );


-- 4. CLINICAL ENCOUNTERS TABLE
create table if not exists encounters (
  id uuid default uuid_generate_v4() primary key,
  clinic_id varchar references organizations(id) on delete cascade not null,
  patient_id uuid references patients(id) on delete cascade not null,
  visit_date date not null,
  service varchar not null,
  practitioner varchar not null,
  cost numeric not null,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on encounters
alter table encounters enable row level security;

-- Isolation Policy: Filter encounters by clinic_id
create policy "Clinic Tenant Isolation for Encounters" on encounters
  for all using (
    clinic_id = coalesce(
      current_setting('app.current_clinic_id', true),
      (auth.jwt() ->> 'clinic_id')
    )
  );
