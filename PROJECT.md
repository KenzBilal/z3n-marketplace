# Z3N - AI Prompt Marketplace

## Project Overview

**Name:** Z3N
**Tagline:** "Prompts That Perform"
**Type:** AI Prompt Marketplace
**Model:** Hybrid (Platform Owner + Prompt Creator)
**Stack:** HTML, CSS, JavaScript (Vanilla)
**Database:** Supabase (PostgreSQL)
**Payments:** LemonSqueezy
**Hosting:** GitHub Pages / Netlify

---

## Theme Specification

### Colors (Strict Monochrome)

```
Background:     #000000
Card:           #0A0A0A
Surface:        #121212

Text Primary:   #FFFFFF
Text Secondary: #B3B3B3
Text Muted:     #6E6E6E

Border:         #1F1F1F
Divider:        #2A2A2A

Button:         #111111
Button Hover:   #1C1C1C
```

### Design Rules

```
1. No gradients
2. No bright accent colors
3. No heavy shadows
4. Use spacing + alignment as design
5. Use thin lines instead of depth
```

### Micro Accent

```
Hover Shift: #FFFFFF → #E5E5E5 (soft transition)
```

### Signature Pixel Accent

```
Tiny dots using #FFFFFF at 5-10% opacity
```

### Motion Identity

```
- Smooth fade (opacity 0 → 1)
- Subtle scale (1 → 1.02)
- Fast, minimal transitions (150-250ms)
```

### Typography

```
Font Family: 'Space Grotesk', system-ui, sans-serif
Heading: 700 weight
Body: 400 weight
Small: 300 weight
```

### Spacing Scale

```
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
2xl: 48px
3xl: 64px
```

### Border Radius

```
Small: 4px
Medium: 8px
Large: 12px
Full: 9999px
```

---

## Environment Variables

```
# Supabase
SUPABASE_URL=https://qdgwllpywhdkccsisuoa.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkZ3dsbHB5d2hka2Njc2lzdW9hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NTE1MTgsImV4cCI6MjA5MDAyNzUxOH0.i-X-whVnN2nUnNwDehYP-v-5sPY59R2qacJozFR9fos
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFkZ3dsbHB5d2hka2Njc2lzdW9hIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDQ1MTUxOCwiZXhwIjoyMDkwMDI3NTE4fQ.8NRNjHMfZQd2kgyEe2krD7X0c2N85hnr_W8xgxYDYJk

# LemonSqueezy
LEMONSQUEEZY_API_KEY=your_api_key_here
LEMONSQUEEZY_STORE_ID=your_store_id_here
LEMONSQUEEZY_WEBHOOK_SECRET=your_webhook_secret_here
```

---

## Database Schema (Supabase SQL)

```sql
-- USERS TABLE
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  avatar_url TEXT,
  role VARCHAR DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'admin')),
  lemonsqueezy_customer_id VARCHAR,
  balance DECIMAL(10,2) DEFAULT 0.00,
  subscription_status VARCHAR DEFAULT 'free' CHECK (subscription_status IN ('free', 'pro', 'team')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- PROMPTS TABLE
CREATE TABLE prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  preview_output TEXT,
  category VARCHAR(50) NOT NULL,
  tags TEXT[],
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  model VARCHAR(50) NOT NULL,
  difficulty VARCHAR(20) DEFAULT 'beginner' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  quality_score INT DEFAULT 0 CHECK (quality_score >= 0 AND quality_score <= 100),
  featured BOOLEAN DEFAULT false,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('draft', 'pending', 'approved', 'rejected')),
  sales_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ORDERS TABLE
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  prompt_id UUID REFERENCES prompts(id) ON DELETE SET NULL,
  amount DECIMAL(10,2) NOT NULL,
  platform_fee DECIMAL(10,2) NOT NULL,
  seller_amount DECIMAL(10,2) NOT NULL,
  lemonsqueezy_order_id VARCHAR,
  lemonsqueezy_checkout_id VARCHAR,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'refunded')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- REVIEWS TABLE
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  prompt_id UUID REFERENCES prompts(id) ON DELETE CASCADE,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, prompt_id)
);

-- BUNDLES TABLE
CREATE TABLE bundles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL CHECK (price >= 0),
  prompt_ids UUID[] NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- CART TABLE
CREATE TABLE cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  prompt_id UUID REFERENCES prompts(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, prompt_id)
);

-- LIBRARY TABLE (purchased prompts)
CREATE TABLE user_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  prompt_id UUID REFERENCES prompts(id) ON DELETE CASCADE,
  order_id UUID REFERENCES orders(id),
  purchased_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, prompt_id)
);

-- WISHLIST TABLE
CREATE TABLE wishlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  prompt_id UUID REFERENCES prompts(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, prompt_id)
);

-- INDEXES
CREATE INDEX idx_prompts_seller ON prompts(seller_id);
CREATE INDEX idx_prompts_category ON prompts(category);
CREATE INDEX idx_prompts_model ON prompts(model);
CREATE INDEX idx_prompts_status ON prompts(status);
CREATE INDEX idx_prompts_featured ON prompts(featured);
CREATE INDEX idx_prompts_price ON prompts(price);
CREATE INDEX idx_prompts_sales ON prompts(sales_count DESC);
CREATE INDEX idx_prompts_created ON prompts(created_at DESC);
CREATE INDEX idx_orders_buyer ON orders(buyer_id);
CREATE INDEX idx_reviews_prompt ON reviews(prompt_id);
CREATE INDEX idx_library_user ON user_library(user_id);
CREATE INDEX idx_cart_user ON cart_items(user_id);
```

---

## Revenue Model

| Stream | Price | Commission |
|--------|-------|------------|
| Prompt Sales | $2-50 | 15% |
| Bundle Sales | $15-100 | 15% |
| Featured Listing | $25 | 100% |
| Free Plan | $0 | - |
| Pro Plan | $9.99/mo | 100% |
| Team Plan | $29.99/mo | 100% |

---

## LemonSqueezy Webhook Events

| Event | Action |
|-------|--------|
| `order_created` | Add prompt to user library |
| `order_refunded` | Remove from library, refund |
| `subscription_created` | Upgrade user plan |
| `subscription_cancelled` | Downgrade user plan |
| `subscription_expired` | Downgrade user plan |

---

## File Structure

```
z3n-marketplace/
├── index.html              # Landing Page
├── marketplace.html        # Browse Prompts
├── prompt.html             # Prompt Detail
├── cart.html               # Shopping Cart
├── checkout.html           # Payment
├── login.html              # Login
├── signup.html             # Signup
├── dashboard.html          # User Dashboard
├── seller.html             # Seller Dashboard
├── create.html             # Create Prompt
├── pricing.html            # Subscription Plans
├── help.html               # Help Center
├── support.html            # Contact Support
├── css/
│   └── style.css           # All Styles
├── js/
│   └── script.js           # All Logic
└── PROJECT.md              # This File
```

---

## Development Timeline

### Phase 1: Core (Week 1-2)
- Landing page
- Auth system (login/signup)
- Marketplace browse page
- Prompt detail page
- Shopping cart
- LemonSqueezy checkout

### Phase 2: Seller (Week 3-4)
- Seller dashboard
- Create/edit prompts
- Earnings dashboard
- Prompt approval system

### Phase 3: Premium (Week 5-6)
- Subscription plans
- Team features
- Advanced search
- Rating/review system

### Phase 4: Launch (Week 7-8)
- Testing
- Bug fixes
- Product Hunt launch
- Marketing

---

## Status

**Current Phase:** Building
**Started:** Today
