# Minutes of Product Strategy & Vision Discussion

**Project:** Motiongrounds / Campus Metro (for `pacct`)  
**Date:** October 8–11, 2026  
**Document Type:** Strategic Product Minutes & Architectural Consensus  
**Core Commercial Model:** B2B-Led Platform (B2B2C / B2B-Governed P2P)  
**Distribution:** Core Team & Stakeholders  

---

## 1. Executive Summary & Definitive Commercial Model

The fundamental commercial model of the platform is **B2B**:

* **The Primary Customer (The Buyer):** The **Landowner and Governing Authority** (University Administration, Estate HOAs, Corporate Compounds, Private Enclave Management). They own the physical land, control the security gates, and hold regulatory jurisdiction.
* **The Product They Buy:** A comprehensive **Transit, Fleet & Logistics Control System** to license operators, inspect vehicles, automate gate concession levies, and ensure perimeter safety.
* **The End-User Layer (P2P):** Within that authority-sanctioned perimeter, the system powers a frictionless **Peer-to-Peer (P2P) Metro & Dispatch Network** where residents, students, and independent drivers pool seats, tap-in via Metro POS, and execute verified roll calls.

---

## 2. Key Strategic Pillars

### 1. Why B2B is the Commercial Core
* **Jurisdiction & Access Control:** Private campuses and gated estates have physical boom gates and security forces. Outside apps that try to operate without authority approval get blocked or banned.
* **Mandated Adoption (Zero CAC):** When the University Transport Directorate or Estate HOA buys the system, they mandate it across the perimeter:
  * *"All commercial shuttles, cabs, and dispatchers operating inside our gates must use this platform."*
  * This delivers 100% driver and commuter liquidity on Day 1 without burning consumer marketing capital.
* **Direct B2B Revenue Streams:**
  * Software licensing / SaaS fee to the landowner/authority.
  * Automated cut on daily gate concession levies collected from commercial vehicles.
  * Platform clearing fee on digital transit transactions.

### 2. The B2B Landowner Value Proposition (`/hq`)
* **Fleet, Driver & Contractor Licensing:** Complete digital registry of every authorized driver, vehicle plate, and ownership contract.
* **Gate Concession Levies & Zero Cash Leakage:** Traditional paper tickets and gate touts result in massive cash theft. The platform digitizes all concession fee deductions automatically.
* **Safety, Compliance & Roadworthiness:** Automated inspection tracking and incident auditing. Unverified or suspended vehicles cannot clear the roll call.

### 3. The P2P Commuter Experience (Campus Metro)
* **Seat Pooling & Split Fares:** Cost-sharing queues along fixed corridors (Gate ➔ Halls ➔ Quads).
* **Metro Scan POS & Digital Roll Call:** Passengers tap/scan the driver's QR code on boarding; driver's live manifest clears payments (`Seat 1: Paid`, `Seat 2: Paid`); vehicle departs only when roll call is 100% verified.
* **P2P Dispatch & Errand Bidding:** Verified residents broadcast delivery requests; local runners bid prices; runs are consolidated along common corridors.

### 4. Integration with `pacct` (The Emerging-Market Superapp)
* **High-Frequency Utility Wedge:** Daily transit (2x–4x daily commute) provides `pacct` with sticky, daily active users (DAUs).
* **The "Pact" Metaphor:** A shared commitment between pooled passengers to show up on time, split fares fairly, and respect departure cutoffs.

---

## 3. Architecture Decision: Single Multi-Zone App (The Slack Model)
* **No White-Label App Store Chaos:** Rather than maintaining dozens of separate app builds, we operate **one single consumer app**.
* **Geofenced Authority Workspaces:** Users access their specific **Zone / Campus** based on verified credentials and GPS.
* **Dedicated Authority Portals:** Each paying institution gets an isolated, secure **`/hq` Admin Control Tower** to manage their fleet, drivers, hubs, and revenue logs.
