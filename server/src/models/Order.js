import {repository} from './store.js';
export const ORDER_STATUSES = ['Processing', 'Packed', 'Shipped', 'Out for delivery', 'Delivered', 'Cancelled'];
export const Order=repository('orders',{"status": "Processing"});
