import {repository} from './store.js';
export const Product=repository('products',{"description": "", "sizes": [], "colours": [], "images": [], "isNewArrival": false, "isBestSeller": false, "active": true, "ratingAvg": 0, "ratingCount": 0});
