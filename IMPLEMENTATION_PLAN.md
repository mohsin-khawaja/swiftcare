# SwiftCare OTC - MVP Implementation Plan

## Project Overview
SwiftCare OTC is an AI-powered OTC recommendation kiosk/web app for pharmacies that helps patients choose safe over-the-counter products based on symptoms, inventory, and pharmacist-approved rules.

**Critical Safety Principle**: AI should NOT freely diagnose or prescribe. All recommendations are rule-based with mandatory pharmacist escalation for red flags.

---

## 1. Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **State Management**: React Context API (sufficient for MVP)
- **Data Storage**: Mock JSON data (no database yet)
- **Print Functionality**: Browser print API / react-to-print
- **UI Components**: Custom components with Tailwind (kiosk-optimized)

---

## 2. Project Folder Structure

```
swiftcare/
├── public/
│   ├── fonts/
│   └── images/
│       ├── logo.svg
│       └── icons/
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout
│   │   ├── page.tsx                   # Landing page
│   │   ├── kiosk/
│   │   │   ├── page.tsx              # Kiosk entry point
│   │   │   ├── categories/
│   │   │   │   └── page.tsx          # Symptom category selection
│   │   │   ├── questionnaire/
│   │   │   │   └── [category]/
│   │   │   │       └── page.tsx      # Dynamic questionnaire
│   │   │   ├── results/
│   │   │   │   └── page.tsx          # Recommendation results
│   │   │   └── escalation/
│   │   │       └── page.tsx          # Pharmacist escalation
│   │   └── admin/
│   │       ├── page.tsx              # Admin dashboard
│   │       ├── products/
│   │       │   └── page.tsx          # Product management
│   │       └── inventory/
│   │           └── page.tsx          # Inventory management
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── KioskContainer.tsx
│   │   ├── kiosk/
│   │   │   ├── CategoryCard.tsx
│   │   │   ├── QuestionCard.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   └── TouchButton.tsx
│   │   ├── results/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── RecommendationList.tsx
│   │   │   ├── SafetyWarning.tsx
│   │   │   └── PrintableSummary.tsx
│   │   ├── admin/
│   │   │   ├── ProductTable.tsx
│   │   │   ├── InventoryTable.tsx
│   │   │   └── StatsCard.tsx
│   │   └── shared/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Modal.tsx
│   │       └── Disclaimer.tsx
│   ├── lib/
│   │   ├── types/
│   │   │   ├── product.ts
│   │   │   ├── question.ts
│   │   │   ├── recommendation.ts
│   │   │   └── user-response.ts
│   │   ├── data/
│   │   │   ├── products.ts           # Mock product data
│   │   │   ├── questions.ts          # Questionnaire data
│   │   │   └── rules.ts              # Safety rules
│   │   ├── engine/
│   │   │   ├── recommendation-engine.ts
│   │   │   ├── safety-checker.ts
│   │   │   └── product-matcher.ts
│   │   └── utils/
│   │       ├── validators.ts
│   │       └── formatters.ts
│   ├── context/
│   │   └── KioskSessionContext.tsx   # Session state management
│   └── styles/
│       └── globals.css
├── .eslintrc.json
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

---

## 3. Pages & Routes

| Route | Page | Purpose |
|-------|------|---------|
| `/` | Landing Page | Welcome screen with option to start kiosk or go to admin |
| `/kiosk` | Kiosk Entry | Welcome message, disclaimer, "Start" button |
| `/kiosk/categories` | Category Selection | Choose symptom category (Headache, Cough/Cold, Allergies) |
| `/kiosk/questionnaire/[category]` | Questionnaire | Dynamic questionnaire based on category |
| `/kiosk/results` | Results Page | Product recommendations or escalation message |
| `/kiosk/escalation` | Escalation Page | Pharmacist assistance required |
| `/admin` | Admin Dashboard | Overview stats |
| `/admin/products` | Product Management | View/edit OTC products |
| `/admin/inventory` | Inventory Management | View/update stock levels |

---

## 4. Core Type Definitions

### Product Type
```typescript
interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'headache' | 'cough-cold' | 'allergies';
  activeIngredients: string[];
  uses: string[];
  warnings: string[];
  contraindications: string[];
  ageRestrictions: {
    minimumAge: number;
    maximumAge?: number;
  };
  price: number;
  inStock: boolean;
  stockLevel: number;
  imageUrl?: string;
}
```

### Question Type
```typescript
interface Question {
  id: string;
  category: 'headache' | 'cough-cold' | 'allergies';
  order: number;
  text: string;
  type: 'single-choice' | 'multiple-choice' | 'yes-no' | 'number';
  options?: string[];
  isRedFlag?: boolean;  // Triggers escalation if answered certain way
  redFlagAnswers?: string[];  // Which answers trigger red flag
  required: boolean;
}
```

### User Response Type
```typescript
interface UserResponse {
  questionId: string;
  answer: string | string[] | number;
  timestamp: Date;
}

interface SessionData {
  sessionId: string;
  category: string;
  responses: UserResponse[];
  startedAt: Date;
  completedAt?: Date;
}
```

### Recommendation Type
```typescript
interface Recommendation {
  status: 'safe' | 'escalate';
  products?: Product[];
  escalationReason?: string;
  redFlags?: string[];
  safetyNotes?: string[];
  disclaimer: string;
}
```

---

## 5. Mock Data Structure

### Products Data (`lib/data/products.ts`)
```typescript
export const MOCK_PRODUCTS: Product[] = [
  // Headache products
  {
    id: 'p001',
    name: 'Extra Strength Pain Relief',
    brand: 'Generic',
    category: 'headache',
    activeIngredients: ['Acetaminophen 500mg'],
    uses: ['Headache', 'Minor aches', 'Fever'],
    warnings: ['Do not exceed 4000mg in 24 hours', 'Liver warning'],
    contraindications: ['Liver disease', 'Alcohol use'],
    ageRestrictions: { minimumAge: 12 },
    price: 9.99,
    inStock: true,
    stockLevel: 50
  },
  // ... more products
];
```

### Questions Data (`lib/data/questions.ts`)
```typescript
export const HEADACHE_QUESTIONS: Question[] = [
  {
    id: 'h1',
    category: 'headache',
    order: 1,
    text: 'What is your age?',
    type: 'number',
    isRedFlag: true,
    required: true
  },
  {
    id: 'h2',
    category: 'headache',
    order: 2,
    text: 'Are you pregnant or breastfeeding?',
    type: 'yes-no',
    isRedFlag: true,
    redFlagAnswers: ['yes'],
    required: true
  },
  {
    id: 'h3',
    category: 'headache',
    order: 3,
    text: 'How severe is your headache?',
    type: 'single-choice',
    options: ['Mild', 'Moderate', 'Severe/Worst headache of my life'],
    isRedFlag: true,
    redFlagAnswers: ['Severe/Worst headache of my life'],
    required: true
  },
  {
    id: 'h4',
    category: 'headache',
    order: 4,
    text: 'Do you have any of the following? (Select all that apply)',
    type: 'multiple-choice',
    options: [
      'Fever over 101°F',
      'Stiff neck',
      'Vision changes',
      'Confusion',
      'Nausea or vomiting',
      'None of the above'
    ],
    isRedFlag: true,
    redFlagAnswers: ['Fever over 101°F', 'Stiff neck', 'Vision changes', 'Confusion'],
    required: true
  },
  {
    id: 'h5',
    category: 'headache',
    order: 5,
    text: 'How long have you had this headache?',
    type: 'single-choice',
    options: ['Less than 24 hours', '1-3 days', 'More than 3 days'],
    isRedFlag: true,
    redFlagAnswers: ['More than 3 days'],
    required: true
  },
  {
    id: 'h6',
    category: 'headache',
    order: 6,
    text: 'Do you have any liver or kidney problems?',
    type: 'yes-no',
    required: true
  },
  {
    id: 'h7',
    category: 'headache',
    order: 7,
    text: 'Are you currently taking any other medications?',
    type: 'yes-no',
    required: true
  }
];

// Similar question sets for COUGH_COLD_QUESTIONS and ALLERGY_QUESTIONS
```

### Safety Rules (`lib/data/rules.ts`)
```typescript
export const RED_FLAG_CONDITIONS = {
  age: {
    under12: true,
    over65: false  // May need consultation but not hard stop
  },
  pregnancy: true,
  breastfeeding: true,
  severityIndicators: [
    'Severe/Worst headache of my life',
    'Chest pain',
    'Difficulty breathing',
    'Wheezing',
    'Fever over 101°F',
    'Stiff neck',
    'Vision changes',
    'Confusion',
    'Blood in cough',
    'Rapid heart rate'
  ],
  durationThresholds: {
    headache: 3,  // days
    cough: 7,
    allergies: 7
  },
  allergicReactionSigns: [
    'Swelling of face/throat',
    'Difficulty breathing',
    'Hives all over body'
  ]
};
```

---

## 6. Recommendation Engine Architecture

### File: `lib/engine/safety-checker.ts`
```typescript
export interface SafetyCheckResult {
  isSafe: boolean;
  redFlags: string[];
  warnings: string[];
}

export function checkSafety(
  category: string,
  responses: UserResponse[]
): SafetyCheckResult {
  // Logic:
  // 1. Extract age from responses
  // 2. Check if age < 12 → RED FLAG
  // 3. Check pregnancy/breastfeeding → RED FLAG
  // 4. Check severity indicators → RED FLAG
  // 5. Check duration thresholds → RED FLAG
  // 6. Check for allergic reaction signs → RED FLAG
  // 7. Return result
}
```

### File: `lib/engine/product-matcher.ts`
```typescript
export function matchProducts(
  category: string,
  responses: UserResponse[],
  products: Product[]
): Product[] {
  // Logic:
  // 1. Filter products by category
  // 2. Filter by age restrictions
  // 3. Filter by contraindications mentioned in responses
  // 4. Filter by in-stock status
  // 5. Sort by relevance/price
  // 6. Return top 3-5 products
}
```

### File: `lib/engine/recommendation-engine.ts`
```typescript
export function generateRecommendation(
  category: string,
  responses: UserResponse[]
): Recommendation {
  // Main orchestration logic:
  // 1. Run safety check
  // 2. If not safe → return escalation recommendation
  // 3. If safe → match products
  // 4. Generate safety notes based on responses
  // 5. Add disclaimer
  // 6. Return recommendation
}
```

---

## 7. User Flow

### Main Flow
```
1. Landing Page
   ↓
2. Click "Start Kiosk"
   ↓
3. Kiosk Welcome
   - Show disclaimer
   - "I Understand" button
   ↓
4. Category Selection
   - Headache
   - Cough / Cold
   - Allergies
   ↓
5. Questionnaire [Dynamic based on category]
   - Progress bar (e.g., "Question 3 of 7")
   - Large touch-friendly buttons
   - Back/Next navigation
   - Real-time red flag detection (optional: show warning immediately)
   ↓
6A. Safe Path → Results Page
   - Recommended products (3-5 items)
   - Product details (name, brand, price, uses)
   - General safety notes
   - Disclaimer
   - "Print Summary" button
   - "Start Over" button
   - "Speak to Pharmacist Anyway" button

6B. Red Flag Path → Escalation Page
   - "Please speak with our pharmacist"
   - Reason for escalation (general, not diagnostic)
   - "A pharmacist will assist you shortly"
   - "Start Over" button
   - Do NOT show products
```

### Admin Flow
```
1. Admin Dashboard
   ↓
2. View stats (mock data)
   - Total sessions today
   - Recommendations given
   - Escalations triggered
   ↓
3. Manage Products
   - View all products
   - Edit product details
   - Toggle in-stock status
   ↓
4. Manage Inventory
   - View stock levels
   - Update quantities
```

---

## 8. Safety & Escalation Logic

### Red Flag Triggers (MUST escalate to pharmacist)

1. **Age**
   - Under 12 years old
   - (Over 65 may show warning but not hard block)

2. **Pregnancy/Breastfeeding**
   - Any positive response

3. **Severe Symptoms**
   - Worst headache of life
   - Chest pain
   - Difficulty breathing
   - Confusion
   - Vision changes
   - Stiff neck
   - Blood in cough/mucus
   - High fever (>101°F with other symptoms)

4. **Duration**
   - Headache > 3 days
   - Cough > 7 days
   - Allergy symptoms > 7 days without relief

5. **Allergic Reaction Signs**
   - Swelling of face/throat
   - Difficulty breathing
   - Widespread hives

6. **Contraindications**
   - Liver disease (for acetaminophen)
   - Kidney disease
   - Taking multiple medications (potential interactions)

### Escalation Message Template
```
"Based on your responses, we recommend speaking with our pharmacist before selecting a product.

Reason: [Generic reason, e.g., 'Your symptoms require professional evaluation']

Please approach the pharmacy counter, and a pharmacist will be happy to assist you.

IMPORTANT: This tool does not replace pharmacist or medical advice."
```

### Disclaimer (shown on every page)
```
"This tool provides general information only and does not diagnose, treat, or prescribe.
Always consult a pharmacist or healthcare provider for medical advice."
```

---

## 9. UI/UX Design Principles

### Kiosk Mode Characteristics
- **Large touch targets**: Minimum 60px height for buttons
- **High contrast**: Clear text on backgrounds
- **Simple navigation**: Back, Next, Start Over
- **Progress indicators**: Show where user is in flow
- **Minimal text**: Short, clear questions
- **Icons**: Use visual aids where appropriate
- **Timeout handling**: Return to start after 60s of inactivity (optional)
- **Accessibility**: Large fonts (18px minimum), clear language

### Color Scheme (Pharmacy/Medical)
- Primary: Clean blue (#0066CC)
- Secondary: Trustworthy green (#00A676)
- Warning: Alert orange (#FF6B35)
- Danger: Red (#DC2626)
- Background: Clean white (#FFFFFF)
- Text: Dark gray (#1F2937)

### Typography
- Headings: 32px - 48px, bold
- Body: 18px - 20px
- Buttons: 20px - 24px, medium weight

---

## 10. Step-by-Step Build Plan

### Phase 1: Project Setup & Foundation (Steps 1-5)
1. **Initialize Next.js project**
   - Create Next.js app with TypeScript and Tailwind
   - Set up folder structure
   - Configure ESLint, Prettier
   - Initialize Git (already done)

2. **Create type definitions**
   - Product types
   - Question types
   - Response types
   - Recommendation types

3. **Create mock data**
   - Products data (15-20 products across 3 categories)
   - Questions data (all three questionnaires)
   - Safety rules

4. **Build shared components**
   - Button component
   - Card component
   - Modal component
   - Disclaimer component

5. **Set up global styles**
   - Tailwind configuration
   - Custom CSS variables
   - Global layout

### Phase 2: Core Recommendation Engine (Steps 6-8)
6. **Build safety checker**
   - Implement red flag detection
   - Age validation
   - Severity checking
   - Duration checking

7. **Build product matcher**
   - Category filtering
   - Age restriction filtering
   - Contraindication filtering
   - Stock filtering
   - Ranking logic

8. **Build recommendation engine**
   - Orchestrate safety + product matching
   - Generate safety notes
   - Format recommendations

### Phase 3: Kiosk Flow (Steps 9-14)
9. **Create landing page**
   - Hero section
   - "Start Kiosk" button
   - "Admin Login" link

10. **Create kiosk entry page**
    - Welcome message
    - Disclaimer
    - "I Understand & Start" button

11. **Create category selection page**
    - Category cards (Headache, Cough/Cold, Allergies)
    - Large touch-friendly cards
    - Icons/images

12. **Create questionnaire page**
    - Dynamic question rendering
    - Progress bar
    - Back/Next navigation
    - Response state management
    - Form validation

13. **Create results page**
    - Product recommendations
    - Safety notes
    - Disclaimer
    - Print functionality
    - "Start Over" button

14. **Create escalation page**
    - Escalation message
    - Reason (generic)
    - "Start Over" button
    - No product recommendations

### Phase 4: Session Management (Step 15)
15. **Implement session context**
    - Session ID generation
    - Response storage
    - Session state management
    - Navigation guards

### Phase 5: Print Functionality (Step 16)
16. **Create printable summary**
    - Print-optimized layout
    - Session summary
    - Recommended products
    - Safety notes
    - Disclaimer
    - Timestamp

### Phase 6: Admin Dashboard (Steps 17-19)
17. **Create admin dashboard**
    - Stats cards (mock data)
    - Navigation to products/inventory

18. **Create product management page**
    - Product table
    - Edit product modal
    - Toggle stock status
    - Update product details

19. **Create inventory management page**
    - Inventory table
    - Update stock levels
    - Low stock warnings

### Phase 7: Polish & Testing (Steps 20-22)
20. **Responsive design**
    - Test on tablet sizes
    - Test on mobile
    - Ensure kiosk mode works on touchscreens

21. **Error handling**
    - Form validation errors
    - Network error boundaries
    - Graceful degradation

22. **Testing & refinement**
    - Test all three questionnaire flows
    - Test all red flag scenarios
    - Test product recommendations
    - Test escalation paths
    - User acceptance testing

### Phase 8: Documentation (Step 23)
23. **Create documentation**
    - README with setup instructions
    - User guide for kiosk
    - Admin guide
    - Safety rules documentation

---

## 11. Key Implementation Details

### Session State Management
Use React Context to maintain session state:
- Current category
- Current question index
- All user responses
- Session metadata (start time, session ID)

### Navigation Flow
- Use Next.js App Router with `useRouter` for navigation
- Store session state in context, not URL params (for security)
- Implement "Start Over" that clears session and returns to kiosk entry

### Data Persistence (MVP)
- No backend required for MVP
- Session data lives in React state only
- Admin changes are not persisted (mock only)
- Print generates PDF from current state

### Future Enhancements (Post-MVP)
- Database integration (PostgreSQL/MongoDB)
- Real inventory sync
- Analytics dashboard
- Multi-language support
- Voice assistance
- Integration with pharmacy POS
- Actual pharmacist notification system
- Patient history (with consent)

---

## 12. Critical Safety Reminders

Throughout implementation, ensure:

1. **Never claim to diagnose**
   - Use language like "based on your responses" not "you have"
   - Avoid medical terminology in recommendations

2. **Never recommend prescription medications**
   - All products must be OTC
   - Clear labeling of OTC status

3. **Always show disclaimer**
   - On every page of the kiosk flow
   - On printed summaries
   - In admin interface

4. **Escalate when in doubt**
   - Err on the side of caution
   - Better to over-escalate than under-escalate

5. **Clear, non-technical language**
   - Patients should understand all questions
   - Avoid medical jargon
   - Use plain English

6. **Privacy considerations**
   - Don't store personal health information (MVP)
   - Session data is temporary
   - Print summaries for patient to take

---

## 13. Success Criteria

The MVP is complete when:

- [ ] User can complete all three questionnaire flows
- [ ] Red flags correctly trigger pharmacist escalation
- [ ] Safe scenarios show appropriate product recommendations
- [ ] Products match the user's age and contraindications
- [ ] Disclaimer appears on all pages
- [ ] User can print a summary of recommendations
- [ ] Admin can view products and inventory (read-only is acceptable for MVP)
- [ ] UI is clean, professional, and kiosk-friendly
- [ ] No crashes or critical errors
- [ ] All safety rules are enforced

---

## 14. Estimated Component Count

- **Pages**: 9
- **Layout Components**: 3
- **Kiosk Components**: 4
- **Result Components**: 4
- **Admin Components**: 3
- **Shared Components**: 4
- **Total**: ~27 components

---

## 15. Next Steps

After this plan is approved:
1. Initialize Next.js project
2. Set up folder structure
3. Create type definitions
4. Build mock data
5. Begin Phase 1 implementation

---

**Ready to proceed with implementation once this plan is approved.**
