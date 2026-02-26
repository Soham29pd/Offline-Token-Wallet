'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/auth-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Wallet, Plus, RefreshCw, LogOut, CreditCard, History, QrCode } from 'lucide-react'
import { AddMoneyDialog } from './add-money-dialog'
import { PaymentDialog } from './payment-dialog'
import { TransactionList } from './transaction-list'
import { useToast } from '@/hooks/use-toast'

type WalletData = {
  id: string
  total_balance: number
  available_balance: number
  pending_balance: number
}

type Token = {
  id: string
  amount: number
  status: string
  created_at: string
  expires_at: string
}

export function WalletDashboard() {
  const { user, signOut } = useAuth()
  const [wallet, setWallet] = useState<WalletData | null>(null)
  const [tokens, setTokens] = useState<Token[]>([])
  const [loading, setLoading] = useState(true)
  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [showTransactions, setShowTransactions] = useState(false)
  const { toast } = useToast()
  const supabase = createClient()

  const loadWalletData = async () => {
    if (!user) return

    try {
      // Get or create wallet
      let { data: walletData } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (!walletData) {
        const { data: newWallet } = await supabase
          .from('wallets')
          .insert({ user_id: user.id })
          .select()
          .single()
        walletData = newWallet
      }

      setWallet(walletData)

      // Get tokens
      const { data: tokensData } = await supabase
        .from('tokens')
        .select('*')
        .eq('wallet_id', walletData.id)
        .order('created_at', { ascending: false })

      setTokens(tokensData || [])
    } catch (error) {
      console.error('Error loading wallet:', error)
      toast({
        title: 'Error',
        description: 'Failed to load wallet data',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWalletData()

    // Subscribe to wallet changes
    const channel = supabase
      .channel('wallet-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'wallets',
          filter: `user_id=eq.${user?.id}`,
        },
        () => {
          loadWalletData()
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tokens',
        },
        () => {
          loadWalletData()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const availableTokens = tokens.filter((t) => t.status === 'available')
  const pendingTokens = tokens.filter((t) => t.status === 'pending')
  const spentTokens = tokens.filter((t) => t.status === 'spent')

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <Wallet className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Offline Wallet</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={() => signOut()}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>

      <div className="container mx-auto max-w-4xl p-4 space-y-6">
        {/* Balance Card */}
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
          <CardHeader>
            <CardTitle className="text-lg">Wallet Balance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold tabular-nums">
                ₹{wallet?.available_balance?.toLocaleString('en-IN') || 0}
              </span>
              <span className="text-muted-foreground">available</span>
            </div>
            {wallet && wallet.pending_balance > 0 && (
              <div className="text-sm text-muted-foreground">
                ₹{wallet.pending_balance.toLocaleString('en-IN')} pending sync
              </div>
            )}
            <div className="flex gap-2">
              <Button onClick={() => setIsAddMoneyOpen(true)} className="flex-1">
                <Plus className="mr-2 h-4 w-4" />
                Add Money
              </Button>
              <Button onClick={() => setIsPaymentOpen(true)} variant="outline" className="flex-1">
                <QrCode className="mr-2 h-4 w-4" />
                Pay
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Token Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">My Tokens</CardTitle>
              <Button variant="ghost" size="sm" onClick={loadWalletData}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">Available</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold tabular-nums">{availableTokens.length}</span>
                  <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                    Active
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">Pending</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold tabular-nums">{pendingTokens.length}</span>
                  <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                    Syncing
                  </Badge>
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground">Spent</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold tabular-nums">{spentTokens.length}</span>
                  <Badge variant="outline" className="bg-muted text-muted-foreground">
                    Used
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => setShowTransactions(!showTransactions)}
            >
              <History className="mr-2 h-4 w-4" />
              {showTransactions ? 'Hide' : 'View'} Transaction History
            </Button>
          </CardContent>
        </Card>

        {/* Transaction History */}
        {showTransactions && wallet && <TransactionList walletId={wallet.id} />}
      </div>

      <AddMoneyDialog
        open={isAddMoneyOpen}
        onOpenChange={setIsAddMoneyOpen}
        onSuccess={loadWalletData}
      />
      <PaymentDialog
        open={isPaymentOpen}
        onOpenChange={setIsPaymentOpen}
        availableBalance={wallet?.available_balance || 0}
        onSuccess={loadWalletData}
      />
    </div>
  )
}
