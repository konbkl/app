# Averon Deals – Native Android App (Expo / React Native)

Ye ek native app hai, webview nahi. Design aapki image jaisa hai: Home, Categories, My Orders, Wallet, Profile
tabs, aur Product Details, Cart, Category screens. Data aur payment wahi backend se aate hain jo website use karti hai.

## Features
- Home: hero banner, Instant Delivery / 100% Safe / 24x7 / Best Prices strip, Popular Subscriptions, Special Offers
- Categories: promo card, category list, search
- Product Details: plan/price card with savings badge, specs, terms, replacement policy, Add to Cart
- Cart & Checkout: contact details, GlobalNexPay payment, confirmation polling, order save, instant delivery (Silvex)
- My Orders: order list with status, pull to refresh
- Wallet: balance, quick-add amounts, add money flow
- Profile: email/password login, signup with email OTP verification, logout, WhatsApp support

## Step 1: Settings
`src/config.js` mein:
- `API_BASE` ko apni live HTTPS site se badlein, jaise `https://averondeals.com`
- `WHATSAPP_NUMBER` ko support number se badlein

## Step 2: Install aur test (Expo Go se)
```bash
npm install
npx expo install --fix      # Expo SDK ke saath versions match karega
npx expo start
```
Phone mein **Expo Go** app se QR scan karein, app ka test ho jayega.

## Step 3: APK banayein (bina Android Studio ke, cloud par)
```bash
npm install -g eas-cli
eas login                   # free Expo account
eas build:configure         # ek baar
npm run build:apk           # cloud par build hoga, 10-20 min
```
Build khatam hone par link milega jahan se `.apk` download ho sakti hai. Ye file `averon-deals.apk`
naam se website ke `dist/` mein daal kar upload karein. Download page ka APK button apne aap dikhega.

## Step 4: Play Store (AAB)
```bash
npm run build:aab
```
Phir Play Console (https://play.google.com/console) par `.aab` upload karein. Privacy policy, data safety form,
content rating aur screenshots zaroori hain.

## Important notes (pehle padhein)
1. **Payments aur Play Store policy:** Play Store par digital subscriptions (OTT, AI apps) bechne ke liye
   Google Play Billing lagta hai. Bahar ka gateway (GlobalNexPay) use karne par Play review mein app reject ho
   sakti hai. Play Store release se pehle ise policy ke hisaab se decide karein. APK ko website se direct
   download karne par ye issue nahi hai.
2. **Google sign-in:** Is version mein email/password login hai (website ke accounts wala). Google login
   add karna ho to native Google sign-in plugin lagega.
3. **Signup OTP:** Signup ke baad email OTP maanga jata hai. Verify ka request shape (`/api/premium?action=auth-verify`
   with `{email, code}`) backend se milaana zaroori hai. Pehle test karein.
4. **Wallet top-up:** Payment ke baad admin ko Telegram notification jata hai, aur balance admin verification
   ke baad update hona chahiye. Ye flow website jaisa hi rakha gaya hai, lekin end-to-end test zaroori hai.
5. **Order data:** Website ke backend mein orders aur users in-memory store ho rahe hain (serverless functions
   par). Live karne se pehle ye database (MongoDB) par shift karna zaroori hai, warna data reset ho sakta hai.
6. **Coupon codes** (jaise AVERON20) is app mein abhi apply nahi hote.
7. Is project ko sandbox mein compile-check kiya gaya hai, lekin device par run nahi kiya gaya. Pehli bar
   `npx expo start` par kuch chhote fixes lag sakte hain. Batayein to main fix kar dunga.

## Problem report aur Telegram logs
- App mein crash ya error aaye to apne aap Telegram par bheja jata hai.
- Profile > **Problem report karein** se user khud problem likh kar bhej sakta hai.
- Server par ye environment variables set karein (inhe kabhi code mein na likhein):
  - `TELEGRAM_BOT_TOKEN`: BotFather se mila token
  - `TELEGRAM_LOG_CHAT_ID`: jis chat/group mein logs chahiye (optional, nahi diya to `TELEGRAM_ADMIN_CHAT_ID` use hoga)
- Endpoint: `api/app-log.js` (website ke `api/` folder mein)

## Brand logos (Netflix, Prime Video, Spotify etc.)
- Website ke **Admin panel > Services** mein har service ka logo upload/URL dalein.
- App automatically wahi logo dikhayegi. Jab tak logo nahi hoga, colored tile mein naam ke initials dikhenge.
- Logo sirf wahi use karein jinke aap owner hain ya jinke use ki permission hai.

## Admin panel aur admin roles
- Admin panel: `https://YOUR-DOMAIN.com/admin.html` (browser mein khulta hai, app ke Profile mein bhi "Admin panel" button dikhega jab account admin ho).
- Admin dekh sakta hai: customers, sales, revenue. Sale record kar sakta hai (Sell tab).
- Admin dusre customer ko admin bana sakta hai ya hata sakta hai (Users & Admins tab). Owner ka role change nahi hota.

### Pehli baar owner set karna (sirf ek baar)
1. Pehle apne email se website par account banayein aur verify karein.
2. Terminal mein ye chalayein (ADMIN_SECRET aapki environment variable wali value honi chahiye):
```bash
curl -X POST "https://YOUR-DOMAIN.com/api/admin?action=bootstrap" \
  -H "Content-Type: application/json" -H "x-admin-key: YOUR_ADMIN_SECRET" \
  -d '{"email":"you@example.com"}'
```
3. Ab us email se admin panel par login karein.

### Zaroori notes
- Purane login sessions mein role nahi hota. Admin panel dikhane ke liye ek baar dobara login karein.
- Security: `orders?all=true`, orders DELETE/purge, aur users list/balance change ab sirf admin ke liye hain.
  Purana React admin page (website ka `/admin` wala) in calls ko bina login ke use karta tha, isliye wo ab orders load nahi karega. Admin ka kaam ab `admin.html` se hoga.
- Admin ki gayi sales abhi `sales` record mein save hoti hain. Customer ke "My Orders" mein ye tabhi dikhengi jab sales ko orders system se jodenge (ye next step hai).
- Wallet balance abhi accounts mein save nahi hota (ye ek alag kaam hai).
