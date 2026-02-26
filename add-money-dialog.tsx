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
import { Loader2 } from 'lucide-react'
import { createRazorpayOrder, verifyPayment } from '@/lib/api-client'
import { getConfig } from '@/lib/config-store'

declare global {
  interface Window {
    Razorpay: any
  }
}

type AddMoneyDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function AddMoneyDialog({ open, onOpenChange, onSuccess }: AddMoneyDialogProps) {
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handleAddMoney = async () => {
    const amountNum = parseFloat(amount)
    if (!amountNum || amountNum < 100) {
      toast({
        title: 'Invalid Amount',
        description: 'Minimum amount is ₹100',
        variant: 'destructive',
      })
      return
    }

    setLoading(true)

    try {
      // Load Razorpay script
      const res = await loadRazorpay()
      if (!res) {
        toast({
          title: 'Error',
          description: 'Failed to load payment gateway',
          variant: 'destructive',
        })
        return
      }

      // Create order
      const orderData = await createRazorpayOrder(amountNum)
      const config = getConfig()

      // Initialize Razorpay
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Offline Wallet',
        description: 'Add money to wallet',
        order_id: orderData.orderId,
        handler: async function (response: any) {
          try {
            // Verify payment
            const data = await verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            )
            
            toast({
              title: 'Success!',
              description: `Added ₹${data.amount} to your wallet`,
            })
            onSuccess()
            onOpenChange(false)
            setAmount('')
          } catch (error) {
            toast({
              title: 'Verification Failed',
              description: 'Payment could not be verified',
              variant: 'destructive',
            })
          }
        },
        prefill: {
          name: '',
          email: '',
        },
        theme: {
          color: '#1565C0',
        },
      }

      const paymentObject = new window.Razorpay(options)
      paymentObject.open()
    } catch (error) {
      console.error('Payment error:', error)
      toast({
        title: 'Error',
        description: 'Failed to process payment',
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
          <DialogTitle>Add Money to Wallet</DialogTitle>
          <DialogDescription>
            Purchase tokens to use for offline payments. Minimum amount is ₹100.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (INR)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min="100"
              step="10"
            />
          </div>
          <div className="rounded-lg bg-muted p-3 text-sm">
            <p className="font-medium">You will receive:</p>
            <p className="text-muted-foreground">
              {amount ? `${amount} tokens (1 token = ₹1)` : 'Enter amount to see tokens'}
            </p>
          </div>
          <Button onClick={handleAddMoney} disabled={loading} className="w-full">
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              'Continue to Payment'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
