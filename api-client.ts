'use client'

import { getConfig } from './config-store'

export async function createRazorpayOrder(amount: number) {
  const config = getConfig()
  
  const response = await fetch('/api/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      amount,
      razorpayKeyId: config?.razorpayKeyId,
      razorpayKeySecret: config?.razorpayKeySecret,
    }),
  })

  if (!response.ok) {
    throw new Error('Failed to create order')
  }

  return response.json()
}

export async function verifyPayment(
  orderId: string,
  paymentId: string,
  signature: string
) {
  const config = getConfig()
  
  const response = await fetch('/api/verify-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId,
      paymentId,
      signature,
      razorpayKeySecret: config?.razorpayKeySecret,
    }),
  })

  if (!response.ok) {
    throw new Error('Payment verification failed')
  }

  return response.json()
}

export async function processPayment(
  merchantId: string,
  merchantName: string,
  amount: number
) {
  const response = await fetch('/api/process-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      merchantId,
      merchantName,
      amount,
    }),
  })

  if (!response.ok) {
    throw new Error('Payment processing failed')
  }

  return response.json()
}
