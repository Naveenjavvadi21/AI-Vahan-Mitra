"""
Database Layer & Models for AI Vahana Mitra.
Includes in-memory transactional storage with PostGIS schema definitions for production deployment.
"""

import threading
import time
from datetime import datetime

# Production PostgreSQL + PostGIS Schema Definition
POSTGIS_DDL_SCHEMA = """
-- PostgreSQL 16 + PostGIS 3.4 Schema for AI Vahana Mitra
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(80) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('Admin', 'Government Authority', 'Citizen')),
    department_id VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vehicles (
    id VARCHAR(50) PRIMARY KEY,
    vehicle_number VARCHAR(30) UNIQUE NOT NULL,
    vehicle_type VARCHAR(50) NOT NULL,
    department VARCHAR(100) NOT NULL,
    device_id VARCHAR(50) NOT NULL,
    driver_name VARCHAR(100),
    status VARCHAR(30) DEFAULT 'ONLINE',
    geom GEOMETRY(Point, 4326),
    last_sync_at TIMESTAMP WITH TIME ZONE,
    offline_buffered_records INT DEFAULT 0
);

CREATE TABLE road_damages (
    id VARCHAR(50) PRIMARY KEY,
    damage_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('Low', 'Medium', 'High', 'Critical')),
    risk_score INT NOT NULL CHECK (risk_score BETWEEN 0 AND 100),
    confidence_score NUMERIC(4,3) NOT NULL,
    location_name VARCHAR(255) NOT NULL,
    geom GEOMETRY(Point, 4326) NOT NULL,
    latitude NUMERIC(9,6) NOT NULL,
    longitude NUMERIC(9,6) NOT NULL,
    detected_by VARCHAR(50) NOT NULL,
    vehicle_id VARCHAR(50) REFERENCES vehicles(id),
    device_id VARCHAR(50),
    image_url TEXT,
    accelerometer_gforce NUMERIC(4,2),
    sensor_fusion_status VARCHAR(50),
    sor_item_code VARCHAR(50),
    estimated_repair_cost NUMERIC(10,2),
    status VARCHAR(30) DEFAULT 'Detected',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE work_orders (
    id VARCHAR(50) PRIMARY KEY,
    road_damage_id VARCHAR(50) REFERENCES road_damages(id),
    title VARCHAR(200) NOT NULL,
    assigned_department VARCHAR(100) NOT NULL,
    assigned_team VARCHAR(100) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    status VARCHAR(30) DEFAULT 'Pending',
    estimated_budget NUMERIC(10,2) NOT NULL,
    actual_cost NUMERIC(10,2),
    before_image_url TEXT,
    after_image_url TEXT,
    ai_verification_score NUMERIC(4,3),
    ai_verification_status VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expected_completion TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_damages_geom ON road_damages USING GIST(geom);
"""

class Storage:
    def __init__(self):
        self.lock = threading.Lock()
        self.users = []
        self.departments = []
        self.vehicles = []
        self.road_damages = []
        self.work_orders = []
        self.citizen_reports = []
        self.notifications = []
        self.audit_logs = []
        self.sor_catalog = []

    def get_all_damages(self):
        with self.lock:
            return list(self.road_damages)

    def get_damage_by_id(self, damage_id):
        with self.lock:
            for d in self.road_damages:
                if d["id"] == damage_id:
                    return dict(d)
            return None

    def add_damage(self, damage):
        with self.lock:
            self.road_damages.insert(0, damage)
            return damage

    def update_damage(self, damage_id, updates):
        with self.lock:
            for i, d in enumerate(self.road_damages):
                if d["id"] == damage_id:
                    self.road_damages[i].update(updates)
                    return self.road_damages[i]
            return None

    def get_all_work_orders(self):
        with self.lock:
            return list(self.work_orders)

    def add_work_order(self, wo):
        with self.lock:
            self.work_orders.insert(0, wo)
            return wo

    def update_work_order(self, wo_id, updates):
        with self.lock:
            for i, wo in enumerate(self.work_orders):
                if wo["id"] == wo_id:
                    self.work_orders[i].update(updates)
                    return self.work_orders[i]
            return None

    def get_all_vehicles(self):
        with self.lock:
            return list(self.vehicles)

    def get_vehicle_by_id(self, vehicle_id):
        with self.lock:
            for v in self.vehicles:
                if v["id"] == vehicle_id:
                    return dict(v)
            return None

    def update_vehicle(self, vehicle_id, updates):
        with self.lock:
            for i, v in enumerate(self.vehicles):
                if v["id"] == vehicle_id:
                    self.vehicles[i].update(updates)
                    return self.vehicles[i]
            return None

    def add_vehicle(self, vehicle):
        with self.lock:
            self.vehicles.append(vehicle)
            return vehicle

    def get_all_citizen_reports(self):
        with self.lock:
            return list(self.citizen_reports)

    def get_citizen_report_by_tracking_id(self, tracking_id):
        with self.lock:
            for r in self.citizen_reports:
                if r["tracking_id"] == tracking_id or r.get("id") == tracking_id:
                    return dict(r)
            return None

    def add_citizen_report(self, report):
        with self.lock:
            self.citizen_reports.insert(0, report)
            return report

    def update_citizen_report(self, tracking_id, updates):
        with self.lock:
            for i, r in enumerate(self.citizen_reports):
                if r["tracking_id"] == tracking_id:
                    self.citizen_reports[i].update(updates)
                    return self.citizen_reports[i]
            return None

    def get_notifications(self):
        with self.lock:
            return list(self.notifications)

    def add_notification(self, notif):
        with self.lock:
            self.notifications.insert(0, notif)
            return notif

    def mark_all_notifications_read(self):
        with self.lock:
            for n in self.notifications:
                n["is_read"] = True
            return True

    def get_audit_logs(self):
        with self.lock:
            return list(self.audit_logs)

    def add_audit_log(self, user, action, module, status="Success", details=""):
        with self.lock:
            log_entry = {
                "id": f"LOG-{int(time.time() * 1000) % 1000000}",
                "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "user": user,
                "action": action,
                "module": module,
                "status": status,
                "ip_address": "10.14.20.108",
                "details": details
            }
            self.audit_logs.insert(0, log_entry)
            return log_entry

    def get_departments(self):
        with self.lock:
            return list(self.departments)

db = Storage()
