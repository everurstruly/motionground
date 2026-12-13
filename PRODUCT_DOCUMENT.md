# Motiongrounds / Campus Metro — Product Specification Document

**Document Type:** Product Specification (PRD)  
**Primary Commercial Model:** B2B (Enterprise / Institutional Authority Software)  
**End-User Service Model:** P2P Micro-Transit & Logistics Network (B2B2C)  
**Target Customers:** University Administrations, Residential Estate HOAs, Corporate Compounds, Private Enclaves  

---

## 1. Executive Summary & North Star

**Motiongrounds** is a B2B-governed transit, fleet management, and micro-logistics platform designed for institutions and landowners who control closed, geofenced perimeters.

* **The Customer (B2B):** University Transport Directorates, Estate HOAs, and private facility authorities who own the land, control the gates, and regulate internal transport.
* **The Product They Buy:** A comprehensive **Transit & Fleet Control Operating System** (`/hq`) that licenses drivers, eliminates gate cash leakage, audits concession levies, and enforces perimeter safety.
* **The Resident/Commuter Product (P2P):** Within that licensed perimeter, the system powers **Campus Metro**—a peer-to-peer mobility and dispatch network featuring seat pooling, tap-in Metro POS boarding, dynamic roll calls, and errand bidding.

---

## 2. Market Structure & Primary Buyer Persona

### The B2B Buyer Persona (The Landowner / Authority)
* **Title:** Director of Campus Transportation / Estate HOA Chairman / Facility Security Director.
* **Core Pain Points:**
  1. **Gate Cash Theft & Concession Leakage:** Touts and guards pocketing gate access fees and vehicle toll cash.
  2. **Security & Unverified Vehicles:** Rogue drivers entering private grounds, leading to theft, reckless driving, or student harassment.
  3. **Vehicle Roadworthiness & Breakdown Chaos:** Dilapidated shuttles breaking down inside the compound, blocking narrow corridors.
  4. **Traffic Congestion at Main Gates:** Unorganized queues and vehicles waiting endlessly for cash or bank transfers.
* **The B2B Value Proposition:** 100% digital visibility over every commercial vehicle inside their walls, automated levy deductions, zero cash handling, and safe, dignified transit for residents and students.

---

## 3. Product Architecture & Modules

```
+-------------------------------------------------------------------------------+
|                       B2B AUTHORITY CONTROL TOWER (/hq)                       |
|   • Fleet & Machine Registry        • Driver Vetting & Licensing              |
|   • Concession Levy Automation      • Gate Hub & Geofence Configuration       |
|   • Maintenance & Safety Audits     • Comprehensive Financial Ledger          |
+-------------------------------------------------------------------------------+
                                        |
                         AUTHORITY-GOVERNED PERIMETER
                                        |
        +-------------------------------+-------------------------------+
        |                                                               |
 [ P2P METRO TRANSIT ]                                           [ P2P DISPATCH ]
 • Seat Pooling & Split Fares                                    • Errand Task Broadcasting
 • Scan-to-Board Metro POS                                       • Runner Reverse Bidding
 • Live Payment Roll Call                                        • Shared Route Consolidation
 • Scheduling & Cohort Filters                                   • Verified Identity Handoff
```

---

### Module 1: The B2B Authority Control Tower (`/hq`)

The core commercial software purchased and deployed by the landowner:

1. **Driver & Vehicle Licensing Registry:**
   * Manage official operator permits for private shuttles, cabs, and dispatchers.
   * Verify driver identities, police clearances, and vehicle ownership contracts.
2. **Automated Concession Levies (Zero Cash Leakage):**
   * Automatically deduct the landowner’s daily operating levy per vehicle/run digitally.
   * Full revenue reporting for the university bursary or HOA treasury.
3. **Roadworthiness & Safety Compliance:**
   * Track mechanical inspection logs and driver ratings.
   * Automatically bar non-compliant vehicles from clearing roll calls.
4. **Hub & Corridor Management:**
   * Define official transit hubs (Gate 1, Science Complex, North Dorms) and set route parameters.

---

### Module 2: The P2P Campus Metro (Commuter Layer)

The commuter application used by residents, students, and drivers on the ground:

1. **P2P Ride Marketplace:**
   * Any licensed resident/driver can list routes and vehicle capacity.
   * Commuters join queues; fares are split automatically across seats.
2. **Scan-to-Board Metro POS:**
   * Driver’s device displays a dynamic vehicle QR code.
   * Boarding passengers scan to pay seat fares instantly without bank transfer delays.
3. **Digital Roll Call:**
   * Live manifest tracks onboard passengers (`Seat 1: Paid`, `Seat 2: Paid`).
   * Vehicle departs only when 100% of seats are verified paid.
4. **Scheduling & Preferences:**
   * Schedule departures in advance or ride on-demand.
   * Select solo ride or pooled shared seats.
   * Filter sharing cohorts (department, verified students, mutual circles).

---

### Module 3: P2P Dispatch & Errand Bidding

A micro-freight network utilizing peer movement inside the authority’s walls:
1. **Task Broadcasting:** Senders post internal delivery jobs (documents, packages, supplies).
2. **Runner Price Bidding:** Local peer runners bid prices and estimated delivery times.
3. **Consolidation:** Runners bundle multiple drop-offs along the same route to maximize earnings and keep delivery costs low.

---

## 4. Delivery Model: Single Multi-Zone App (The Slack Model)
* **Unified Mobile Marketplace:** One single consumer app for commuters and drivers across all locations.
* **Geofenced Authority Workspaces:** Users access their specific **Zone / Campus** based on verified credentials and GPS.
* **Isolated B2B Portals:** Each client institution receives an independent, secure **`/hq`** portal to govern their own perimeter.
