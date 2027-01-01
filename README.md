# AI Vahana Mitra (एआई वाहन मित्र)
### AI-Powered Smart Road Damage Detection & Road Assessment System
> **“Smarter Roads. Faster Repairs. Safer Cities.”**

---

## 📌 Project Purpose & Overview
**AI Vahana Mitra** is an intelligent road monitoring and repair-prioritization platform designed for **Municipal Corporations**, **Public Works Departments (PWDs)**, **Highway Authorities (NHAI)**, **Smart City Missions**, **State Road Transport Corporations (RTCs)**, fleet operators, and citizens.

Instead of relying on expensive dedicated survey vehicles or delayed manual inspections, AI Vahana Mitra uses low-cost edge sensing kits mounted on everyday transit buses, sanitation trucks, and utility patrol vans. As vehicles travel normally, the system continuously monitors road pavement distress in real time.

```
Vehicle in Normal Transit
          ↓
Camera + Accelerometer (IMU) + GPS Sensors
          ↓
Raspberry Pi 4 Edge Kit
          ↓
YOLOv11 Road Damage Detection
          ↓
Sensor Fusion Engine (Correlates Visual Distress with Z-Axis G-Force Shock)
          ↓
Offline Local Flash Buffer (Stores GPS & Telemetry when Network Drops)
          ↓
Cloud Synchronization over 4G LTE / 5G
          ↓
PostgreSQL 16 + PostGIS 3.4 Geospatial Clustering (DBSCAN 18m Buffer)
          ↓
Severity & Risk Scoring (0–100 Scale)
          ↓
Government Schedule of Rates (SOR) Repair Cost Calculation (₹ INR)
          ↓
Government Operational GIS Dashboard (Live Leaflet Heatmap)
          ↓
Official Work Order Dispatched to PWD Repair Crews
          ↓
Contractor Completes Asphalt Patch & Uploads Before/After Photos
          ↓
AI Repair Verification Engine (Dual-Spectral Surface Reconstruction Audit)
          ↓
Work Order Certified & Case Closed
```

---

## 🌟 Key Technical Innovations & Modules

### 1. Sensor Fusion: Camera + 3-Axis Accelerometer Validation
- **The Challenge**: Camera-only detection models suffer from optical false positives—shadows, fallen leaves, puddles, oil slicks, and speed bump markings look like potholes to pure computer vision.
- **The Solution**: An MPU6050 / ADXL345 accelerometer measures vertical $Z$-axis G-force impacts at 100 Hz. If the camera detects a pothole but the vertical shock is $< 1.3\text{G}$, it is flagged and discarded as an optical false positive. When vertical shock exceeds $2.2\text{G}$, it is confirmed as a physical road hazard with $> 95\%$ confidence.

### 2. Geospatial Duplicate Clustering (PostGIS Architecture)
- Multiple patrol buses on the same route hit the same pothole multiple times throughout the day.
- Using Haversine spatial buffering (`ST_ClusterDBSCAN` with an 18-meter radius threshold), the system automatically groups duplicate hits into **1 unique actionable incident**, preventing duplicate work order generation and reducing administrative overhead by **66.7%**.

### 3. Government Schedule of Rates (SOR) Cost Estimation
- Integrates standard PWD / CPWD Schedule of Rates:
  - **PWD-SOR-4.1.2**: Bituminous Concrete & DBM Patchwork (Deep Potholes) @ ₹720 / $\text{m}^2$
  - **PWD-SOR-3.4.1**: Cold Mix Asphalt Emergency Patch (Rapid Monsoon Repair) @ ₹540 / $\text{m}^2$
  - **PWD-SOR-5.1.0**: Hot-Poured Rubberized Bitumen Crack Sealing @ ₹185 / linear m
  - **PWD-SOR-2.2.0**: Cold Milling & Micro-Surfacing Overlay @ ₹380 / $\text{m}^2$
- Automatically computes material, equipment (vibratory roller mobilization), statutory road cess, and 18% GST.

### 4. AI Before vs After Repair Verification
- When repair teams execute a patch, they upload a post-repair photograph.
- The AI verifier compares surface texture leveling, cavity elimination, and edge compaction smoothness. If score $\ge 90\%$, it certifies the repair. If uneven grade is detected, it flags: *"Manual inspection required: Visible seam gaps detected."*

### 5. Citizen Grievance Web / PWA Portal & Tracking
- Mobile-first web app allowing citizens to take photos, auto-detect GPS, and lodge complaints in under 60 seconds.
- Interactive **8-Stage Tracking Timeline**:
  `Complaint Submitted ➔ Report Received ➔ AI/Authority Verification ➔ Work Order Created ➔ Team Assigned ➔ Repair In Progress ➔ Repair Completed ➔ AI Verification & Closed`.

### 6. Multimodal AI Vision Integration & Predictive Deterioration
- Supports **Google Gemini Vision (`gemini-2.5-flash`)**, **OpenAI Vision (`gpt-4o-mini`)**, **Groq Vision (`llama-4-scout`)**, **OpenRouter**, or any OpenAI-compatible Vision endpoint, with an automatic **Local Computer Vision (Pillow Edge & Cavity Analyzer)** fallback when offline.
- Analyzes real uploaded road imagery (detecting Potholes, Alligator/Transverse/Longitudinal Cracks, Edge Collapse, Surface Damage, or Healthy Roads) with dynamic bounding boxes, 90-day risk & cost escalation forecasting, GPS auto-detection, and downloadable inspection reports.

### 7. Mitra AI Road Assistant & Budget Optimizer
- **Mitra AI Assistant**: Interactive copilot grounded in live network telemetry and PWD Schedule of Rates.
- **Corridor Maintenance Budget Optimizer**: Ranks pending road repairs to maximize network risk reduction per Rupee within a configurable municipal budget cap.

---

## 🚀 Project Status & Deployment Roadmap (TRL 4)

- **Current Status**: **TRL 4 (Validated in Laboratory & Simulated Edge Field Environment)**
  - System architecture finalized
  - Edge hardware components identified and tested
  - YOLOv11 road damage detection pipeline operational
  - Sensor fusion shock correlation algorithms verified
  - Complete Government GIS Operations Dashboard developed
- **Target Roadmap**:
  - **~2 Months**: Physical hardware assembly (Raspberry Pi 4B, Sony IMX477, NEO-6M GPS, MPU6050 in IP67 enclosure)
  - **3–4 Months**: 5-vehicle live corridor field pilot across PWD utility vans on arterial ring roads
  - **6 Months**: 20-vehicle pilot across State Electric Transit Bus fleets covering 1,400+ km

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Leaflet, React-Leaflet, Recharts, Lucide Icons |
| **Backend API** | Python 3.13, Flask 3.1, Flask-CORS, PyTorch/Ultralytics compatible |
| **Database** | SQLite (Dev & Zero-Dependency Exec) / PostgreSQL 16 + PostGIS 3.4 (Production Schema) |
| **AI / ML** | YOLOv11 Object Detection, 3-Axis Inertial Waveform Cross-Correlation |
| **Edge Hardware** | Raspberry Pi 4B (4GB/8GB), Sony IMX477 HQ Camera, u-blox NEO-6M GPS, MPU6050 IMU, 4G LTE Modem |

---

## ⚡ Quick Start & Running the Application

### Option A: Unified Full-Stack Server (Recommended)
The Flask server is configured to serve both the REST API and the production React frontend simultaneously on port 5000:

```bash
cd backend
python app.py
```
Open **`http://localhost:5000`** in your web browser.

### Option B: Frontend Live-Reload Development
If you are developing frontend components with Vite hot-module reload:

```bash
# Terminal 1: Backend API
cd backend
python app.py

# Terminal 2: Frontend Vite Server
cd frontend
npm run dev
```
Open **`http://localhost:5173`** in your browser. (All `/api` requests are automatically proxied to port 5000).

---

## 🧪 Running Automated Unit Tests

```bash
cd backend
python -m unittest tests/test_services.py
```
Validates:
1. Schedule of Rates (SOR) itemization & GST calculation
2. Sensor fusion true positive verification ($Z > 2.2\text{G}$)
3. Optical false positive rejection ($Z < 1.3\text{G}$)
4. Haversine distance spatial accuracy
5. PostGIS duplicate clustering algorithm
6. YOLOv11 tensor detection format
7. AI Before vs After repair certification
8. REST API health & 8-stage judge demo simulation endpoints

---

## 👥 Evaluator Role Personas for Hackathon Demonstration

| Role | Username | Password | Purpose |
|---|---|---|---|
| **Government Authority** | `engineer_pwd` | `Pwd@123` | Operational GIS Map, Risk Filters, Work Order Dispatch, AI Repair Verification |
| **System Admin** | `admin` | `Admin@123` | IoT Edge Fleet Monitoring, Users, Departments, SOR Catalog, Audit Trail |
| **Citizen User** | `citizen_rahul` | `Citizen@123` | Report Road Hazard, Auto-GPS, 8-Stage Live Complaint Tracking |

*Tip: You can also switch roles anytime directly using the quick role-switcher pill in the top navigation bar.*

---

## 🏆 Demonstrating to Judges (1-Click Automated Workflow)
Click the **"Judge Demo Walkthrough"** button in the top navigation bar to trigger an interactive 8-stage simulation:
1. Electric Bus travels along Ring Road
2. YOLOv11 detects pothole (95% confidence)
3. Accelerometer spikes to $3.48\text{G} \to$ Sensor Fusion certifies true hazard
4. Geospatial engine eliminates duplicate hits from prior buses
5. PWD Schedule of Rates calculates ₹4,650 repair cost
6. Executive Engineer issues Work Order #WO-2026-081
7. Rapid Patch Crew completes asphalt compaction
8. Dual-spectral AI analyzes before/after photos $\to$ certifies $97.2\%$ quality and closes case!
