# SwiftCare OTC - Pharmacy Kiosk MVP

An AI-powered OTC recommendation kiosk for safe over-the-counter product selection.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view the kiosk.

## 📁 Project Structure

```
swiftcare/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── kiosk/
│   │   ├── page.tsx               # Kiosk welcome/start page
│   │   └── categories/
│   │       └── page.tsx           # Symptom category selection
│   └── admin/
│       └── page.tsx               # Admin dashboard (coming soon)
├── components/
│   ├── shared/
│   │   ├── Button.tsx             # Reusable button component
│   │   ├── Card.tsx               # Reusable card component
│   │   └── Disclaimer.tsx         # Safety disclaimer component
│   └── kiosk/
│       └── CategoryCard.tsx       # Symptom category card
├── lib/                           # Coming soon: types, data, engine
└── context/                       # Coming soon: session management
```

## ✅ Phase 1 - Complete

- [x] Next.js project setup with TypeScript and Tailwind
- [x] Clean kiosk-friendly UI with large touch targets
- [x] Landing page with features overview
- [x] Kiosk welcome page with instructions
- [x] Symptom category selection (Headache, Cough/Cold, Allergies)
- [x] Shared components (Button, Card, Disclaimer)
- [x] Global styles and color scheme
- [x] Admin dashboard placeholder

## 🎨 Design Highlights

- **Large Touch Targets**: Minimum 60px height for all interactive elements
- **Clear Typography**: 18px+ for body text, 32px+ for headings
- **Pharmacy Color Scheme**:
  - Primary Blue: `#0066cc`
  - Secondary Green: `#00a676`
  - Warning Amber: `#ff6b35`
- **Responsive Design**: Works on tablets and kiosks

## 🔜 Coming Next (Phase 2-8)

- [ ] Type definitions for products and questions
- [ ] Mock product data
- [ ] Dynamic questionnaires
- [ ] Safety checking engine
- [ ] Red flag detection and escalation
- [ ] Product recommendation engine
- [ ] Results page with recommendations
- [ ] Printable summaries
- [ ] Full admin dashboard

## 🛡️ Safety First

This application prioritizes patient safety:
- Does not diagnose or prescribe
- Escalates to pharmacist when red flags detected
- Shows disclaimers on every page
- Uses rule-based recommendations only

## 📝 License

Private - SwiftCare OTC MVP

---

Built with Next.js 14+, TypeScript, and TailwindCSS
