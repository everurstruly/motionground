# Motiongrounds — Product Vision Document (PVD)

**Status:** Living Strategic Compass  
**Primary Commercial Model:** B2B-Led (Authority / Landowner Platform)  
**End-User Model:** P2P Micro-Transit & Logistics Network (B2B2C)  
**Core Thesis:** Authority-governed private perimeters are natural monopolies where digital infrastructure must serve the landowner first to achieve mandated, frictionless consumer adoption.  

---

## 1. The Core Thesis: Why B2B is the Foundation

Every closed, high-density environment—university campus, private gated estate, medical center, industrial park—is governed by a **Landowner / Authority**:
* They own the land.
* They control the security gates and boom barriers.
* They decide which commercial drivers and vehicles are allowed inside.

Open consumer apps (Uber, Bolt) treat these areas like open public roads and get blocked at the gate. 

**Motiongrounds partners directly with the Landowner (B2B).** We provide the university administration or estate HOA with the **software to govern, license, and monetize transit and logistics inside their private perimeter**. 

Once the authority adopts the platform, **they mandate it across their gates**, eliminating driver and rider acquisition costs overnight.

---

## 2. The Two-Sided Platform Reality

```
                   +---------------------------------------------+
                   |          B2B LANDOWNER / AUTHORITY          |
                   |  (University Admin / Estate HOA / Security) |
                   +---------------------------------------------+
                                          |
                     BUYS & MANDATES FLEET/TRANSIT OS (/hq)
                     • Automated Concession Levies (No cash theft)
                     • Driver Vetting & Machine Registry
                     • Roadworthiness & Safety Enforcement
                                          |
                   +---------------------------------------------+
                   |       P2P COMMUTER & COURIER MARKETPLACE    |
                   |      (Residents / Students / Drivers)       |
                   +---------------------------------------------+
                                          |
                     USES "CAMPUS METRO" INSIDE THE WALLS
                     • Seat Cost-Pooling (70% cheaper rides)
                     • Metro POS Tap-In Boarding
                     • Digital Roll Call Manifest
                     • P2P Dispatch Bidding
```

---

## 3. The Core Problems Solved for the B2B Landowner

1. **Gate Cash Theft & Concession Leakage:**  
   Currently, transport unions, security guards, and touts collect paper gate levies in cash. The platform digitizes every trip and automates concession fee deductions directly to the institution's treasury.
2. **Security & Perimeter Integrity:**  
   Rogue, unverified drivers are banned from picking up passengers inside private grounds. Every driver and machine has a verified digital credential.
3. **Traffic Congestion & Disorder:**  
   Replaces chaotic shouting and bank-transfer arguments at main gates with orderly transit Hubs and 300ms Metro POS tap-ins.
4. **Maintenance & Fleet Safety:**  
   Vehicles failing roadworthiness inspections are locked in the system and cannot clear roll calls.

---

## 4. The P2P Value for the Community (Campus Metro)

* **Radical Affordability:** Vehicle costs are split across seats (e.g., ₦300–₦500 instead of ₦2,000 solo fares).
* **Frictionless Boarding:** Drivers hold up their dynamic QR code; boarding passengers tap/scan; digital roll calls verify payment instantly.
* **Intra-Perimeter Dispatch:** Residents broadcast errand requests; peer runners bid competitive prices to carry items across grounds.
* **Parent App Integration (`pacct`):** Functions as the high-velocity daily transit wedge (2x–4x daily commute) powering daily active usage for the `pacct` superapp.

---

## 5. Architectural Invariants

* **Single Multi-Zone Marketplace (The Slack Model):** One universal mobile app for all commuters and drivers; users join their specific authority-governed Zone via GPS and verified credentials.
* **Isolated B2B Command Towers (`/hq`):** Each paying institution receives an independent administrative portal to manage their hubs, fleet permits, and concession revenue.
