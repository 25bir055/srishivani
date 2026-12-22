# SHIVANI SILKS Master E-Commerce & Platform Requirements

## Overview
SHIVANI SILKS is a luxury Indian textile e-commerce application featuring sarees, sudithars, and kids traditional wear, with an integrated Admin Portal, Supabase PostgreSQL database, Razorpay payment gateway, live order tracking, and multi-language support (English, Tamil, Hindi).

## Core Directives & Rules
1. Preserve existing working features, products, images, database records, and Admin Portal.
2. Use Supabase PostgreSQL (`silk` schema with `pg` driver) as the primary database. Do NOT introduce MongoDB or Mongoose.
3. Every button, navigation link, form, filter, and interactive component must work correctly using real database records.
4. Never expose API secrets, database passwords, JWT secrets, or Supabase service-role keys.
5. Support local execution environment:
   - Customer Website: `http://localhost:3000`
   - Admin Portal: `http://localhost:3000/admin` (or `3001` if separate server)
   - Backend API: `http://localhost:5000`

## Feature Requirements & Roadmap
- **Homepage**: Sliding hero banner, shop by category, new arrivals, trending products, best sellers, wedding/festive collections, customer reviews, newsletter, floating WhatsApp support button, AI customer support chatbot in Tamil & English.
- **Categories & Collections**: Sarees, Sudithar, Kids Wear, Kanchipuram Silk, Banarasi, Soft Silk, Tussar, Cotton.
- **Product Listing & Filtering**: Grid/List view, price range, categories, sorting, pagination, stock status.
- **Product Details Page**: Multi-image gallery with zoom/full-screen view, price/MRP/discount calculation, size & color variant selector, fabric & care details, pincode delivery checker, Add to Cart, Buy Now, Wishlist, Share, WhatsApp inquiry.
- **Customer Authentication & Dashboard**: Register, login, forgot/reset password, profile management, addresses, orders, reviews, wishlist.
- **Shopping Cart & Checkout**: Persistent cart, coupon application, gift wrapping (+₹50) with custom message, address selection, Razorpay online payment integration, order summary.
- **Order Tracking & Management**: Amazon-style tracking timeline (*Placed -> Confirmed -> Packed -> Shipped -> Out for Delivery -> Delivered / Cancelled*), AWB tracking number & carrier link display, share status on WhatsApp.
- **Admin Integration**: Single source of truth for products, stock, pricing, categories, coupons, orders, shipping AWB assignment, custom design requests.
- **Multi-Language Support**: English, Tamil (தமிழ்), Hindi (हिंदी).
- **Startup & Scripts**: `Start-Shivani-All.cmd` Windows startup script.
