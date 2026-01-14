# TODO List for Wasalni Delivery System

## Project Setup
- [x] Create main project directory 'wasalni_delivery_system'
- [x] Create subdirectories: flutter_agent_app, admin_dashboard
- [x] Initialize Expo React Native app for agent app
- [x] Initialize Next.js app for admin dashboard
- [ ] Install dependencies for both apps

## Firebase Setup
- [ ] Create Firebase project
- [ ] Enable Authentication (Phone OTP)
- [ ] Set up Firestore database
- [ ] Configure Cloud Functions for escrow logic
- [ ] Set up Firebase Realtime listeners

## Agent App (Expo React Native)
- [ ] Implement authentication (phone OTP)
- [ ] Create registration screen (name, photo, ID photo, vehicle type, area)
- [ ] Build agent dashboard (status, orders count, current order, escrow balance)
- [ ] Implement order acceptance/rejection (20s timer)
- [ ] Create order details screen (restaurant, pickup/delivery locations, amounts, contacts)
- [ ] Add order status updates (picked up, in transit, delivered)
- [ ] Integrate delivery proof (photo upload to Cloudinary)
- [ ] Add offline support for weak internet
- [ ] Implement Arabic localization
- [ ] Mobile-first UI with green/dark green, yellow, white colors

## Admin Dashboard (Next.js)
- [ ] Set up Next.js with TypeScript
- [ ] Create admin authentication
- [ ] Build agent management page (activate/deactivate agents)
- [ ] Implement order tracking (real-time)
- [ ] Add manual order distribution
- [ ] Create financial reports (platform profits, agent commissions, restaurant dues)
- [ ] Integrate with Firebase

## Security and Escrow System
- [ ] Implement escrow logic in Cloud Functions
- [ ] Prevent new orders if escrow limit exceeded
- [ ] Auto-calculate agent balances
- [ ] Secure order status changes

## Cloudinary Integration
- [ ] Set up Cloudinary account
- [ ] Integrate image uploads for agent photos and delivery proofs
- [ ] Optimize images for mobile

## Testing and Deployment
- [ ] Test on Android/iOS emulators
- [ ] Test weak internet scenarios
- [ ] Deploy Firebase functions
- [ ] Deploy admin dashboard
- [ ] User acceptance testing
