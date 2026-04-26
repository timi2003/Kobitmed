# Quick Start Guide

Get the telemedicine platform running in 5 minutes!

## Step 1: Install Dependencies (2 minutes)

```bash
npm install
```

## Step 2: Set Up Supabase (2 minutes)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Copy these from your project dashboard:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - Anon Key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Service Role Key → `SUPABASE_SERVICE_ROLE_KEY`

4. Open SQL Editor in Supabase and copy-paste this script:

```sql
-- Create ENUM types
CREATE TYPE IF NOT EXISTS user_role AS ENUM ('patient', 'provider', 'admin');
CREATE TYPE IF NOT EXISTS metric_type AS ENUM ('heart_rate', 'heart_rate_variability', 'sleep_duration', 'sleep_quality', 'sleep_stages', 'sp_o2', 'temperature', 'steps', 'activity');

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'patient',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT TRUE
);

-- Patients table
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date_of_birth DATE,
  gender VARCHAR(50),
  blood_type VARCHAR(10),
  medical_conditions TEXT,
  allergies TEXT,
  emergency_contact_name VARCHAR(255),
  emergency_contact_phone VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Providers table
CREATE TABLE IF NOT EXISTS providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  license_number VARCHAR(255) UNIQUE NOT NULL,
  specialization VARCHAR(255),
  clinic_name VARCHAR(255),
  clinic_address TEXT,
  phone_number VARCHAR(20),
  bio TEXT,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Doctor-Patient relationships
CREATE TABLE IF NOT EXISTS doctor_patient_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(provider_id, patient_id)
);

-- Fitbit OAuth tokens
CREATE TABLE IF NOT EXISTS fitbit_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  scope TEXT,
  token_type VARCHAR(50),
  connection_method VARCHAR(50),
  fitbit_user_id VARCHAR(255),
  last_synced TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Health metrics data
CREATE TABLE IF NOT EXISTS health_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  metric_type metric_type NOT NULL,
  value FLOAT NOT NULL,
  unit VARCHAR(50),
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,
  source VARCHAR(100),
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  resource_type VARCHAR(100),
  resource_id UUID,
  changes JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address TEXT,
  user_agent TEXT
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_providers_user_id ON providers(user_id);
CREATE INDEX IF NOT EXISTS idx_doctor_patient ON doctor_patient_relationships(provider_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_fitbit_tokens_user ON fitbit_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_health_metrics_user ON health_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_health_metrics_time ON health_metrics(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
```

## Step 3: Create Environment File

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx
JWT_SECRET=your-secure-secret-key
```

For Fitbit (optional for demo):
```
NEXT_PUBLIC_FITBIT_CLIENT_ID=230XXX
FITBIT_CLIENT_SECRET=your-secret
NEXT_PUBLIC_FITBIT_REDIRECT_URI=http://localhost:3000/api/fitbit/callback
```

## Step 4: Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

## Step 5: Create Test Accounts

Sign up through the registration page:

1. **Patient Account**
   - Name: John Doe
   - Email: patient@example.com
   - Password: password123
   - Role: Patient

2. **Provider Account** (optional)
   - Name: Dr. Jane Smith
   - Email: doctor@example.com
   - Password: password123
   - Role: Healthcare Provider

## What You Can Do Now

### Patient Dashboard
1. Login as patient
2. View empty health metrics (no Fitbit connected)
3. Click "Connect Fitbit" to start the OAuth flow (requires Fitbit account)
4. Once connected, metrics will sync automatically

### Provider Dashboard
1. Login as provider
2. Click "Add Patient"
3. Enter patient email to view their metrics
4. See real-time health data from connected devices

## Next Steps

1. **Connect Fitbit** (optional):
   - Create Fitbit developer account at dev.fitbit.com
   - Add your Client ID and Secret to `.env.local`
   - Connect your Fitbit device through the dashboard

2. **Deploy to Vercel** (when ready for production):
   - Push code to GitHub
   - Connect repo to Vercel at vercel.com
   - Set environment variables in project settings
   - Deploy!

3. **Enable HIPAA Compliance**:
   - Read the HIPAA section in README.md
   - Set up proper audit logging
   - Enable encryption at rest
   - Get Business Associate Agreements (BAAs)

## Troubleshooting

**Port already in use:**
```bash
npm run dev -- -p 3001
```

**Database connection error:**
- Verify Supabase credentials in `.env.local`
- Check database is running in Supabase dashboard

**Can't sign up:**
- Check browser console for errors
- Verify Supabase credentials are correct
- Ensure tables were created successfully

## File Structure Overview

```
app/
├── page.tsx                 # Landing page
├── auth/
│   ├── login/page.tsx      # Login page
│   └── register/page.tsx    # Registration page
├── patient/
│   └── dashboard/page.tsx   # Patient dashboard
├── provider/
│   └── dashboard/page.tsx   # Provider dashboard
├── admin/
│   └── dashboard/page.tsx   # Admin dashboard
└── api/
    ├── auth/               # Authentication endpoints
    ├── patient/            # Patient endpoints
    ├── provider/           # Provider endpoints
    └── fitbit/             # Fitbit integration

lib/
├── auth.ts                 # Authentication utilities
├── fitbit.ts              # Fitbit API integration
└── supabase.ts            # Supabase client

components/
└── health-metrics.tsx     # Shared health metrics display
```

## Default Credentials (If Using Demo Data)

After setup, you can use:

- **Patient**: patient@example.com / password123
- **Provider**: doctor@example.com / password123  
- **Admin**: admin@example.com / password123

## Support

- Check README.md for detailed documentation
- Review code comments in `/lib` for implementation details
- Visit Supabase docs: https://supabase.com/docs
- Visit Fitbit API docs: https://dev.fitbit.com/build/reference/web-api

Enjoy building your telemedicine platform! 🏥💻
