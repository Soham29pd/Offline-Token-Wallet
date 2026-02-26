'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { Loader2, CheckCircle2 } from 'lucide-react'

type PaymentDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  availableBalance: number
  onSuccess: () => void
}

export function PaymentDialog({ open, onOpenChange, availableBalance, onSuccess }: PaymentDialogProps) {
  const [amount, setAmount] = useState('')
  const [merchantName, setMerchantName] = useState('')
  const [merchantId, setMerchantId] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const { toast } = useToast()

  const handlePayment = async () => {
    const amountNum = parseFloat(amount)
    if (!amountNum || amountNum <= 0) {
      toast({
        title: 'Invalid Amount',
        description: 'Please enter a valid amount',
        variant: 'destructive',
      })
      return
    }

    if (amountNum > availableBalance) {
      toast({
        title: 'Insufficient Balance',
        description: 'You do not have enough balance for this payment',
        variant: 'destructive',
      })
      return
    }

    if (!merchantName) {
      toast({
        title: 'Merchant Required',
        description: 'Please enter merchant name',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/process-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: amountNum,
          merchant_name: merchantName,
          merchant_id: merchantId || `MERCH_${Date.now()}`,
          payment_method: 'offline_token',
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Payment failed')
      }

      setSuccess(true)
      toast({
        title: 'Payment Successful!',
        description: `Paid ₹${amountNum} to ${merchantName}`,
      })

      setTimeout(() => {
        onSuccess()
        onOpenChange(false)
        setAmount('')
        setMerchantName('')
        setMerchantId('')
        setSuccess(false)
      }, 2000)
    } catch (error: any) {
      toast({
        title: 'Payment Failed',
        description: error.message || 'Failed to process payment',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Make Payment</DialogTitle>
          <DialogDescription>
            Pay using your wallet tokens. Available balance: ₹{availableBalance.toLocaleString('en-IN')}
          </DialogDescription>
        </DialogHeader>
        {success ? (
          <div className="flex flex-col items-center justify-center py-8">
            <CheckCircle2 className="h-16 w-16 text-success mb-4" />
            <p className="text-lg font-semibold">Payment Successful!</p>
            <p className="text-sm text-muted-foreground">Transaction will sync shortly</p>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="merchantName">Merchant Name</Label>
              <Input
                id="merchantName"
                placeholder="Enter merchant name"
                value={merchantName}
                onChange={(e) => setMerchantName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="merchantId">Merchant ID (Optional)</Label>
              <Input
                id="merchantId"
                placeholder="Auto-generated if left empty"
                value={merchantId}
                onChange={(e) => setMerchantId(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payAmount">Amount (INR)</Label>
              <Input
                id="payAmount"
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                max={availableBalance}
                step="1"
              />
            </div>
            <Button onClick={handlePayment} disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing Payment...
                </>
              ) : (
                `Pay ₹${amount || '0'}`
              )}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
