# Z3N - AI Prompt Marketplace

> **Prompts That Perform**

Z3N is a modern, professional AI Prompt Marketplace built with a strict monochrome theme. It enables users to buy and sell premium AI prompts for ChatGPT, Midjourney, DALL-E, Claude, and more.

![Z3N Preview](https://img.shields.io/badge/Version-1.0.0-blue) ![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black) ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white)

---

## ✨ Features

### Core Functionality
- **User Authentication** - Login/Signup with Supabase Auth
- **Prompt Marketplace** - Browse, search, filter, and sort prompts
- **Shopping Cart** - Add to cart, manage quantities, persistent storage
- **Checkout System** - LemonSqueezy payment integration ready
- **User Dashboard** - Track purchases, view library, manage account
- **Seller Dashboard** - Manage prompts, track sales, request payouts

### User Experience
- **Strict Monochrome Theme** - No gradients, no bright colors, minimal design
- **Responsive Design** - Works on mobile, tablet, and desktop
- **Smooth Animations** - Fade, scale, fast transitions (150-250ms)
- **Toast Notifications** - User feedback for all actions
- **FAQ Accordions** - Expandable help sections
- **Mobile Menu** - Hamburger menu for smaller screens

### Technical Features
- **Supabase Integration** - PostgreSQL database with real-time capabilities
- **LemonSqueezy Payments** - Digital product checkout
- **Row Level Security** - Secure data access policies
- **Search & Filters** - By category, model, difficulty, price
- **Reviews & Ratings** - Community-driven quality assurance
- **Wishlist** - Save prompts for later

---

## 🎨 Theme Specification

Z3N uses a strict monochrome color palette with no gradients or bright accent colors.

### Colors

| Element | Hex Code | Description |
|---------|----------|-------------|
| Background | `#000000` | Pure black |
| Card | `#0A0A0A` | Slightly lighter black |
| Surface | `#121212` | Surface elements |
| Text Primary | `#FFFFFF` | Main text |
| Text Secondary | `#B3B3B3` | Supporting text |
| Text Muted | `#6E6E6E` | Disabled/subtle text |
| Border | `#1F1F1F` | Borders and dividers |
| Button | `#111111` | Button background |
| Button Hover | `#1C1C1C` | Button hover state |

### Design Rules

1. **No gradients** - Solid colors only
2. **No bright accent colors** - Strict monochrome
3. **No heavy shadows** - Thin lines for depth
4. **Spacing + alignment as design** - Clean layouts
5. **Thin lines instead of depth** - Minimal borders

### Motion Identity

- Smooth fade (opacity 0 → 1)
- Subtle scale (1 → 1.02)
- Fast, minimal transitions (150-250ms)
- Hover shift: `#FFFFFF` → `#E5E5E5`

### Signature Pixel Accent

- Tiny dots using `#FFFFFF` at 5-10% opacity
- Applied via CSS `::before` pseudo-elements

---

## 🚀 Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | HTML5, CSS3, JavaScript | User interface |
| Database | Supabase (PostgreSQL) | Data storage |
| Authentication | Supabase Auth | User management |
| Payments | LemonSqueezy | Checkout processing |
| Hosting | GitHub Pages / Netlify | Deployment |

---

## 📁 Project Structure

```
z3n-marketplace/
├── index.html              # Landing page
├── marketplace.html        # Browse prompts
├── prompt.html             # Prompt detail
├── cart.html               # Shopping cart
├── checkout.html           # Payment
├── dashboard.html          # User dashboard
├── seller.html             # Seller dashboard
├── pricing.html            # Subscription plans
├── help.html               # Help center
├── support.html            # Contact support
├── css/
│   └── style.css           # All styles (967 lines)
├── js/
│   └── script.js           # All logic (722 lines)
├── PROJECT.md              # Project documentation
├── TODO.md                 # Development progress
└── README.md               # This file
```

---

## 🗄️ Database Schema

### Tables

```sql
-- Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  avatar_url TEXT,
  role VARCHAR DEFAULT 'buyer',
  lemonsqueezy_customer_id VARCHAR,
  balance DECIMAL(10,2) DEFAULT 0.00,
  subscription_status VARCHAR DEFAULT 'free',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Prompts
CREATE TABLE prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID REFERENCES users(id),
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  preview_output TEXT,
  category VARCHAR(50) NOT NULL,
  tags TEXT[],
  price DECIMAL(10,2) NOT NULL,
  model VARCHAR(50) NOT NULL,
  difficulty VARCHAR(20) DEFAULT 'beginner',
  quality_score INT DEFAULT 0,
  featured BOOLEAN DEFAULT false,
  status VARCHAR(20) DEFAULT 'pending',
  sales_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Orders
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID REFERENCES users(id),
  prompt_id UUID REFERENCES prompts(id),
  amount DECIMAL(10,2) NOT NULL,
  platform_fee DECIMAL(10,2) NOT NULL,
  seller_amount DECIMAL(10,2) NOT NULL,
  lemonsqueezy_order_id VARCHAR,
  lemonsqueezy_checkout_id VARCHAR,
  status VARCHAR(20) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Reviews
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  prompt_id UUID REFERENCES prompts(id),
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, prompt_id)
);

-- Additional tables: bundles, cart_items, user_library, wishlist
```

Full SQL schema available in `PROJECT.md`.

---

## 💰 Revenue Model

| Stream | Price Range | Platform Commission |
|--------|-------------|---------------------|
| Prompt Sales | $2-50 | 15% |
| Bundle Sales | $15-100 | 15% |
| Featured Listing | $25 | 100% |
| Pro Subscription | $9.99/month | 100% |
| Team Subscription | $29.99/month | 100% |

---

## ⚙️ Installation

### Prerequisites

- Node.js (optional, for local server)
- Supabase account
- LemonSqueezy account (for payments)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/your-username/z3n-marketplace.git
cd z3n-marketplace

# Open in browser (or use a local server)
open index.html

# Or use Python's built-in server
python3 -m http.server 8000

# Or use Node.js serve
npx serve .
```

### Environment Setup

1. Create a Supabase project at [supabase.com](https://supabase.com)
2. Run the SQL schema from `PROJECT.md` in the SQL Editor
3. Update credentials in `js/script.js`:
   ```javascript
   const supabaseUrl = 'YOUR_SUPABASE_URL';
   const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';
   ```

4. Create a LemonSqueezy store at [lemonsqueezy.com](https://lemonsqueezy.com)
5. Update payment configuration in `js/script.js`

---

## 🌐 Deployment

### GitHub Pages

```bash
# Push to GitHub
git add .
git commit -m "Initial commit"
git push origin main

# Enable GitHub Pages in repository settings
# Settings → Pages → Source: main branch
```

### Netlify

1. Connect your GitHub repository
2. Build command: (leave empty)
3. Publish directory: `.`
4. Deploy!

---

## 📊 Pages Overview

| Page | File | Description |
|------|------|-------------|
| Home | `index.html` | Landing page with hero, stats, features |
| Marketplace | `marketplace.html` | Browse and search prompts |
| Prompt Detail | `prompt.html` | View prompt details, preview, reviews |
| Cart | `cart.html` | Manage shopping cart |
| Checkout | `checkout.html` | Complete purchase with LemonSqueezy |
| Dashboard | `dashboard.html` | User overview, library, activity |
| Seller | `seller.html` | Manage prompts, earnings, payouts |
| Pricing | `pricing.html` | Subscription plans comparison |
| Help | `help.html` | FAQ, categories, search |
| Support | `support.html` | Contact form, support options |

---

## 🔧 Configuration

### Supabase

Update these values in `js/script.js`:

```javascript
const supabaseUrl = 'https://your-project.supabase.co';
const supabaseAnonKey = 'your-anon-key';
```

### LemonSqueezy

Update these values in `js/script.js`:

```javascript
const lemonSqueezyConfig = {
    apiKey: 'your-api-key',
    storeId: 'your-store-id',
    webhookSecret: 'your-webhook-secret'
};
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Support

- **Email**: support@z3n.dev
- **Documentation**: See `PROJECT.md` for detailed documentation
- **Issues**: Open an issue on GitHub

---

## 🙏 Acknowledgments

- **Supabase** for the backend infrastructure
- **LemonSqueezy** for payment processing
- **Space Grotesk** font by Florian Karsten
- **GitHub Pages** for hosting

---

## 📈 Status

| Feature | Status |
|---------|--------|
| Landing Page | ✅ Complete |
| Marketplace | ✅ Complete |
| User Auth | ✅ Complete |
| Shopping Cart | ✅ Complete |
| Payments | ✅ Ready |
| Dashboard | ✅ Complete |
| Seller Portal | ✅ Complete |
| Pricing | ✅ Complete |
| Help Center | ✅ Complete |
| Support | ✅ Complete |

**Version**: 1.0.0  
**Last Updated**: March 2025  
**Status**: Production Ready

---

<div align="center">

**[Live Demo](https://your-demo-url.com)** • **[Documentation](PROJECT.md)** • **[Report Bug](https://github.com/your-username/z3n-marketplace/issues)**

Made with ❤️ by the Z3N Team

</div>
