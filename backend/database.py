
"""
AegisCloud AI - Database Module

SQLite storage for:
- Incident records
- Firewall-rule records
- Contact inquiries

Note:
Firewall entries are database records. This module does not
apply or remove operating-system firewall rules.
"""

import os
import sqlite3
import time
import uuid


# ---------------------------------------------------------
# Database configuration
# ---------------------------------------------------------

if os.environ.get("VERCEL") == "1":
    # Vercel serverless: temporary writable storage
    DB_PATH = "/tmp/cloud_security.db"
else:
    # Local development: project database
    DB_PATH = os.path.join(
        os.path.dirname(os.path.abspath(__file__)),
        "cloud_security.db"
    )


def get_connection():
    """Create a SQLite database connection."""
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


# ---------------------------------------------------------
# Database initialization
# ---------------------------------------------------------

def init_db():
    """Create database tables if they do not already exist."""

    with get_connection() as conn:

        conn.execute("""
            CREATE TABLE IF NOT EXISTS incidents (
                id TEXT PRIMARY KEY,
                timestamp TEXT NOT NULL,
                src_ip TEXT NOT NULL,
                dst_ip TEXT NOT NULL,
                dst_port INTEGER NOT NULL,
                protocol TEXT NOT NULL,
                packet_rate INTEGER NOT NULL,
                attack_class TEXT NOT NULL,
                confidence REAL NOT NULL,
                severity_weight REAL NOT NULL,
                asset_criticality REAL NOT NULL,
                risk_score REAL NOT NULL,
                tier TEXT NOT NULL,
                action TEXT NOT NULL,
                status TEXT NOT NULL
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS firewall_rules (
                id TEXT PRIMARY KEY,
                ip TEXT NOT NULL,
                rule_cmd TEXT NOT NULL,
                reason TEXT NOT NULL,
                created_at TEXT NOT NULL,
                active INTEGER DEFAULT 1
            )
        """)

        conn.execute("""
            CREATE TABLE IF NOT EXISTS contact_inquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                area TEXT NOT NULL DEFAULT '',
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_incidents_timestamp
            ON incidents(timestamp)
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_incidents_src_ip
            ON incidents(src_ip)
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_incidents_tier
            ON incidents(tier)
        """)

        conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_firewall_active
            ON firewall_rules(active)
        """)

    # No automatic sample records are inserted.
    # The dashboard should reflect actual submitted records.


# ---------------------------------------------------------
# Incident management
# ---------------------------------------------------------

def add_incident(incident_data):
    """
    Store an incident returned by the traffic analyzer.

    Optional fields receive neutral defaults when the analyzer
    does not provide them.
    """

    if not isinstance(incident_data, dict):
        raise ValueError("Incident data must be a dictionary.")

    required = ("id", "timestamp", "src_ip")

    for field in required:
        if not incident_data.get(field):
            raise ValueError(f"Missing incident field: {field}")

    risk_level = (
        incident_data.get("tier")
        or incident_data.get("risk_level")
        or incident_data.get("risk")
        or "UNKNOWN"
    )

    risk_level = str(risk_level).upper()

    if risk_level == "CRITICAL":
        risk_level = "HIGH"

    if risk_level == "MODERATE":
        risk_level = "MEDIUM"

    if risk_level not in ("HIGH", "MEDIUM", "LOW", "UNKNOWN"):
        risk_level = "UNKNOWN"

    record = (
        str(incident_data["id"]),
        str(incident_data["timestamp"]),
        str(incident_data["src_ip"]),
        str(incident_data.get("dst_ip") or "Unknown"),
        int(incident_data.get("dst_port") or 0),
        str(incident_data.get("protocol") or "Unknown"),
        int(incident_data.get("packet_rate") or 0),
        str(
            incident_data.get("attack_class")
            or incident_data.get("classification")
            or "Unclassified"
        ),
        float(incident_data.get("confidence") or 0),
        float(incident_data.get("severity_weight") or 0),
        float(incident_data.get("asset_criticality") or 1),
        float(incident_data.get("risk_score") or 0),
        risk_level,
        str(incident_data.get("action") or "Recorded for review"),
        str(incident_data.get("status") or "Recorded")
    )

    with get_connection() as conn:
        conn.execute("""
            INSERT INTO incidents (
                id,
                timestamp,
                src_ip,
                dst_ip,
                dst_port,
                protocol,
                packet_rate,
                attack_class,
                confidence,
                severity_weight,
                asset_criticality,
                risk_score,
                tier,
                action,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, record)

    return {
        "success": True,
        "id": record[0]
    }


def get_incidents(limit=50, search=None, tier=None):
    """
    Retrieve incidents.

    Args:
        limit: Maximum number of records.
        search: Optional text search.
        tier: Optional HIGH, MEDIUM, LOW, or UNKNOWN filter.
    """

    try:
        limit = int(limit)
    except (TypeError, ValueError):
        limit = 50

    limit = max(1, min(limit, 500))

    query = "SELECT * FROM incidents WHERE 1=1"
    params = []

    if search:
        search_value = f"%{search}%"

        query += """
            AND (
                src_ip LIKE ?
                OR attack_class LIKE ?
                OR id LIKE ?
                OR action LIKE ?
            )
        """

        params.extend([
            search_value,
            search_value,
            search_value,
            search_value
        ])

    if tier and tier != "ALL":
        query += " AND tier = ?"
        params.append(str(tier).upper())

    query += " ORDER BY timestamp DESC LIMIT ?"
    params.append(limit)

    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()

    return [dict(row) for row in rows]


# ---------------------------------------------------------
# Firewall-rule record management
# ---------------------------------------------------------

def add_firewall_rule(ip, reason, cmd=None):
    """
    Create a firewall-rule database record.

    This function does not execute an operating-system
    firewall command.
    """

    if not isinstance(ip, str) or not ip.strip():
        raise ValueError("A valid IP address is required.")

    ip = ip.strip()

    reason = str(reason or "Manually added rule").strip()

    if not cmd:
        cmd = f"iptables -I INPUT -s {ip} -j DROP"

    # Use a unique identifier to avoid same-second collisions.
    rule_id = f"FW-{uuid.uuid4().hex[:12].upper()}"

    created_at = time.strftime("%Y-%m-%d %H:%M:%S")

    with get_connection() as conn:
        conn.execute("""
            INSERT INTO firewall_rules (
                id,
                ip,
                rule_cmd,
                reason,
                created_at,
                active
            )
            VALUES (?, ?, ?, ?, ?, 1)
        """, (
            rule_id,
            ip,
            str(cmd),
            reason,
            created_at
        ))

    return {
        "id": rule_id,
        "ip": ip,
        "rule_cmd": str(cmd),
        "reason": reason,
        "created_at": created_at,
        "active": True
    }


def get_firewall_rules():
    """Return active firewall-rule records."""

    with get_connection() as conn:
        rows = conn.execute("""
            SELECT *
            FROM firewall_rules
            WHERE active = 1
            ORDER BY created_at DESC
        """).fetchall()

    return [dict(row) for row in rows]


def remove_firewall_rule(rule_id):
    """Deactivate a firewall-rule database record."""

    with get_connection() as conn:
        cursor = conn.execute("""
            UPDATE firewall_rules
            SET active = 0
            WHERE id = ? AND active = 1
        """, (str(rule_id),))

        changed = cursor.rowcount

    return {
        "success": changed > 0,
        "removed": changed > 0,
        "id": str(rule_id)
    }


# ---------------------------------------------------------
# Whitelist management
# ---------------------------------------------------------

def whitelist_ip(ip):
    """
    Deactivate stored firewall-rule records for an IP
    and update matching incident records.

    This does not modify an operating-system firewall.
    """

    if not isinstance(ip, str) or not ip.strip():
        raise ValueError("A valid IP address is required.")

    ip = ip.strip()

    with get_connection() as conn:

        rule_result = conn.execute("""
            UPDATE firewall_rules
            SET active = 0
            WHERE ip = ? AND active = 1
        """, (ip,))

        incident_result = conn.execute("""
            UPDATE incidents
            SET
                status = 'Whitelisted',
                action = 'Manual Whitelist Override'
            WHERE src_ip = ?
        """, (ip,))

    return {
        "success": True,
        "ip": ip,
        "firewall_records_deactivated": rule_result.rowcount,
        "incidents_updated": incident_result.rowcount
    }


# ---------------------------------------------------------
# Contact management
# ---------------------------------------------------------

def save_contact(name, email, area="", message=None):
    """
    Store a contact inquiry.

    Supports both:
        save_contact(name, email, message)
        save_contact(name, email, area, message)
    """

    if message is None:
        message = area
        area = ""

    if not all(
        isinstance(value, str)
        for value in (name, email, area, message)
    ):
        raise ValueError("Contact fields must be strings.")

    name = name.strip()
    email = email.strip()
    area = area.strip()
    message = message.strip()

    if not name or not email or not message:
        raise ValueError("Name, email, and message are required.")

    created_at = time.strftime("%Y-%m-%d %H:%M:%S")

    with get_connection() as conn:
        cursor = conn.execute("""
            INSERT INTO contact_inquiries (
                name,
                email,
                area,
                message,
                created_at
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            name,
            email,
            area,
            message,
            created_at
        ))

        inquiry_id = cursor.lastrowid

    return {
        "success": True,
        "id": inquiry_id
    }
