# Razorpay Payment Setup Guide

## Configuration (`server/.env`)
```env
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=xxxx
RAZORPAY_WEBHOOK_SECRET=xxxx
```

## How Payment Works
1. Client selects items and clicks Proceed to Pay (Razorpay).
2. Backend creates order in database and initiates Razorpay Order ID via API.
3. Razorpay Standard Checkout opens in browser (UPI, GPay, Cards, Net Banking).
4. Upon successful payment, backend verifies HMAC-SHA256 signature and updates order payment status to `paid`.
