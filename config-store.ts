'use client'

// Store configuration in localStorage for easy setup
export interface AppConfig {
  supabaseUrl: string
  supabaseAnonKey: string
  razorpayKeyId: string
  razorpayKeySecret: string
}

const CONFIG_KEY = 'wallet_app_config'

export function saveConfig(config: AppConfig) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config))
  }
}

export function getConfig(): AppConfig | null {
  if (typeof window === 'undefined') return null
  
  const stored = localStorage.getItem(CONFIG_KEY)
  if (!stored) return null
  
  try {
    return JSON.parse(stored)
  } catch {
    return null
  }
}

export function isConfigured(): boolean {
  const config = getConfig()
  return !!(
    config?.supabaseUrl &&
    config?.supabaseAnonKey &&
    config?.razorpayKeyId &&
    config?.razorpayKeySecret
  )
}

export function clearConfig() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(CONFIG_KEY)
  }
}
