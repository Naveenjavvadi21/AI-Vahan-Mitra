"""
Geospatial Duplicate Clustering Engine.
Aggregates duplicate sensor detections from multiple fleet vehicles / repeated passes
into unique actionable road damage incidents based on Haversine distance threshold (e.g., 15-20 meters).
Compatible with PostGIS ST_ClusterDBSCAN / ST_DWithin for production deployments.
"""

import math

def haversine_distance_meters(lat1, lon1, lat2, lon2):
    """
    Computes great-circle distance between two GPS coordinates in meters.
    """
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

    return R * c

def cluster_damage_detections(detections, distance_threshold_meters=18.0):
    """
    Groups raw detection points into unique clusters within distance threshold.
    Returns:
      - unique_clusters: list of clustered road damages with merged properties and hit counts
      - cluster_summary: total_raw, total_unique, duplicate_reduction_pct
    """
    if not detections:
        return {"clusters": [], "summary": {"raw_count": 0, "unique_count": 0, "reduction_pct": 0}}

    clusters = []
    visited = set()

    for i, det in enumerate(detections):
        if i in visited:
            continue

        current_cluster_members = [det]
        visited.add(i)

        lat_i = det["latitude"]
        lon_i = det["longitude"]

        for j, other in enumerate(detections):
            if j in visited:
                continue

            dist = haversine_distance_meters(lat_i, lon_i, other["latitude"], other["longitude"])
            if dist <= distance_threshold_meters:
                current_cluster_members.append(other)
                visited.add(j)

        # Compute centroid and aggregate attributes
        avg_lat = sum(m["latitude"] for m in current_cluster_members) / len(current_cluster_members)
        avg_lon = sum(m["longitude"] for m in current_cluster_members) / len(current_cluster_members)
        
        # Determine highest severity in cluster
        severity_order = {"Critical": 4, "High": 3, "Medium": 2, "Low": 1}
        max_severity = max(current_cluster_members, key=lambda x: severity_order.get(x.get("severity", "Low"), 1))["severity"]
        max_risk = max(m.get("risk_score", 50) for m in current_cluster_members)
        
        vehicles_involved = list(set(m.get("vehicle_id", "Unknown") for m in current_cluster_members))

        clusters.append({
            "cluster_id": f"CLUS-{1000 + len(clusters)}",
            "primary_id": current_cluster_members[0].get("id", f"DMG-{len(clusters)}"),
            "damage_type": current_cluster_members[0].get("damage_type", "Pothole"),
            "centroid_latitude": round(avg_lat, 6),
            "centroid_longitude": round(avg_lon, 6),
            "severity": max_severity,
            "risk_score": max_risk,
            "detection_count": len(current_cluster_members),
            "vehicles_detected": vehicles_involved,
            "first_detected": current_cluster_members[0].get("detected_at"),
            "last_detected": current_cluster_members[-1].get("detected_at"),
            "raw_detection_ids": [m.get("id") for m in current_cluster_members],
            "estimated_cost": current_cluster_members[0].get("estimated_cost", 2450.0),
            "status": current_cluster_members[0].get("status", "Verified")
        })

    raw_count = len(detections)
    unique_count = len(clusters)
    reduction_pct = round(((raw_count - unique_count) / raw_count * 100), 1) if raw_count > 0 else 0

    return {
        "clusters": clusters,
        "summary": {
            "raw_count": raw_count,
            "unique_count": unique_count,
            "duplicates_eliminated": raw_count - unique_count,
            "reduction_pct": reduction_pct,
            "clustering_algorithm": "Spatial Haversine DBSCAN (Radius: 18m)",
            "production_architecture": "PostGIS ST_ClusterDBSCAN"
        }
    }
