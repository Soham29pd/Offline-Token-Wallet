'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { saveConfig } from '@/lib/config-store'
import { Database, CreditCard, CheckCircle, ExternalLink, Eye, EyeOff } from 'lucide-react'

interface SetupWizardProps {
  onComplete: () => void
}

export function SetupWizard({ onComplete }: SetupWizardProps) {
  const [supabaseUrl, setSupabaseUrl] = useState('')
  const [supabaseAnonKey, setSupabaseAnonKey] = useState('')
  const [razorpayKeyId, setRazorpayKeyId] = useState('')
  const [razorpayKeySecret, setRazorpayKeySecret] = useState('')
  const [showSecrets, setShowSecrets] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('supabase')

  const handleSave = () => {
    setError('')

    // Validate inputs
    if (!supabaseUrl || !supabaseAnonKey) {
      setError('Please fill in all Supabase fields')
      setActiveTab('supabase')
      return
    }

    if (!razorpayKeyId || !razorpayKeySecret) {
      setError('Please fill in all Razorpay fields')
      setActiveTab('razorpay')
      return
    }

    // Validate URL format
    try {
      new URL(supabaseUrl)
    } catch {
      setError('Please enter a valid Supabase URL (e.g., https://xxxxx.supabase.co)')
      setActiveTab('supabase')
      return
    }

    // Save configuration
    saveConfig({
      supabaseUrl,
      supabaseAnonKey,
      razorpayKeyId,
      razorpayKeySecret,
    })

    // Reload to apply new config
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-3xl font-bold">Welcome to Offline Wallet</CardTitle>
          <CardDescription className="text-base">
            Configure your wallet in 2 simple steps - no hidden menus needed!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="supabase" className="gap-2">
                <Database className="h-4 w-4" />
                Step 1: Database
              </TabsTrigger>
              <TabsTrigger value="razorpay" className="gap-2">
                <CreditCard className="h-4 w-4" />
                Step 2: Payments
              </TabsTrigger>
            </TabsList>

            <TabsContent value="supabase" className="space-y-4 mt-6">
              <div className="space-y-4">
                <div className="bg-primary/10 p-4 rounded-lg space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Database className="h-4 w-4" />
                    Get your Supabase credentials
                  </h3>
                  <ol className="text-sm space-y-1 ml-6 list-decimal">
                    <li>
                      Go to{' '}
                      <a
                        href="https://supabase.com/dashboard"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline font-semibold inline-flex items-center gap-1"
                      >
                        Supabase Dashboard
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                    <li>Create a new project (or select existing one)</li>
                    <li>Go to Project Settings → API</li>
                    <li>Copy the <strong>Project URL</strong> and <strong>anon/public key</strong></li>
                  </ol>
                </div>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="supabase-url">Supabase Project URL</Label>
                    <Input
                      id="supabase-url"
                      type="url"
                      placeholder="https://xxxxx.supabase.co"
                      value={supabaseUrl}
                      onChange={(e) => setSupabaseUrl(e.target.value.trim())}
                      className="font-mono text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="supabase-key">Supabase Anon Key</Label>
                    <div className="relative">
                      <Input
                        id="supabase-key"
                        type={showSecrets ? 'text' : 'password'}
                        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                        value={supabaseAnonKey}
                        onChange={(e) => setSupabaseAnonKey(e.target.value.trim())}
                        className="font-mono text-sm pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowSecrets(!showSecrets)}
                      >
                        {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={() => setActiveTab('razorpay')}
                  className="w-full"
                  disabled={!supabaseUrl || !supabaseAnonKey}
                >
                  Continue to Payment Setup
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="razorpay" className="space-y-4 mt-6">
              <div className="space-y-4">
                <div className="bg-primary/10 p-4 rounded-lg space-y-2">
                  <h3 className="font-semibold flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Get your Razorpay API keys
                  </h3>
                  <ol className="text-sm space-y-1 ml-6 list-decimal">
                    <li>
                      Go to{' '}
                      <a
                        href="https://dashboard.razorpay.com/app/keys"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline font-semibold inline-flex items-center gap-1"
                      >
                        Razorpay API Keys
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </li>
                    <li>Sign up or log in to your Razorpay account</li>
                    <li>Switch to <strong>Test Mode</strong> (for development)</li>
                    <li>Copy both <strong>Key ID</strong> and <strong>Key Secret</strong></li>
                  </ol>
                </div>

                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="razorpay-id">Razorpay Key ID</Label>
                    <Input
                      id="razorpay-id"
                      type="text"
                      placeholder="rzp_test_xxxxxxxxxxxxx"
                      value={razorpayKeyId}
                      onChange={(e) => setRazorpayKeyId(e.target.value.trim())}
                      className="font-mono text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="razorpay-secret">Razorpay Key Secret</Label>
                    <div className="relative">
                      <Input
                        id="razorpay-secret"
                        type={showSecrets ? 'text' : 'password'}
                        placeholder="xxxxxxxxxxxxxxxxxxxxxxxx"
                        value={razorpayKeySecret}
                        onChange={(e) => setRazorpayKeySecret(e.target.value.trim())}
                        className="font-mono text-sm pr-10"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3"
                        onClick={() => setShowSecrets(!showSecrets)}
                      >
                        {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => setActiveTab('supabase')} variant="outline" className="flex-1">
                    Back
                  </Button>
                  <Button
                    onClick={handleSave}
                    className="flex-1 gap-2"
                    disabled={!razorpayKeyId || !razorpayKeySecret}
                  >
                    <CheckCircle className="h-4 w-4" />
                    Complete Setup
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <Alert>
            <AlertDescription className="text-xs text-muted-foreground">
              <strong>Security Note:</strong> Your credentials are stored locally in your browser only.
              For production use, configure environment variables properly.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
