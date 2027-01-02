"""
Seed Data for AI Vahana Mitra platform.
Populates realistic Smart City infrastructure data, IoT edge devices, and road damage detections.
"""

from database import db
from services.sor_calculator import calculate_repair_cost
from services.auth_otp_service import hash_password, load_persisted_users

def initialize_seed_data():
    # 1. Users (seeded with hashed passwords + merged with OTP-verified persisted users)
    seeded_users = [
        {
            "id": "USR-ADM-01",
            "username": "admin",
            "name": "J Naveen Kumar",
            "email": "admin@vahanamitra.gov.in",
            "role": "Admin",
            "department": "Smart City Mission Command Center",
            "phone": "+91 98100 12345",
            "password_hash": hash_password("password123"),
            "email_verified": True,
            "status": "Active",
            "login_count": 0,
            "last_login_at": None
        },
        {
            "id": "USR-ENG-02",
            "username": "government",
            "name": "Er. Priya Sharma",
            "email": "priya.sharma@pwd.gov.in",
            "role": "Government Authority",
            "department": "PWD Central Road Division",
            "phone": "+91 98200 67890",
            "password_hash": hash_password("password123"),
            "email_verified": True,
            "status": "Active",
            "login_count": 0,
            "last_login_at": None
        },
        {
            "id": "USR-CIT-03",
            "username": "citizen",
            "name": "Rahul Verma",
            "email": "rahul.verma@example.com",
            "role": "Citizen",
            "department": "Citizen Grievance Cell",
            "phone": "+91 98300 45678",
            "password_hash": hash_password("password123"),
            "email_verified": True,
            "status": "Active",
            "login_count": 0,
            "last_login_at": None
        }
    ]
    persisted = load_persisted_users()
    by_id = {u["id"]: u for u in seeded_users}
    for pu in persisted:
        if pu.get("id"):
            by_id[pu["id"]] = pu
    db.users = list(by_id.values())

    # 2. Departments
    db.departments = [
        {"id": "DEP-PWD-01", "name": "Public Works Department (PWD) Division 1", "jurisdiction": "Central & South Arterial Roads", "head": "Superintending Engineer A. K. Gupta", "active_teams": 6},
        {"id": "DEP-NHAI-02", "name": "National Highways Authority of India (NHAI)", "jurisdiction": "Expressway Corridors & Ring Bypass", "head": "Project Director S. Raman", "active_teams": 4},
        {"id": "DEP-MCD-03", "name": "Municipal Corporation Road Maintenance", "jurisdiction": "Sectoral Roads & Residential Colonies", "head": "Executive Engineer R. Tyagi", "active_teams": 8},
        {"id": "DEP-DTC-04", "name": "State Transport Corporation Fleet Monitoring", "jurisdiction": "Bus Route Patrol & Edge Telemetry", "head": "Fleet Manager Vikram Dev", "active_teams": 3}
    ]

    # 3. Fleet Vehicles & Raspberry Pi Edge Devices
    db.vehicles = [
        {
            "id": "VEH-01",
            "vehicle_number": "DL-01-EA-4821",
            "vehicle_type": "State Electric City Bus (Route 419)",
            "driver_name": "Satish Kumar",
            "department": "State Transport Fleet",
            "device_id": "RPI-EDGE-101",
            "hardware": "Raspberry Pi 4B (4GB) + IMX477 HQ Camera + NEO-6M GPS + MPU6050",
            "status": "ONLINE",
            "current_location": "Ring Road near Lajpat Nagar",
            "latitude": 28.5678,
            "longitude": 77.2435,
            "speed_kmh": 36.2,
            "gps_status": "LOCKED (11 Satellites)",
            "camera_status": "ACTIVE (30 FPS 1080p)",
            "accelerometer_status": "CALIBRATED (100 Hz)",
            "network_status": "4G LTE (Good - 32ms)",
            "local_buffered_records": 0,
            "last_sync": "1 min ago",
            "total_detections_today": 18
        },
        {
            "id": "VEH-02",
            "vehicle_number": "DL-02-CB-9021",
            "vehicle_type": "PWD Rapid Inspection Utility Van #4",
            "driver_name": "Manoj Rawat",
            "department": "PWD Central Division",
            "device_id": "RPI-EDGE-102",
            "hardware": "Raspberry Pi 4B (8GB) + Global Shutter Camera + RTK GPS + ADXL345",
            "status": "ONLINE",
            "current_location": "NH-48 Mahipalpur Expressway",
            "latitude": 28.5392,
            "longitude": 77.1189,
            "speed_kmh": 54.0,
            "gps_status": "LOCKED (14 Satellites RTK)",
            "camera_status": "ACTIVE (60 FPS)",
            "accelerometer_status": "CALIBRATED",
            "network_status": "5G Connected",
            "local_buffered_records": 0,
            "last_sync": "Just now",
            "total_detections_today": 31
        },
        {
            "id": "VEH-03",
            "vehicle_number": "DL-08-AA-3140",
            "vehicle_type": "Municipal Waste Transport #12",
            "driver_name": "Ramesh Chander",
            "department": "Municipal Corporation",
            "device_id": "RPI-EDGE-103",
            "hardware": "Raspberry Pi 4B + Wide Angle Cam + GPS + MPU6050",
            "status": "SYNCING",
            "current_location": "Connaught Place Outer Circle",
            "latitude": 28.6315,
            "longitude": 77.2167,
            "speed_kmh": 22.4,
            "gps_status": "LOCKED (8 Satellites)",
            "camera_status": "ACTIVE",
            "accelerometer_status": "CALIBRATED",
            "network_status": "4G LTE (Buffering 4 records)",
            "local_buffered_records": 4,
            "last_sync": "3 mins ago",
            "total_detections_today": 12
        },
        {
            "id": "VEH-04",
            "vehicle_number": "DL-04-TG-7819",
            "vehicle_type": "Smart City Route Patrol SUV",
            "driver_name": "Dinesh Negi",
            "department": "Smart City Mission",
            "device_id": "RPI-EDGE-104",
            "hardware": "Raspberry Pi 4B + IMX219 Cam + GPS + Accelerometer",
            "status": "WARNING",
            "current_location": "Aurobindo Marg AIIMS Underpass",
            "latitude": 28.5662,
            "longitude": 77.2081,
            "speed_kmh": 0.0,
            "gps_status": "WEAK SIGNAL (Underpass)",
            "camera_status": "ACTIVE",
            "accelerometer_status": "CHECK SENSOR AXIS",
            "network_status": "3G Fallback",
            "local_buffered_records": 9,
            "last_sync": "14 mins ago",
            "total_detections_today": 8
        }
    ]

    # 4. Road Damage Records
    db.road_damages = [
        {
            "id": "DMG-101",
            "damage_type": "Pothole",
            "location_name": "Ring Road Near Lajpat Nagar Flyover Pier 14",
            "latitude": 28.5684,
            "longitude": 77.2428,
            "severity": "Critical",
            "risk_score": 94,
            "confidence_score": 0.96,
            "detected_by": "Edge AI (YOLOv11)",
            "vehicle_id": "DL-01-EA-4821",
            "device_id": "RPI-EDGE-101",
            "detected_at": "2026-09-12 11:24:00",
            "accelerometer_gforce": 3.42,
            "sensor_fusion_status": "VERIFIED_ROAD_DAMAGE",
            "dimensions": {"area_sqm": 2.8, "depth_cm": 8.8, "length_m": 1.9},
            "sor_item_code": "PWD-SOR-4.1.2",
            "sor_item_name": "Bituminous Concrete & DBM Patchwork",
            "estimated_repair_cost": 4350.0,
            "status": "Work Order Created",
            "work_order_id": "WO-2026-081",
            "image_url": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
            "description": "Deep localized crater posing severe hazard to two-wheelers and high-speed bus transit."
        },
        {
            "id": "DMG-102",
            "damage_type": "Alligator Crack",
            "location_name": "NH-48 Expressway Km 14.2 (Southbound)",
            "latitude": 28.5385,
            "longitude": 77.1215,
            "severity": "High",
            "risk_score": 78,
            "confidence_score": 0.91,
            "detected_by": "Edge AI (YOLOv11)",
            "vehicle_id": "DL-02-CB-9021",
            "device_id": "RPI-EDGE-102",
            "detected_at": "2026-09-12 12:45:10",
            "accelerometer_gforce": 2.15,
            "sensor_fusion_status": "VERIFIED_STRUCTURAL_CRACK",
            "dimensions": {"area_sqm": 4.5, "depth_cm": 2.2, "length_m": 3.8},
            "sor_item_code": "PWD-SOR-2.2.0",
            "sor_item_name": "Cold Milling & Micro-Surfacing",
            "estimated_repair_cost": 3120.0,
            "status": "Verified",
            "work_order_id": "WO-2026-082",
            "image_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
            "description": "Extensive structural fatigue cracking with water seepage risk."
        },
        {
            "id": "DMG-103",
            "damage_type": "Transverse Crack",
            "location_name": "Aurobindo Marg near Green Park Metro",
            "latitude": 28.5581,
            "longitude": 77.2062,
            "severity": "Medium",
            "risk_score": 48,
            "confidence_score": 0.88,
            "detected_by": "Edge AI (YOLOv11)",
            "vehicle_id": "DL-04-TG-7819",
            "device_id": "RPI-EDGE-104",
            "detected_at": "2026-09-12 09:15:30",
            "accelerometer_gforce": 1.35,
            "sensor_fusion_status": "VERIFIED_STRUCTURAL_CRACK",
            "dimensions": {"area_sqm": 0.8, "depth_cm": 1.2, "length_m": 4.6},
            "sor_item_code": "PWD-SOR-5.1.0",
            "sor_item_name": "Hot-Poured Rubberized Bitumen Crack Sealing",
            "estimated_repair_cost": 1480.0,
            "status": "Pending Verification",
            "work_order_id": None,
            "image_url": "https://images.unsplash.com/photo-1584463699020-008b8b0e8c05?auto=format&fit=crop&w=800&q=80",
            "description": "Continuous thermal transverse fissure across lane 1."
        },
        {
            "id": "DMG-104",
            "damage_type": "Pothole",
            "location_name": "Connaught Place Radial Road 4",
            "latitude": 28.6322,
            "longitude": 77.2185,
            "severity": "Medium",
            "risk_score": 52,
            "confidence_score": 0.89,
            "detected_by": "Edge AI (YOLOv11)",
            "vehicle_id": "DL-08-AA-3140",
            "device_id": "RPI-EDGE-103",
            "detected_at": "2026-09-12 08:30:15",
            "accelerometer_gforce": 2.38,
            "sensor_fusion_status": "VERIFIED_ROAD_DAMAGE",
            "dimensions": {"area_sqm": 1.4, "depth_cm": 4.5, "length_m": 1.2},
            "sor_item_code": "PWD-SOR-3.4.1",
            "sor_item_name": "Cold Mix Asphalt Emergency Patch",
            "estimated_repair_cost": 1780.0,
            "status": "Assigned",
            "work_order_id": "WO-2026-083",
            "image_url": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
            "description": "Surface cavity causing vehicular jarring during peak traffic."
        },
        {
            "id": "DMG-105",
            "damage_type": "Pothole",
            "location_name": "Mathura Road near Pragati Maidan Gate 5",
            "latitude": 28.6189,
            "longitude": 77.2415,
            "severity": "Critical",
            "risk_score": 86,
            "confidence_score": 0.95,
            "detected_by": "Citizen & AI Cross-Verified",
            "vehicle_id": "DL-01-EA-4821",
            "device_id": "RPI-EDGE-101",
            "detected_at": "2026-09-11 16:40:00",
            "accelerometer_gforce": 3.12,
            "sensor_fusion_status": "VERIFIED_ROAD_DAMAGE",
            "dimensions": {"area_sqm": 3.2, "depth_cm": 7.5, "length_m": 2.1},
            "sor_item_code": "PWD-SOR-4.1.2",
            "sor_item_name": "Bituminous Concrete & DBM Patchwork",
            "estimated_repair_cost": 4820.0,
            "status": "Repair Completed",
            "work_order_id": "WO-2026-080",
            "image_url": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80",
            "description": "Repaired and verified by AI post-compaction scan."
        }
    ]

    # 5. Work Orders
    db.work_orders = [
        {
            "id": "WO-2026-081",
            "road_damage_id": "DMG-101",
            "title": "Emergency DBM Patching - Ring Road Flyover Pier 14",
            "location": "Ring Road Near Lajpat Nagar Flyover Pier 14",
            "damage_type": "Pothole",
            "priority": "Critical",
            "assigned_department": "Public Works Department (PWD) Division 1",
            "assigned_team": "Rapid Response Patch Team Alpha",
            "contractor": "Apex Infra Maintenance Ltd",
            "estimated_budget": 4350.0,
            "start_date": "2026-09-12",
            "expected_completion": "2026-09-13",
            "status": "In Progress",
            "before_image_url": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
            "after_image_url": None,
            "ai_verification_status": "Pending Repair Completion",
            "ai_verification_score": None
        },
        {
            "id": "WO-2026-082",
            "road_damage_id": "DMG-102",
            "title": "Fatigue Crack Resurfacing - NH-48 Km 14.2",
            "location": "NH-48 Expressway Km 14.2 (Southbound)",
            "damage_type": "Alligator Crack",
            "priority": "High",
            "assigned_department": "National Highways Authority of India (NHAI)",
            "assigned_team": "NHAI Corridor Team 2",
            "contractor": "Highways Maintenance Corp",
            "estimated_budget": 3120.0,
            "start_date": "2026-09-13",
            "expected_completion": "2026-09-15",
            "status": "Assigned",
            "before_image_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
            "after_image_url": None,
            "ai_verification_status": "Scheduled",
            "ai_verification_score": None
        },
        {
            "id": "WO-2026-080",
            "road_damage_id": "DMG-105",
            "title": "Pothole Cavity Reconstruction - Mathura Road Gate 5",
            "location": "Mathura Road near Pragati Maidan Gate 5",
            "damage_type": "Pothole",
            "priority": "Critical",
            "assigned_department": "Public Works Department (PWD) Division 1",
            "assigned_team": "Central Zone Asphalt Crew",
            "contractor": "National Paving Infrastructure",
            "estimated_budget": 4820.0,
            "start_date": "2026-09-10",
            "expected_completion": "2026-09-11",
            "status": "Verified & Closed",
            "before_image_url": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80",
            "after_image_url": "https://images.unsplash.com/photo-1584463699020-008b8b0e8c05?auto=format&fit=crop&w=800&q=80",
            "ai_verification_status": "Repair Verified",
            "ai_verification_score": 0.965,
            "closed_at": "2026-09-11 18:30:00"
        }
    ]

    # 6. Citizen Reports
    db.citizen_reports = [
        {
            "id": "CIT-2026-8941",
            "tracking_id": "CIT-2026-8941",
            "citizen_name": "Rahul Verma",
            "phone": "+91 98300 45678",
            "damage_type": "Pothole",
            "location": "Near Lajpat Nagar Metro Pillar 124",
            "latitude": 28.5684,
            "longitude": 77.2428,
            "description": "Deep pothole filled with stagnant rainwater. Two motorcycles slipped this morning.",
            "image_url": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
            "submitted_at": "2026-09-12 08:20:00",
            "status": "Repair In Progress",
            "current_step": 5,
            "work_order_id": "WO-2026-081",
            "timeline": [
                {"step": "Complaint Submitted", "timestamp": "2026-09-12 08:20:00", "completed": True, "notes": "Registered via Citizen Web App"},
                {"step": "Report Received", "timestamp": "2026-09-12 08:22:00", "completed": True, "notes": "Corroborated by Bus 419 Edge Sensor data"},
                {"step": "AI / Authority Verification", "timestamp": "2026-09-12 08:35:00", "completed": True, "notes": "Sensor Fusion verified (3.42G impact)"},
                {"step": "Work Order Created", "timestamp": "2026-09-12 09:00:00", "completed": True, "notes": "Work Order #WO-2026-081 generated"},
                {"step": "Repair Team Assigned", "timestamp": "2026-09-12 09:30:00", "completed": True, "notes": "Assigned to PWD Rapid Patch Team Alpha"},
                {"step": "Repair In Progress", "timestamp": "2026-09-12 11:00:00", "completed": True, "notes": "Asphalt cutting and tack coat in progress"},
                {"step": "Repair Completed", "timestamp": None, "completed": False, "notes": "Awaiting patch completion"},
                {"step": "AI Verification & Closed", "timestamp": None, "completed": False, "notes": "Post-repair AI audit scheduled"}
            ]
        },
        {
            "id": "CIT-2026-8942",
            "tracking_id": "CIT-2026-8942",
            "citizen_name": "Ananya Sen",
            "phone": "+91 97111 88290",
            "damage_type": "Crack",
            "location": "Safdarjung Enclave B-Block Main Gate",
            "latitude": 28.5630,
            "longitude": 77.1950,
            "description": "Wide crack spanning across the road right before the school speed bump.",
            "image_url": "https://images.unsplash.com/photo-1584463699020-008b8b0e8c05?auto=format&fit=crop&w=800&q=80",
            "submitted_at": "2026-09-12 10:15:00",
            "status": "AI / Authority Verification",
            "current_step": 3,
            "work_order_id": None,
            "timeline": [
                {"step": "Complaint Submitted", "timestamp": "2026-09-12 10:15:00", "completed": True, "notes": "Registered via Citizen Web App"},
                {"step": "Report Received", "timestamp": "2026-09-12 10:16:00", "completed": True, "notes": "Awaiting patrol vehicle cross-validation"},
                {"step": "AI / Authority Verification", "timestamp": "2026-09-12 10:45:00", "completed": True, "notes": "Under review by PWD Division 1"},
                {"step": "Work Order Created", "timestamp": None, "completed": False, "notes": "Pending approval"},
                {"step": "Repair Team Assigned", "timestamp": None, "completed": False, "notes": ""},
                {"step": "Repair In Progress", "timestamp": None, "completed": False, "notes": ""},
                {"step": "Repair Completed", "timestamp": None, "completed": False, "notes": ""},
                {"step": "AI Verification & Closed", "timestamp": None, "completed": False, "notes": ""}
            ]
        }
    ]

    # 7. Notifications
    db.notifications = [
        {
            "id": "NOTIF-01",
            "title": "Critical Road Hazard Alert",
            "message": "3.42G impact registered by Bus DL-01-EA-4821 on Ring Road Lajpat Nagar. Risk Score: 94.",
            "type": "Critical",
            "time": "15 mins ago",
            "is_read": False,
            "link": "/reports/DMG-101"
        },
        {
            "id": "NOTIF-02",
            "title": "New Citizen Grievance Received",
            "message": "Citizen Rahul Verma reported severe pothole near Metro Pillar 124 (CIT-2026-8941).",
            "type": "Info",
            "time": "1 hour ago",
            "is_read": False,
            "link": "/citizen"
        },
        {
            "id": "NOTIF-03",
            "title": "Work Order WO-2026-081 In Progress",
            "message": "Rapid Response Patch Team Alpha dispatched to Ring Road Flyover Pier 14.",
            "type": "Success",
            "time": "2 hours ago",
            "is_read": True,
            "link": "/work-orders"
        },
        {
            "id": "NOTIF-04",
            "title": "Edge Device Sensor Warning",
            "message": "Vehicle DL-04-TG-7819 reported GPS signal attenuation under AIIMS underpass.",
            "type": "Warning",
            "time": "3 hours ago",
            "is_read": True,
            "link": "/vehicles"
        }
    ]

    # 8. Audit Logs
    db.audit_logs = [
        {"id": "LOG-58102", "timestamp": "2026-09-12 11:25:12", "user": "SYSTEM (Edge AI)", "action": "YOLOv11 Detection & Sensor Fusion Match", "module": "Detection Engine", "status": "Success", "ip_address": "10.14.20.108", "details": "Verified 3.42G impact for DMG-101"},
        {"id": "LOG-58101", "timestamp": "2026-09-12 11:30:00", "user": "Er. Priya Sharma (PWD)", "action": "Work Order Created", "module": "Work Orders", "status": "Success", "ip_address": "10.14.20.45", "details": "Issued WO-2026-081 to Rapid Patch Alpha"},
        {"id": "LOG-58098", "timestamp": "2026-09-12 10:15:00", "user": "citizen_rahul", "action": "Citizen Complaint Lodged", "module": "Citizen Grievance", "status": "Success", "ip_address": "49.36.110.22", "details": "Complaint CIT-2026-8941 registered with GPS"},
        {"id": "LOG-58085", "timestamp": "2026-09-11 18:32:15", "user": "SYSTEM (AI Verifier)", "action": "Post-Repair Computer Vision Audit", "module": "Repair Verifier", "status": "Success", "ip_address": "10.14.20.108", "details": "Mathura Road repair certified with 96.5% confidence"}
    ]
