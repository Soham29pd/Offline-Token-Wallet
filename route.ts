import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, razorpayKeySecret } = await request.json()

    if (!razorpayKeySecret) {
      return NextResponse.json({ error: 'Razorpay not configured' }, { status: 400 })
    }

    // Verify signature
    const sign = razorpay_order_id + '|' + razorpay_payment_id
    const expectedSign = crypto
      .createHmac('sha256', razorpayKeySecret)
      .update(sign.toString())
      .digest('hex')

    if (razorpay_signature !== expectedSign) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // Get purchase details
    const { data: purchase } = await supabase
      .from('token_purchases')
      .select('*')
      .eq('razorpay_order_id', razorpay_order_id)
      .single()

    if (!purchase) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 })
    }

    // Update purchase status
    await supabase
      .from('token_purchases')
      .update({
        status: 'completed',
        razorpay_payment_id,
        razorpay_signature,
        completed_at: new Date().toISOString(),
      })
      .eq('razorpay_order_id', razorpay_order_id)

    // Get or create wallet
    let { data: wallet } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!wallet) {
      const { data: newWallet } = await supabase
        .from('wallets')
        .insert({ user_id: user.id })
        .select()
        .single()
      wallet = newWallet
    }

    // Create tokens - 1 token per rupee
    const tokenAmount = purchase.amount
    const expiresAt = new Date()
    expiresAt.setMonth(expiresAt.getMonth() + 3) // Tokens valid for 3 months

    const { data: token } = await supabase
      .from('tokens')
      .insert({
        wallet_id: wallet.id,
        amount: tokenAmount,
        status: 'available',
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single()

    // Update wallet balance
    await supabase
      .from('wallets')
      .update({
        total_balance: (wallet.total_balance || 0) + tokenAmount,
        available_balance: (wallet.available_balance || 0) + tokenAmount,
      })
      .eq('id', wallet.id)

    return NextResponse.json({ success: true, tokenId: token.id, amount: tokenAmount })
  } catch (error) {
    console.error('Payment verification failed:', error)
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}
