# ⚡ Smart QR Attendance System (Anti-Proxy & Real-Time)

A modern, fast, and proxy-proof QR Code Attendance web application built for live events, workshops, club sessions, and classes. Ready for 1-click deployment on **Vercel**.

---

## 🌟 Key Features

1. **⏱️ Rotating Dynamic QR Code (Anti-Proxy)**
   - Automatically generates a new cryptographic HMAC token every **2 minutes** (configurable).
   - Prevents screenshot sharing or remote proxy attendance over WhatsApp / Telegram.
   - Smooth countdown timer & visual progress bar.
   - **Fullscreen Presentation Mode** optimized for projectors, smart boards, and laptops.

2. **📱 Instant Attendee Experience (`/mark`)**
   - Attendees scan the QR code with any phone camera.
   - Opens a clean mobile form prompting for their **Admission / Roll Number** (and optional Name).
   - Instant cryptographic timestamp & window verification.
   - Prevents duplicate entries (alerts if the admission number was already registered).
   - Celebratory confetti 🎉 and verified confirmation screen.

3. **📊 Live Admin Roster & Dashboard (`/`)**
   - Real-time attendee counter that updates live without refreshing.
   - Instant search & filter by Admission Number or Student Name.
   - **One-Click Export to CSV** (`attendance_<event>_<date>.csv`) ready for Excel/Google Sheets.
   - **One-Click "Copy Numbers"** to easily copy all scanned admission numbers.
   - **Manual Entry Modal** for organizers to add students who face camera issues.
   - **Reset / Clear** session data with confirmation safety.

4. **🚀 Zero-Friction Vercel Deployment**
   - Built with Next.js App Router + TypeScript + Tailwind CSS.
   - Works right out of the box with zero configuration!
   - Supports persistent **MongoDB Atlas** database via `MONGODB_URI` environment variable.

---

## 🛠️ Quick Start (Local Run)

```bash
# Navigate to project
cd dynamic-qr-attendance

# Install dependencies (if not already installed)
bun install  # or npm install

# Start development server
bun run dev  # or npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚀 How to Deploy on Vercel (Ready in 2 Mins)

### Option 1: Using Vercel CLI
```bash
npx vercel
```

### Option 2: Via GitHub & Vercel Dashboard
1. Push this folder to a GitHub repository:
   ```bash
   git add .
   git commit -m "Initial commit for QR attendance app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
3. Import your GitHub repository.
4. *(Recommended for database persistence)* Under **Environment Variables**, add:
   - `MONGODB_URI`: Your free MongoDB Atlas connection string (`mongodb+srv://...`)
   - `QR_SECRET`: Any random string secret (e.g. `event-secret-2026`)
5. Click **Deploy**! 🎉

---

## ⚙️ Environment Variables

| Variable | Description | Default / Required |
| :--- | :--- | :--- |
| `MONGODB_URI` | MongoDB Atlas / Local connection string | Optional (In-memory fallback enabled) |
| `QR_SECRET` | Secret key for signing rotating tokens | Default internal fallback secret |

---

## 📂 Project Structure

```
dynamic-qr-attendance/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── attendance/route.ts   # Submit, fetch roster, manual entry, reset
│   │   │   ├── qr-token/route.ts     # Rotating HMAC token generation & countdown
│   │   │   └── export/route.ts       # CSV exporter
│   │   ├── mark/page.tsx             # Mobile attendee scan & submission form
│   │   ├── layout.tsx                # Global layout & dark theme
│   │   ├── page.tsx                  # Host admin dashboard & presenter
│   │   └── globals.css
│   ├── components/
│   │   ├── QRCodePresenter.tsx       # Dynamic QR + countdown timer + fullscreen
│   │   ├── AttendanceTable.tsx       # Live table, search, copy & CSV export
│   │   └── ManualEntryModal.tsx      # Admin manual admission entry
│   └── lib/
│       ├── auth.ts                   # HMAC time-window token verification
│       ├── db.ts                     # Unified MongoDB + in-memory store adapter
│       └── models/Attendance.ts      # Mongoose schema for attendance
├── .env.example
├── package.json
└── README.md
```
