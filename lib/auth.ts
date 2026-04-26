import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { supabaseAdmin } from './supabase'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const JWT_EXPIRES_IN = '7d'

/**
 * Hash password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(password, salt)
}

/**
 * Compare password with hash
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Generate JWT token
 */
export function generateToken(userId: string, role: string): string {
  return jwt.sign(
    {
      userId,
      role,
      iat: Math.floor(Date.now() / 1000),
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  )
}

/**
 * Verify JWT token
 */
export function verifyToken(token: string): { userId: string; role: string } | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId: string
      role: string
      iat: number
    }
    return { userId: decoded.userId, role: decoded.role }
  } catch (error) {
    return null
  }
}

/**
 * Register a new user
 */
export async function registerUser(
  email: string,
  password: string,
  fullName: string,
  role: 'patient' | 'provider' | 'admin' = 'patient'
) {
  try {
    const passwordHash = await hashPassword(password)

    const { data, error } = await supabaseAdmin
      .from('users')
      .insert([
        {
          email,
          password_hash: passwordHash,
          full_name: fullName,
          role,
          is_active: true,
        },
      ])
      .select()
      .single()

    if (error) throw error

    // Create patient or provider profile based on role
    if (role === 'patient') {
      await supabaseAdmin.from('patients').insert([
        {
          user_id: data.id,
        },
      ])
    } else if (role === 'provider') {
      // For providers, license_number will need to be updated separately
      await supabaseAdmin.from('providers').insert([
        {
          user_id: data.id,
          license_number: 'PENDING', // Placeholder
        },
      ])
    }

    return { user: data, token: generateToken(data.id, role) }
  } catch (error) {
    console.error('Registration error:', error)
    throw error
  }
}

/**
 * Login user
 */
export async function loginUser(email: string, password: string) {
  try {
    const { data: users, error: fetchError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (fetchError || !users) {
      throw new Error('Invalid email or password')
    }

    if (!users.is_active) {
      throw new Error('Account is inactive')
    }

    const isPasswordValid = await comparePassword(password, users.password_hash)
    if (!isPasswordValid) {
      throw new Error('Invalid email or password')
    }

    // Update last login
    await supabaseAdmin
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', users.id)

    const token = generateToken(users.id, users.role)

    return {
      user: {
        id: users.id,
        email: users.email,
        full_name: users.full_name,
        role: users.role,
        avatar_url: users.avatar_url,
      },
      token,
    }
  } catch (error) {
    console.error('Login error:', error)
    throw error
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string) {
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Get user error:', error)
    return null
  }
}

/**
 * Log audit action
 */
export async function logAudit(
  userId: string | null,
  action: string,
  resourceType?: string,
  resourceId?: string,
  changes?: Record<string, any>,
  ipAddress?: string,
  userAgent?: string
) {
  try {
    await supabaseAdmin.from('audit_logs').insert([
      {
        user_id: userId,
        action,
        resource_type: resourceType,
        resource_id: resourceId,
        changes,
        ip_address: ipAddress,
        user_agent: userAgent,
      },
    ])
  } catch (error) {
    console.error('Audit log error:', error)
  }
}
