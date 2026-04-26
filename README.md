# Telemedicine Platform with Fitbit Integration

A comprehensive telemedicine platform that enables patients to track health metrics from Fitbit wearables and connect with healthcare providers for remote monitoring and consultation.

## Features

### For Patients
- **Health Dashboard**: View real-time health metrics from connected Fitbit devices
- **Fitbit Integration**: Connect via OAuth 2.0 (PKCE) or Bluetooth for automatic data sync
- **Health Metrics Tracking**:
  - Heart Rate & Heart Rate Variability
  - Sleep Duration & Quality
  - Blood Oxygen (SpO₂)
  - Body Temperature
  - Daily Steps & Activity
- **Data Visualization**: Charts and trends over time

### For Healthcare Providers
- **Patient Management**: View and manage assigned patients
- **Health Monitoring**: Real-time access to patient health metrics
- **Patient Assignment**: Add patients by email address
- **Secure Access**: Only view authorized patient data

### For Administrators
- **User Management**: View, activate, or deactivate users
- **System Statistics**: Monitor platform usage and metrics
- **Audit Logs**: Track system activity for compliance
- **Platform Overview**: Dashboard with key metrics

## Tech Stack

### Frontend
- **Framework**: Next.js 16 with React 19
- **UI Components**: shadcn/ui with Radix UI
- **Styling**: Tailwind CSS v4
- **State Management**: Hooks + API calls
- **Charts**: Recharts

### Backend
- **Runtime**: Node.js on Vercel
- **API**: Next.js API Routes
- **Database**: PostgreSQL via Supabase
- **Authentication**: JWT with bcrypt password hashing
- **Security**: HTTPS, HTTP-only cookies, CORS

### External Integrations
- **Fitbit API**: OAuth 2.0 with PKCE flow for health data
- **Supabase**: PostgreSQL database + authentication helpers

## Database Schema

### Core Tables
- **users**: Base user accounts with roles (patient, provider, admin)
- **patients**: Patient-specific profiles and medical info
- **providers**: Healthcare provider profiles and credentials
- **doctor_patient_relationships**: Links between providers and patients
- **health_metrics**: Time-series health data from Fitbit
- **fitbit_tokens**: Secure OAuth token storage
- **audit_logs**: HIPAA-compliant activity logging
- **sessions**: User session management

## Setup Instructions

### Prerequisites
- Node.js 18+ 
- npm package manager
- Supabase account (free tier available)
- Fitbit Developer account (for OAuth credentials)

### 1. Environment Setup

Create a `.env.local` file in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Fitbit OAuth
NEXT_PUBLIC_FITBIT_CLIENT_ID=your-fitbit-client-id
FITBIT_CLIENT_SECRET=your-fitbit-client-secret
NEXT_PUBLIC_FITBIT_REDIRECT_URI=http://localhost:3000/api/fitbit/callback

# JWT
JWT_SECRET=your-secure-random-secret-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### 2. Supabase Database Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor in your Supabase dashboard
3. Run the SQL script from `scripts/01-base-schema.sql`
4. Copy your credentials to `.env.local`

**Important**: Before deploying, enable Row Level Security (RLS) policies in Supabase. See the schema file for RLS policy templates.

### 3. Fitbit OAuth Setup

1. Go to [Fitbit Developer](https://dev.fitbit.com/)
2. Create a new OAuth 2.0 application
3. Set Redirect URIs:
   - Development: `http://localhost:3000/api/fitbit/callback`
   - Production: `https://yourdomain.com/api/fitbit/callback`
4. Copy Client ID and Client Secret to `.env.local`

### 4. Install Dependencies

```bash
pnpm install
```

### 5. Run Development Server

```bash
pnpm dev
```

Visit `http://localhost:3000` to access the application.

## Demo Credentials

For testing without real Fitbit devices, use these demo accounts:

- **Patient**: 
  - Email: `patient@example.com`
  - Password: `password123`
  
- **Provider**: 
  - Email: `doctor@example.com`
  - Password: `password123`
  
- **Admin**: 
  - Email: `admin@example.com`
  - Password: `password123`

### Creating Demo Accounts

Run this in your Supabase SQL editor to create demo users:

```sql
-- Create demo patient
INSERT INTO users (email, password_hash, full_name, role, is_active)
VALUES (
  'patient@example.com',
  '$2a$10$...',  -- bcrypt hash of 'password123'
  'John Doe',
  'patient',
  true
);

INSERT INTO patients (user_id) VALUES ((SELECT id FROM users WHERE email = 'patient@example.com'));

-- Similar for provider and admin accounts
```

## Project Structure

```
/app
  /api
    /auth              # Authentication routes
    /admin            # Admin panel API
    /provider         # Provider API
    /patient          # Patient API
    /fitbit           # Fitbit integration
    /user             # User profile API
  /auth
    /login            # Login page
    /register         # Registration page
  /patient
    /dashboard        # Patient dashboard
  /provider
    /dashboard        # Provider dashboard
  /admin
    /dashboard        # Admin dashboard

/components
  /ui               # shadcn/ui components
  health-metrics.tsx

/lib
  auth.ts           # Authentication utilities
  fitbit.ts         # Fitbit integration
  supabase.ts       # Supabase client

/scripts
  01-base-schema.sql # Database schema
```

## Authentication Flow

### Registration
1. User submits email, password, name, and role
2. Password hashed with bcrypt
3. User created in database
4. Patient or Provider profile auto-created
5. JWT token generated and set as HTTP-only cookie

### Login
1. User submits email and password
2. Password verified against bcrypt hash
3. JWT token generated
4. Token set as HTTP-only cookie
5. User redirected to role-specific dashboard

### Token Verification
- Middleware validates JWT on protected routes
- User info added to request headers
- Expired tokens redirect to login

## Fitbit Integration

### OAuth Flow (Web)
1. User clicks "Connect Fitbit"
2. PKCE code challenge generated
3. Redirect to Fitbit authorization
4. User approves scope permissions
5. Callback with authorization code
6. Exchange code for access token
7. Store tokens securely in database
8. Auto-sync health metrics

### Bluetooth Flow (Coming Soon)
- Native mobile app bridge
- Direct Bluetooth connection
- Real-time data sync
- No internet required for local operations

### Token Management
- Access tokens stored encrypted
- Refresh tokens for long-term access
- Automatic refresh on expiration
- Audit logs for token access

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Patient
- `GET /api/patient/metrics` - Get user's health metrics
- `POST /api/patient/sync-metrics` - Sync Fitbit data

### Provider
- `GET /api/provider/patients` - Get assigned patients
- `GET /api/provider/patient/[id]/metrics` - Get patient metrics
- `POST /api/provider/add-patient` - Add patient by email

### Admin
- `GET /api/admin/stats` - System statistics
- `GET /api/admin/users` - All users
- `PUT /api/admin/user/[id]/status` - Toggle user status

### Fitbit
- `GET /api/fitbit/status` - Check connection status
- `GET /api/fitbit/auth` - Initiate OAuth flow
- `GET /api/fitbit/callback` - OAuth callback handler

### User
- `GET /api/user/profile` - Get current user profile

## Security Considerations

### Implemented
- ✅ Password hashing with bcrypt
- ✅ JWT tokens (7-day expiry)
- ✅ HTTP-only cookies
- ✅ PKCE flow for Fitbit OAuth
- ✅ Input validation
- ✅ Audit logging
- ✅ CORS protection
- ✅ Secure Supabase token storage

### Before Production Deployment
- [ ] Enable Supabase Row Level Security (RLS)
- [ ] Configure environment variables securely
- [ ] Set up HTTPS (automatic on Vercel)
- [ ] Enable database encryption
- [ ] Implement rate limiting
- [ ] Add email verification
- [ ] Set up monitoring and alerting
- [ ] Conduct security audit
- [ ] Obtain HIPAA Business Associate Agreement
- [ ] Configure HIPAA-compliant logging

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Connect GitHub to Vercel at [vercel.com](https://vercel.com)
3. Configure environment variables in project settings
4. Deploy automatically on push

```bash
git push origin main
```

### Environment Variables in Vercel
Set the same `.env.local` variables in Vercel project settings under "Environment Variables".

## Monitoring and Logs

- **Server Logs**: Check Vercel dashboard for runtime errors
- **Database Logs**: View in Supabase SQL Editor
- **API Monitoring**: Use Vercel Analytics
- **Audit Trail**: Query `audit_logs` table for compliance

## Troubleshooting

### Fitbit Connection Issues
- Verify `FITBIT_CLIENT_ID` and `FITBIT_CLIENT_SECRET` are correct
- Check redirect URI matches in Fitbit Developer dashboard
- Ensure user has activated Fitbit account

### Database Connection Errors
- Verify Supabase credentials in `.env.local`
- Check database is running in Supabase dashboard
- Ensure user has permission to access tables

### Authentication Failures
- Clear browser cookies
- Check JWT_SECRET is set
- Verify token not expired

## Roadmap

### Phase 2
- [ ] Apple HealthKit integration
- [ ] Google Health API (replace deprecated Fitbit Web API)
- [ ] Video consultation features
- [ ] Prescription management
- [ ] Real-time alerts for abnormal metrics
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and reports

### Phase 3
- [ ] Insurance integration
- [ ] Multi-language support
- [ ] Accessibility improvements
- [ ] Advanced search and filtering
- [ ] Export data as PDF/CSV

## Important Notes

### Fitbit API Deprecation
The Fitbit Web API is being deprecated in September 2026. Plan to migrate to the Google Health API before then. The infrastructure is designed to support multiple health data sources.

### HIPAA Compliance
This platform handles Protected Health Information (PHI). Before production:
- Implement full HIPAA compliance
- Get Business Associate Agreements (BAAs)
- Enable audit logging
- Implement access controls
- Set up breach notification procedures

### Data Privacy
- All passwords hashed and salted
- Health data encrypted in transit (HTTPS)
- Tokens stored securely in HTTP-only cookies
- Audit logs track all data access
- Users can request data deletion

## Contributing

To contribute to this project:
1. Create a feature branch
2. Make your changes
3. Submit a pull request with description

## License

This project is provided as-is for educational and development purposes.

## Support

For issues or questions:
1. Check this README
2. Review API documentation in code comments
3. Check Supabase and Fitbit official docs
4. Open an issue with detailed description

## Key Files Reference

- `/lib/auth.ts` - Authentication logic
- `/lib/fitbit.ts` - Fitbit API integration
- `/middleware.ts` - Route protection
- `/scripts/01-base-schema.sql` - Database schema
- `/app/page.tsx` - Landing page
- `/app/patient/dashboard/page.tsx` - Patient UI
- `/app/provider/dashboard/page.tsx` - Provider UI
- `/app/admin/dashboard/page.tsx` - Admin UI
