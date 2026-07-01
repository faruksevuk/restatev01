# emlak-platform — Product Requirements Document (v2)

> This is the single source of truth. Text extracted verbatim from `PRD-emlak-platform-v2-EN.pdf` (20 pages). Section markers preserved.

===== PAGE 1 =====
PRODUCT REQUIREMENTS DOCUMENT · v2
emlak-platform
Real Estate 3D Property Platform
Core theme: turn a phone video into a walkable 3D property tour
Customer: sales / listing agent   ·   Brand: [BRAND] (TBD)
Approach: web-based (public pages + agent panel + embeddable tour)
Status: build-complete — single source of truth for Claude Code
Version 2 — restructured to best practice; risk fixes in spec
emlak-platform · PRD v2
Claude Code build brief

===== PAGE 2 =====
emlak-platform · PRD v2
web-based · phone 3D tour
1
CONTENTS
Contents
2
01 Executive Summary
3
02 Problem & Context
4
03 Goals & Success Metrics
5
04 Non-Goals (v1)
6
05 Personas & Jobs-to-be-Done
7
06 Definitions, Assumptions & Constraints
8
07 Architecture & Technical Decisions
10
08 Data Model
11
09 Routes & API
12
10 Core Functional Requirements (P0)
14
11 Secondary Feature Catalog (P1 / P2)
15
12 Non-Functional Requirements
16
13 Risks & Mitigations
17
14 Build Order & Execution Model for Claude Code
18
15 Open Questions
19
16 Appendix

===== PAGE 3 =====
emlak-platform · PRD v2
web-based · phone 3D tour
2
WORKING BACKWARDS
§01  Executive Summary
Real estate agents market million-lira properties with flat photos that all look the same;
buyers can't feel the space, so agents burn time on repeat physical tours and still lose
deals to look-alike listings.
The product lets an agent turn a phone video into a walkable, photoreal 3D tour of a
property — automatically, server-side — and wrap it in a professional, SEO-ready listing page they
can share anywhere (including their existing marketplace ad) or embed as a widget. The 3D tour
is the one thing competitors don't have and the reason a buyer stops scrolling.
Core theme: creating a 3D tour from a phone is the product. Every other real-estate feature
(search, agent branding, scheduling, analytics, feasibility, staging) is secondary and sequenced
behind it, but planned here so the architecture supports it.
Single source of truth. This document is complete enough for an autonomous coding agent
(Claude Code) to build v1 in a loop: every functional requirement has Given/When/Then
acceptance criteria, the build order has self-verifiable gates (§14), and technical decisions are
settled (§07).

===== PAGE 4 =====
emlak-platform · PRD v2
web-based · phone 3D tour
3
THE USER PROBLEM
§02  Problem & Context
A sales agent lists a property with photos + text. The listing is indistinguishable from thousands of
others; the buyer cannot picture the space; the agent runs a physical viewing for every prospect.
Result: few qualified leads, slow closings, and no way to look premium.
Cost of not solving it: the weakest link in real-estate marketing is a realistic presentation of the
space. Agents already pay for photography, staging, and portal promotion; a differentiated,
walkable presentation captures attention and shortens the funnel.
How it's solved today: Matterport (expensive hardware/subscription), 360° photo tours (flat,
low immersion), or nothing. Gaussian-splat tours look dramatically better and can be produced
from a phone — and no one owns this in the Turkish market yet.

===== PAGE 5 =====
emlak-platform · PRD v2
web-based · phone 3D tour
4
MEASURABLE OUTCOMES
§03  Goals & Success Metrics
SMART targets. Each is instrumented (see FR analytics) and reviewed 30/90 days post-launch.
Metric
Target
How measured
Time to publish a listing
< 10 min (excl. tour processing)
panel event: create→publish
timestamp
Tour generation success rate
≥ 80% of uploads reach a usable
tour
jobs: ready / total, minus
quality-rejected
Tour processing turnaround
median < 45 min per property
jobs: queued→ready duration
Per-tour compute cost
< target $ set at launch
jobs: recorded GPU minutes ×
rate
Public page mobile LCP
< 2.5 s
field analytics (web-vitals)
Visitor → lead conversion
baseline set in month 1, then
improve
analytics: leads / unique page
views

===== PAGE 6 =====
emlak-platform · PRD v2
web-based · phone 3D tour
5
OUT OF SCOPE
§04  Non-Goals (v1)
 Not a marketplace. No cross-agent search/matching for buyers, central pool, payments or
commission.
 No generative massing (real TestFit). Feasibility is a simple zoning calculator (now P1).
 No native capture app in v1. Capture is web video upload; native AR capture is Phase 3.
 No agency/multi-user, custom domain, multi-language in v1 — see feature catalog (§11) for
phase.

===== PAGE 7 =====
emlak-platform · PRD v2
web-based · phone 3D tour
6
WHO IT'S FOR
§05  Personas & Jobs-to-be-Done
Agent (primary, tenant user). JTBD: "When I take on a listing, I want to make it look
unmistakably better than every other ad and let buyers explore it themselves, so I get more
qualified leads with fewer wasted viewings."
Buyer / visitor (anonymous). JTBD: "When I'm shortlisting properties, I want to walk through a
place remotely and gauge if it's worth a visit, so I don't waste weekends on dead ends."
(Phase 2) Agency manager — oversee multiple agents. (Phase 3) Capture operator —
trained crew who shoots to a standard.

===== PAGE 8 =====
emlak-platform · PRD v2
web-based · phone 3D tour
7
GLOSSARY
§06  Definitions, Assumptions & Constraints
Term
Meaning
Gaussian splat
3D scene as millions of colored blobs; photoreal, web-viewable. Output .sog/.ply.
COLMAP / SfM
Structure-from-Motion: recovers camera poses from frames (no phone pose
needed).
gsplat / Brush
GPU trainers that optimize the splat from posed frames.
LOD
Level of detail — streamed so mobile loads progressively.
ISR
Next.js Incremental Static Regeneration — static public pages, revalidated on
publish.
RLS
Postgres Row-Level Security — per-tenant data isolation.
emsal / KAKS, TAKS
Turkish zoning ratios: floor-area ratio, and ground-coverage ratio.
KVKK
Turkish data-protection law (GDPR-equivalent); governs lead PII + addresses.
Assumptions
 Early customers' captures are done by the founder/operator to a standard; agent self-serve
upload is offered but not relied on for demo quality (see §13).
 Parent/agent has an active account; leads are inbound only (no outbound calling in v1).
Constraints
 GPU training cannot run on Vercel; a separate worker host is required.
 Splat file size and mobile memory bound the viewer — hard budget in §12.
 Turkish-language UI; PII handling must satisfy KVKK before launch.

===== PAGE 9 =====
emlak-platform · PRD v2
web-based · phone 3D tour
8
HOW IT WORKS — WEB-BASED
§07  Architecture & Technical Decisions
Web-based platform. All surfaces are web: public property pages (ISR/SSR) + agent panel. No
native app in v1; capture is phone video via the browser. The only non-web component is the GPU
worker.
Layer
Choice
Rationale
Monorepo
pnpm + Turborepo
one repo, shared packages
Web/UI
Next.js 15 App Router, TS, Tailwind,
shadcn/ui
ISR/SSR for SEO, client panel
Forms
React Hook Form + Zod
schema shared client+server+worker
Data/Auth
Supabase
(Postgres/Auth/Storage/RLS/Realtime)
multi-tenant + RLS, live job status
Hosting
Vercel
Next.js native, ISR, edge
Worker
Separate Docker service, GPU = RunPod
host-agnostic; no GPU on Vercel
Queue
Postgres jobs + FOR UPDATE SKIP LOCKED +
Realtime
no extra infra, safe claiming
Storage
Supabase buckets; CDN for splats
single provider, movable to R2
Email
Resend
lead notifications
Maps/Geocode
MapLibre GL + map-click pin + reverse
geocode
no key; agent sets lat/lng on map
3D viewer
PlayCanvas + SuperSplat,
iframe-embeddable
MIT, mobile LOD, embed widget
Pipeline
ffmpeg > COLMAP > gsplat/Brush >
splat-transform
pose-based, .sog/.ply + LOD
Analytics
lightweight event table + web-vitals
instrument success metrics
Repository layout
emlak-platform/
+- apps/
|  +- web/     Next.js (public pages + agent panel + embed)  -> Vercel
|  +- worker/  splat pipeline (Node orchestrator + GPU runner) -> RunPod
+- packages/
|  +- db/      Supabase schema, migrations, generated types
|  +- schemas/ Zod (shared client + server + worker)
|  +- viewer/  splat viewer wrapper (page + iframe embed)
|  +- ui/      shared React components
+- turbo.json . pnpm-workspace.yaml
Splat pipeline + worker orchestration
Fully async. The worker claims one job atomically, runs staged steps with per-stage timeouts, bounded
retries, and a dead-letter state.

===== PAGE 10 =====
emlak-platform · PRD v2
web-based · phone 3D tour
9
claim   SELECT ... FOR UPDATE SKIP LOCKED  (one worker owns the job)
1 fetch       download video from raw-videos
2 extract     ffmpeg: every 2-5th frame, drop blurry -> 150-300 sharp frames
3 reconstruct COLMAP/GLOMAP: SfM -> camera poses + sparse cloud
4 train       gsplat/Brush (GPU): optimize the Gaussian splat
5 optimize    splat-transform: crop/compress -> .sog/.ply + LOD (<= size budget)
6 qa          quality gate: metrics + optional manual review
7 publish     upload -> tours record -> has_tour=true -> notify agent -> ready
timeouts per stage; retries=2 w/ backoff; exhausted -> state=failed (dead-letter)
states: queued > extracting > reconstructing > training > optimizing > qa > ready | failed

===== PAGE 11 =====
emlak-platform · PRD v2
web-based · phone 3D tour
10
SCHEMA — SUPABASE / POSTGRES
§08  Data Model
RLS on all tables. Writes: agent_id = auth.uid(). Public read: only published properties +
children. leads: public insert, owner-only select.
agents (tenant, id=auth user)
· id, full_name, phone, slug unique
· agency_name?, logo_url?, brand_color?, bio? (public profile/branding)
properties
· id, agent_id FK, title, description
· type(konut|isyeri|arsa), status(draft|published)
· price, currency, address, district, city, lat, lng
· area_m2?, rooms?, has_tour, cover_url?, slug unique
· index:(agent_id),(status),(district),unique(slug)
property_media
· id, property_id FK, agent_id, kind(photo|cover|floorplan), url, sort_order
jobs
· id, property_id FK, agent_id, kind(splat)
· state, progress, error?, retries, gpu_minutes?, source_video_url
· index:(state),(property_id)
tours
· id, property_id FK, job_id FK, agent_id
· splat_url, lod_manifest_url?, gaussian_count?, file_bytes?, qa_status(pass|review|fail)
leads
· id, property_id FK, agent_id, name, phone, message?
· kvkk_consent bool, created_at, status(new|contacted|closed) (mini-CRM)
appointments (P1)
· id, property_id FK, agent_id, visitor_name, phone, slot_at, status
analytics_events
· id, property_id?, agent_id?, type(page_view|tour_open|lead|share), ts, meta
feasibility_studies (P1)
· id, agent_id, property_id?, parcel_m2, emsal, taks, avg_unit_m2, efficiency,
unit_price_m2?

===== PAGE 12 =====
emlak-platform · PRD v2
web-based · phone 3D tour
11
INTERFACE MAP
§09  Routes & API
Public
 GET / landing · GET /p/[slug] property page (ISR)
 GET /a/[agentSlug] agent profile (P1) · GET /embed/[slug] iframe tour widget
 GET /search browse + filters (P1)
Auth & Panel (protected)
 /login /register /auth/callback
 /dashboard · /properties /new /[id] · /leads /appointments /analytics /feasibility /settings
API
 POST /api/uploads/sign signed upload URL (auth)
 POST /api/jobs create splat job (auth)
 POST /api/leads public; rate-limit + Zod + KVKK consent; insert + Resend
 POST /api/events public; analytics ingest (page_view, tour_open, share)
 Worker: claims queued jobs (SKIP LOCKED) → pipeline → tours + notify

===== PAGE 13 =====
emlak-platform · PRD v2
web-based · phone 3D tour
12
WHAT V1 MUST DO
§10  Core Functional Requirements (P0)
Priority: [P0] must-have (v1 launch) · [P1] should (fast-follow) · [P2] could (future). MoSCoW.
FR-1 · Auth & multi-tenant core  [P0]
Email/password auth (Supabase). Protected panel. RLS enforced on every table; an agent sees and
mutates only their own rows.
GIVEN another agent's property_id WHEN any API/DB access is attempted THEN 403 / empty — no leak.
GIVEN a draft property WHEN its public /p/[slug] is opened THEN 404.
FR-2 · Phone capture flow & guidance  [P0]
In-panel guide for shooting a good walkthrough (slow, steady, overlapping, cover corners/floor/ceiling;
lock exposure). Web recorder or file upload. For early customers the founder/operator captures to this
standard. Video → signed URL → raw-videos.
GIVEN an agent starts a tour WHEN the capture screen opens THEN it shows the shooting guide before upload.
GIVEN a 4K video is selected WHEN upload begins THEN it stores to raw-videos and creates a jobs record
(queued).
FR-3 · Automatic 3D tour generation (async)  [P0]
Worker turns the video into a splat with no agent intervention. Fully async: the agent sees live
progress and is notified when ready. Pipeline + orchestration per §07 (claiming, timeouts, retries,
dead-letter).
GIVEN a valid video is uploaded WHEN processing completes THEN a tours record exists, has_tour=true,
viewable.
GIVEN an 80MB video is uploaded WHEN it is processed THEN work runs on the worker; no Vercel timeout.
GIVEN COLMAP or training fails after retries WHEN the job exhausts retries THEN state=failed with a clear
reason; agent can re-shoot/retry.
FR-4 · Tour quality gate + photo fallback  [P0]
Before publish, a QA step flags weak splats (metrics + optional manual review → qa_status). The public
page NEVER breaks: if a tour is missing, failed, or low-quality, it gracefully shows photos as the hero
instead.
GIVEN a splat fails QA WHEN the property is viewed THEN the page shows photos as hero, no broken viewer.
GIVEN a tour passes QA WHEN the property is published THEN the tour is the hero, photos below.
FR-5 · 3D tour viewer  [P0]
Browser viewer: fullscreen, touch/drag navigation, streamed LOD, within the mobile size budget (§12).
Loads after first paint so it never blocks page content or SEO.
GIVEN a mobile visitor opens a tour WHEN it loads THEN navigation is smooth (<= budget); page text was
already visible (SSR).
FR-6 · Listing management & publishing  [P0]
Property CRUD (Zod-validated). Multi-photo upload with ordering + cover. Location via map-click pin
(lat/lng) + reverse-geocoded address. Publish → shareable plain URL + on-demand ISR revalidate.
GIVEN an agent fills required fields and publishes WHEN they confirm THEN a clean shareable /p/[slug] URL is
produced and indexable.
FR-7 · Public property page  [P0]

===== PAGE 14 =====
emlak-platform · PRD v2
web-based · phone 3D tour
13
Layout: tour (or photo fallback) hero → photo gallery → details (price, rooms, m², type) → map → lead
form → agent contact. SSR/ISR, full SEO (title/description, OG card from cover, schema.org
RealEstateListing, sitemap, robots).
GIVEN a published property link is shared socially WHEN it renders a preview THEN an OG card with cover +
title + price appears.
FR-8 · Lead capture + KVKK  [P0]
Public lead form (name, phone, optional message) with a required KVKK consent checkbox + link to a
privacy/data-processing notice. Rate-limited + Zod. Inserts to leads and emails the agent (Resend).
GIVEN a visitor submits without consent WHEN they try to send THEN submission is blocked with a clear
message.
GIVEN a visitor submits with consent WHEN they send THEN the lead is stored and the agent is emailed
instantly.
FR-9 · Embeddable tour widget  [P0]
Every tour is embeddable via /embed/[slug] as a responsive iframe, so agents can paste it into their
marketplace ad or site. A copy-embed button lives in the panel.
GIVEN an agent copies the embed code WHEN they paste it into another site THEN the tour renders in an
iframe without login.
FR-10 · Analytics instrumentation  [P0]
Emit events for page_view, tour_open, lead, share to analytics_events; capture web-vitals. Powers the
success metrics in §03 and the panel dashboard.
GIVEN a visitor opens a page and a tour WHEN events fire THEN page_view and tour_open rows are recorded
for that property.

===== PAGE 15 =====
emlak-platform · PRD v2
web-based · phone 3D tour
14
USEFUL, BUT SEQUENCED BEHIND THE TOUR
§11  Secondary Feature Catalog (P1 / P2)
The 3D tour is the core; these make it a full real-estate site. Included so the data model and architecture
support them from day one.
P1 — fast-follow (should-have)
 Search & browse — public /search with filters (district, price, type, rooms, m², has-tour) + map
view. Turns standalone pages into a site.
 Agent public profile & branding — /a/[slug] with logo, color, bio, and all their listings.
 WhatsApp / call CTA — one-tap contact on every listing (high-value in Turkey).
 Appointment scheduling — visitor requests a viewing slot; lands in the panel.
 Per-listing analytics dashboard — views, tour opens, leads, conversion, over time.
 Mortgage / loan calculator — Turkish rates; monthly payment estimate on listings.
 Tour hotspots / annotations — clickable info inside the tour (boiler, room labels, m²) via
SuperSplat Studio.
 Feasibility-lite (land) — zoning calculator: parcel × emsal → buildable area, ~units, rough
value. (Moved from v1 core.)
P2 — future (could-have)
 AI virtual staging — furnish an empty flat virtually (highest-margin add-on).
 Floor-plan extraction from the splat.
 Property comparison and visitor favorites.
 Neighborhood / POI info (schools, transit).
 Multi-language (EN/AR) for foreign buyers.
 Mini-CRM — lead pipeline statuses + notes (schema already includes status).
 Auto social video reel / share cards from the tour.
 Custom domain per agent · agency / multi-user · native AR capture (Phase 3).

===== PAGE 16 =====
emlak-platform · PRD v2
web-based · phone 3D tour
15
ISO 25010 CHECKLIST
§12  Non-Functional Requirements
 Performance: public LCP < 2.5 s mobile; splat file-size budget (target set at launch, e.g. <= ~40
MB) + streamed LOD; next/image; viewer lazy-loads after first paint.
 Reliability: tour pipeline idempotent with retries + dead-letter; page never breaks on a
missing/failed tour (photo fallback); no data loss on worker crash (job resumes).
 Security: RLS on every table; short-lived signed upload URLs; service-role key only in worker;
lead form rate-limited + validated; PII encrypted in transit (TLS).
 Usability / Accessibility: mobile-first; keyboard focus visible; form labels; sufficient contrast;
Turkish copy in one place.
 Compatibility: works on mid-range Android + iOS Safari; embeddable iframe in third-party sites.
 Maintainability: shared Zod schemas; typed DB; modular tools; migrations in packages/db.
 Compliance (KVKK): consent capture on leads; privacy/data-processing notice; documented
data retention.

===== PAGE 17 =====
emlak-platform · PRD v2
web-based · phone 3D tour
16
HONEST ASSESSMENT — NOW RESOLVED IN SPEC
§13  Risks & Mitigations
The two biggest risks are tour quality/reliability and building before proving. Both are now handled
by requirements, not just noted.
Hero-feature reliability.
Fix (now in spec): FR-4 adds a QA gate + photo fallback; FR-2 defines capture guidance; the page
never breaks on a bad tour.
Prove before you build.
Fix (now in spec): §14 makes 'one killer tour, validated' a Phase-0 go/no-go gate before platform
work.
Processing time & unit cost.
Fix (now in spec): Async pipeline + notifications (FR-3); per-tour cost/time are tracked success
metrics (§03); jobs.gpu_minutes recorded.
Capture UX vs reality.
Fix (now in spec): Assumption stated: operator captures for early customers; self-serve upload is
offered, not relied on for demo quality.
Worker fragility.
Fix (now in spec): §07 specifies SKIP LOCKED claiming, per-stage timeouts, bounded retries,
dead-letter.
KVKK / PII.
Fix (now in spec): FR-8 requires consent + privacy notice before a lead can be submitted.
Mobile perf vs SEO.
Fix (now in spec): NFR sets a splat size budget + lazy viewer + SSR content; photo fallback when
the splat can't load.
Scope dilution.
Fix (now in spec): Feasibility moved to P1; v1 core is tour + listing + lead + embed + analytics
only.

===== PAGE 18 =====
emlak-platform · PRD v2
web-based · phone 3D tour
17
HOW TO BUILD IT IN A LOOP
§14  Build Order & Execution Model for Claude Code
The agent reads this PRD and builds in the loop below. It does not advance a milestone until that
milestone's Definition of Done passes its acceptance criteria.
LOOP (per milestone):
  1. read PRD; state the plan + files to create/change for this milestone
  2. implement (use exact table/column/route names from the PRD)
  3. write migrations + RLS policies + the milestone's Given/When/Then as tests
  4. run/verify; if a DoD check fails, fix before proceeding
  5. commit with a clear message; then move to the next milestone
Phase 0 — Prove the tour (GATE, before any platform build)
Produce ONE splat of a real property (phone capture → COLMAP → gsplat → SuperSplat cleanup →
viewer). Validate it makes people say "wow". Go/no-go before M0.
 M0 — Skeleton: monorepo, Supabase, env, empty deploy. DoD: empty app live, DB connected.
 M1 — Core (FR-1): auth + schema + RLS + panel shell + empty /p/[slug]. DoD: sign-in works,
RLS isolation test passes.
 M2 — Listing & public page (FR-6,7,8,10): CRUD + photos + map + public page + SEO +
lead + KVKK + events. DoD: publish → share → lead arrives; Lighthouse ≥ 90; events recorded.
 M3 — Tour (FR-2,3,4,5,9): capture flow + worker + orchestration + QA gate + photo fallback +
viewer + embed. DoD: test video → ready end-to-end; fallback verified; embed renders.
 M4 — Hardening: rate limits, error states, retries/timeouts, empty states, privacy page. DoD:
NFR checklist (§12) passes.
 Then P1 catalog (§11), starting with search + agent profile + analytics dashboard.

===== PAGE 19 =====
emlak-platform · PRD v2
web-based · phone 3D tour
18
AWAITING DECISION
§15  Open Questions
 [ops] GPU host: RunPod serverless vs dedicated vs own machine (drives cost/speed; worker is
host-agnostic).
 [stakeholder] Brand name + domain.
 [product] Pricing model (per-listing vs subscription) — shapes onboarding + limits.
 [eng] Splat file-size budget number + whether a manual QA step is needed at launch.
 [eng] Maps: MapLibre+OSM vs Google (satellite/parcel) for the land/arsa case.

===== PAGE 20 =====
emlak-platform · PRD v2
web-based · phone 3D tour
19
GO-TO-MARKET, PRICING, REVISION HISTORY
§16  Appendix
Go-to-market (parallel, independent of build)
 Build a demo landing with the Phase-0 tour + 1-2 sample properties.
 Cold-pitch 20-30 target agents/developers with the demo (sell the result, not the tech).
 Do the first 5 properties by hand; learn what they pay for; then prioritize P1 by demand.
Roadmap phases
 v1: core tour + listing + lead + embed + analytics (this document).
 Phase 2: search, agent branding, scheduling, hotspots, feasibility, mortgage calc, OTP, agency.
 Phase 3: AI staging, floor plans, operator network, native AR capture, custom domain, generative
massing (separate service).
Revision history
 v2 — restructured to PRD best practices (exec summary, SMART metrics, glossary, ISO-25010
NFRs, Given/When/Then per requirement); risk fixes baked into requirements (QA gate + photo
fallback, validate-first gate, worker orchestration, KVKK, perf budget); phone-3D-tour set as core;
expanded secondary feature catalog; feasibility moved to P1; added Claude Code loop execution
model.
 v1 — initial scope: core + tour + listing + feasibility (in v1) + build order.
