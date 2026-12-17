# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Turkish property buyers, renters, and individual or agency sellers browsing, filtering, comparing, messaging about, and managing residential, commercial, and land listings, alongside platform administrators who moderate listings and accounts.

## Product Purpose

RealEstimate is a Turkish real estate platform that connects buyers, renters, and property owners from search through direct listing-based messaging and verified publishing. Success means visitors can filter and evaluate properties without friction, verified sellers can publish and manage listings with privacy controls, and admins can moderate listings reliably.

## Positioning

Combines granular Turkish real-estate search (Konut, İş Yeri, Arsa with room count, m², heating, deed/usage status, and listing-number lookup) with built-in phone-verified listing creation, per-listing buyer-seller message threads, personal favorite notes, granular contact privacy toggles, and rule-based automated admin moderation.

## Operating Context

Used on desktop and mobile web browsers in Turkish (`tr-TR`) during active property hunting, price comparison, listing publication, buyer-seller negotiation, and back-office listing moderation. Connected to a live .NET 8 Web API + PostgreSQL backend (`http://localhost:5202/api`) and Cloudinary media storage.

## Capabilities and Constraints

- Unify all brand references across the application under **RealEstimate** in Turkish (eliminating inconsistent `Real Estimate` and `EmlakPortal` labels).
- Preserve all 12 Next.js App Router pages and route structures: `/`, `/listing`, `/listing/[slug]`, `/about`, `/contact`, `/login`, `/register`, `/forget-password`, `/reset-password`, `/panel`, `/profile/[slug]`, and `/admin`.
- Preserve all existing Redux Toolkit state slices, Axios API integrations, JWT cookie middleware/server auth guards, Google OAuth hookup, phone verification flow, favorite notes, messaging threads, privacy settings, and admin auto-moderation rules.
- Live backend data only: never fabricate fake listings, fake users, or unverified claims; design clear, helpful empty states when the database has 0 listings or missing records.

## Brand Commitments

- Brand name: **RealEstimate**
- Language: Turkish (`tr-TR`) across UI, labels, empty states, validation messages, and navigation.

## Evidence on Hand

- Live Next.js 16 + React 19 + Tailwind CSS v4 frontend (`frontend/`) and .NET 8 Web API + PostgreSQL backend (`RealEstateAPI/`).
- Current local database contains 0 active listings and the seeded system admin account (`admin@realestate.local`).
- No verified photography or custom brand illustration library is supplied in `frontend/public/`; rely on real listing images from Cloudinary when present and clean, honest UI states when empty.

## Product Principles

- Task clarity first: search filters, listing details, panel workflows, and moderation actions must remain immediately scannable and predictable.
- Honest data & states: reflect live backend state faithfully, making empty, loading, unverified, and not-found states actionable rather than dead ends.
- Trust & privacy visibility: make phone verification, contact privacy controls, and moderation status transparent wherever they govern user actions.
- Consistent cross-surface language: public browsing, authentication, user workspace, and admin moderation belong to one coherent RealEstimate system.
