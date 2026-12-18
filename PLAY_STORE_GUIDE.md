# Averon Deals – Google Play Store ke liye poori guide

Ye guide step-by-step hai. Har step ke aage [ ] daal kar tick karte jaayein.

---

## PART A: Pehle ye taiyar rakhein (zaroori)

- [ ] **Google Play Developer account** – https://play.google.com/console par jayein, Google account se sign in karein, $25 (one-time) pay karein, identity verify karein (naam, address, phone). Verification mein 1-3 din lag sakte hain.
- [ ] **Live HTTPS website** – `https://YOUR-DOMAIN.com` chal rahi ho (SSL on ho).
- [ ] **Privacy policy URL** – `https://YOUR-DOMAIN.com/privacy` par live honi chahiye (neeche Part F mein draft hai).
- [ ] **Account deletion page** – `https://YOUR-DOMAIN.com/delete-account` (Play policy: jis app mein account banta hai, usme delete ka option hona zaroori hai). Neeche Part G dekhein.
- [ ] **Support email** – koi real email jo store listing mein dikhega (jaise support@YOUR-DOMAIN.com).
- [ ] **Expo account** – https://expo.dev par free account.
- [ ] **Screenshots** – phone par app chalakar 2-8 screenshots lein (Expo Go se app kholkar). Mock preview use na karein.
- [ ] **Feature graphic** – `store_feature_graphic_1024x500.png` (zip mein hai, Play ko ye chahiye).
- [ ] **App icon 512x512** – `assets/icon.png` ko 512x512 mein export karein (zip mein 1024 px version hai, wo bhi chalega).

---

## PART B: App ka build banayein (Expo cloud par)

Computer par Node.js 20+ install karein, phir app folder mein:

```bash
npm install
npx expo install --fix
npm install -g eas-cli
eas login
eas build:configure
```

1. `src/config.js` mein `API_BASE` ko live HTTPS domain par set karein.
2. Production AAB banayein (Play Store ke liye zaroori):
```bash
eas build -p android --profile production
```
3. Build khatam hone par `.aab` file ka download link milega. Usse download karke rakhein.

Note: `autoIncrement` on hai, isliye har naye build par versionCode apne aap badhega.

---

## PART C: Play Console mein app banayein

1. Play Console > **Create app**.
2. **App name:** Averon Deals
3. **Default language:** English (United States) (aap baad mein languages add kar sakte hain).
4. **App or game:** App. **Free or paid:** Free (app free hai, subscriptions ke liye payment alag hai – Part H dekhein).
5. Declarations check karke **Create app** dabayein.

---

## PART D: Store listing bharein (Grow > Store presence > Main store listing)

**App name:** Averon Deals

**Short description (80 characters tak):**
> Premium subscriptions at the best prices – instant delivery, 100% safe.

**Full description (English):**
```
Averon Deals brings premium subscriptions at the best prices in one place.

- Entertainment & OTT: Netflix, Prime Video, JioHotstar, ZEE5, Sony LIV and more
- Music: Spotify, Apple Music and other music plans
- AI & productivity tools: ChatGPT, Canva, Notion and more
- Gaming & social: Discord Nitro, Xbox Game Pass
- VPN & security passes

Why Averon Deals:
- Instant delivery for many services
- Clear prices with the discount shown before you pay
- Order tracking in My Orders
- Wallet and secure payment
- WhatsApp support when you need help
- Available in 10 languages

Subscriptions and product details are shown inside the app before you buy.
```

**Full description (Hinglish, optional localisation):**
```
Averon Deals par premium subscriptions best prices par, ek hi jagah.

- Entertainment & OTT: Netflix, Prime Video, JioHotstar, ZEE5, Sony LIV aur bahut kuch
- Music: Spotify, Apple Music aur dusre music plans
- AI & productivity: ChatGPT, Canva, Notion aur aur
- Gaming & social: Discord Nitro, Xbox Game Pass
- VPN aur security passes

Kyun Averon Deals:
- Kai services ki instant delivery
- Payment se pehle hi discount ke saath saaf price
- My Orders mein order track karein
- Wallet aur secure payment
- Madad chahiye to WhatsApp support
- 10 languages mein available
```

**App icon:** 512x512 PNG.
**Feature graphic:** 1024x500 PNG (`store_feature_graphic_1024x500.png`).
**Phone screenshots:** kam se kam 2, max 8 (apne phone se).
**Category:** Shopping (ya Lifestyle).
**Tags (optional):** Subscriptions, Deals, Shopping.
**Contact details:** email (support@YOUR-DOMAIN.com), website (https://YOUR-DOMAIN.com), privacy policy URL (https://YOUR-DOMAIN.com/privacy).

---

## PART E: Forms bharein (Policy > App content)

### 1. Privacy policy
- URL: `https://YOUR-DOMAIN.com/privacy`

### 2. App access
- Batayein ki app mein login hai.
- Reviewer ke liye test account dein (email + password), jo sahi kaam kare, aur uske steps likhein.

### 3. Ads
- App mein ads: **No** (agar aap ads nahi dikhate).

### 4. Content rating (IARC questionnaire)
- Category: Shopping / Utility. Violence, sexual content, drugs: **No**. Gambling: **No**.
- Result aam taur par "Everyone" aayega.

### 5. Target audience
- 18+ ya "13 and over" chunein. Subscriptions ke liye 18+ safe hai.

### 6. News app / COVID / government app: **No**.

### 7. Data safety form (sabse zaroori)
Batayein:
- **Data collected:** Name, Email address, Phone number, Purchase history, App activity (orders), Device or other IDs (crash logs).
- **Shared with third parties:** Payment gateway (GlobalNexPay) ke saath payment ke liye, Telegram (admin ko order aur problem report bhejna).
- **Data encrypted in transit:** Yes (HTTPS).
- **Users can request data deletion:** Yes (Part G).
- **Password:** app mein password store hota hai, server par hash karke. Ye "Account credentials" ke roop mein declare karein.

### 8. Government/permissions
- App kaunsi permissions maangti hai: sirf INTERNET (default). Koi location, contacts, camera ki zaroorat nahi.

---

## PART F: Privacy policy (draft – apni details daal kar website par upload karein)

```
Privacy Policy – Averon Deals
Last updated: [date]

Averon Deals ("we") collects only the information needed to run the service:
- Account details: name, email, phone number, password (stored as a secure hash).
- Order details: services you buy, amount, payment reference.
- Support: problem reports you send from the app, along with device and app version.

How we use it: to create your account, process payments, deliver your purchases,
show your orders and wallet, and provide support.

Who we share it with: our payment provider (GlobalNexPay) to process payments,
and our team (Telegram) to fulfil orders and handle support. We do not sell your data.

Security: data is sent over HTTPS. Passwords are stored as hashes.

Your rights: you can ask us to delete your account and data at any time
(see https://YOUR-DOMAIN.com/delete-account), or email support@YOUR-DOMAIN.com.

Contact: support@YOUR-DOMAIN.com
```

---

## PART G: Account deletion (Play policy ke liye zaroori)

App mein "Account delete" ka option hona chahiye, aur uska link Play Console mein dena hota hai.
- Abhi app mein ye option nahi hai. Ise add karna zaroori hai (backend endpoint + app mein button).
- Jab ye add ho jaye, tab ye page banayein: `https://YOUR-DOMAIN.com/delete-account` (steps: app mein Profile > Account delete, ya support email).

---

## PART H: Subscriptions ke liye payment (IMPORTANT)

Play Store par digital subscriptions ya digital items (OTT, AI tools, games) bechne ke liye **Google Play Billing** lagta hai.
- Agar app mein abhi GlobalNexPay se payment ho raha hai, to Play review mein app reject ho sakti hai.
- Do options hain:
  1. Play Billing add karein (digital items Play se bechein).
  2. Play Store version mein digital items band karke sirf "physical/real-world" ya info-only rakhein, aur payment website par karwayein (Play policy ke hisaab se alag check karwayein).
- Ye decision legal/policy review ke baad lein. Chahein to main Play Billing integration ka code bhi bana sakta hoon.

---

## PART I: Test aur release

1. **Internal testing track** par pehle upload karein (sirf aap aur 100 tak testers).
   - Play Console > Testing > Internal testing > Create new release > `.aab` upload > Save > Review and roll out.
2. Testers ko link bhejein, unhe app install karke test karne dein.
3. Sab checks (Pre-launch report) theek hon, tab:
4. **Production** track par promote karein > Review.
5. Google review 1-7 din leta hai. Approval ke baad app Play Store par live.

### Har update ke liye
- `eas build -p android --profile production` (versionCode auto badhega)
- Play Console > Production (ya Testing) > Create new release > naya `.aab` upload > release notes likhein > Review.

---

## Zaroori checklist (short)

- [ ] Developer account verified
- [ ] HTTPS website live
- [ ] Privacy policy URL live
- [ ] Account deletion option (app + web page)
- [ ] Production AAB built
- [ ] Store listing, graphics, screenshots
- [ ] Data safety form
- [ ] Content rating
- [ ] Test account for reviewers
- [ ] Payment policy decision (Play Billing)
- [ ] Internal testing > Production release
