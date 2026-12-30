
"""
AegisCloud AI - Flask Backend API

Provides:
- Application health monitoring
- Dashboard metrics
- Rule-based network traffic analysis
- Incident record management
- Firewall-rule record management
- IP whitelist management
- JSON and CSV incident export
- Contact form submissions

IMPORTANT:
This application stores firewall-rule records in SQLite.
It does not execute operating-system firewall commands,
capture live network packets, or enforce Kubernetes policies.
"""

import csv
import io
import ipaddress
import json
import logging
import os
import uuid

from datetime import datetime, timezone

from flask import Flask, jsonify, request, Response
from flask_cors import CORS

from database import (
    init_db,
    add_incident,
    get_incidents,
    add_firewall_rule,
    get_firewall_rules,
    remove_firewall_rule,
    whitelist_ip,
    save_contact,
)

from ml_engine import analyze_traffic_flow


# =========================================================
# APPLICATION CONFIGURATION
# =========================================================

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 1024 * 1024

app.config["JSON_SORT_KEYS"] = False

logging.basicConfig(level=logging.INFO)

app.logger.setLevel(logging.INFO)


# Configure allowed frontend origins.
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": allowed_origins
        }
    }
)


# Initialize SQLite database.
init_db()


# =========================================================
# HELPER FUNCTIONS
# =========================================================

def error_response(message, status_code=400):
    """Return a consistent JSON error response."""

    return jsonify({
        "success": False,
        "error": message
    }), status_code


def success_response(message, data=None, status_code=200):
    """Return a consistent JSON success response."""

    response = {
        "success": True,
        "message": message
    }

    if data is not None:
        response["data"] = data

    return jsonify(response), status_code


def get_json_payload():
    """Read and validate a JSON request object."""

    if not request.is_json:
        return None

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return None

    return data


def validate_ip(ip_value):
    """Validate IPv4 or IPv6 addresses."""

    if not isinstance(ip_value, str):
        return None

    ip_value = ip_value.strip()

    if not ip_value:
        return None

    try:
        return str(ipaddress.ip_address(ip_value))
    except ValueError:
        return None


def parse_limit(value, default=100, maximum=500):
    """Validate and constrain database record limits."""

    try:
        limit = int(value)
    except (TypeError, ValueError):
        return default

    return max(1, min(limit, maximum))


def normalise_risk_level(value):
    """Normalize risk categories."""

    if not isinstance(value, str):
        return "UNKNOWN"

    value = value.strip().upper()

    if value in ("HIGH", "CRITICAL"):
        return "HIGH"

    if value in ("MEDIUM", "MODERATE"):
        return "MEDIUM"

    if value in ("LOW", "SAFE", "BASELINE"):
        return "LOW"

    return "UNKNOWN"


# =========================================================
# HOME AND HEALTH ENDPOINTS
# =========================================================

@app.route("/", methods=["GET"])
def home():
    """Backend welcome endpoint."""

    return jsonify({
        "success": True,
        "service": "AegisCloud AI",
        "message": "Backend API is running.",
        "version": "1.0.0",
        "health_endpoint": "/api/health"
    })


@app.route("/api/health", methods=["GET"])
def health():
    """Check application health."""

    return jsonify({
        "success": True,
        "status": "healthy",
        "service": "AegisCloud AI",
        "version": "1.0.0",
        "framework": "Flask",
        "database": "SQLite",
        "traffic_analysis": "Rule-based heuristic",
        "timestamp": datetime.now(
            timezone.utc
        ).isoformat()
    })


# =========================================================
# DASHBOARD METRICS
# =========================================================

@app.route("/api/metrics", methods=["GET"])
def metrics():
    """
    Return metrics calculated from stored database records.

    These values are not live packet telemetry or measured
    machine-learning performance.
    """

    try:
        incidents = get_incidents(limit=500)

        firewall_rules = get_firewall_rules()

        high_risk = 0
        medium_risk = 0
        low_risk = 0

        for incident in incidents:

            risk = normalise_risk_level(
                incident.get("tier")
            )

            if risk == "HIGH":
                high_risk += 1

            elif risk == "MEDIUM":
                medium_risk += 1

            elif risk == "LOW":
                low_risk += 1

        result = {
            "incidents_recorded": len(incidents),
            "high_risk_incidents": high_risk,
            "medium_risk_incidents": medium_risk,
            "low_risk_incidents": low_risk,
            "firewall_rule_records": len(firewall_rules)
        }

        return jsonify({
            "success": True,
            "metrics": result,
            "note": (
                "Metrics represent stored database records. "
                "They do not represent live network telemetry "
                "or measured model performance."
            )
        })

    except Exception:
        app.logger.exception("Metrics retrieval failed.")

        return error_response(
            "Unable to retrieve dashboard metrics.",
            500
        )


# =========================================================
# TRAFFIC ANALYSIS
# =========================================================

@app.route("/api/analyze", methods=["POST"])
def analyze_traffic():
    """
    Analyze submitted traffic information.

    Processing:
    1. Validate the JSON request.
    2. Analyze traffic using ml_engine.py.
    3. Generate an incident ID.
    4. Store the incident in SQLite.
    5. Create a firewall-rule record for HIGH risk.
    """

    data = get_json_payload()

    if data is None:
        return error_response(
            "A valid JSON object is required."
        )

    try:

        # Run rule-based traffic analysis.
        result = analyze_traffic_flow(data)

        if not isinstance(result, dict):
            raise ValueError(
                "Traffic analyzer returned an invalid result."
            )

        # Generate unique incident ID.
        incident_id = (
            "INC-" + uuid.uuid4().hex[:10].upper()
        )

        timestamp = datetime.now(
            timezone.utc
        ).isoformat()

        risk_level = normalise_risk_level(
            result.get("risk_level")
            or result.get("tier")
        )

        # Build incident record.
        incident = {
            **result,
            "id": incident_id,
            "timestamp": timestamp,
            "risk_level": risk_level,
            "tier": risk_level
        }

        # Store incident.
        add_incident(incident)

        firewall_record = None

        # Create a database firewall-rule record for HIGH risk.
        if risk_level == "HIGH":

            source_ip = validate_ip(
                result.get("src_ip")
            )

            if source_ip:

                firewall_record = add_firewall_rule(
                    ip=source_ip,
                    reason=(
                        "High-risk traffic detected: "
                        + str(result.get("attack_class", "Unknown"))
                    ),
                    cmd=(
                        "DATABASE RECORD ONLY - "
                        "No operating-system firewall command executed"
                    )
                )

        return jsonify({
            "success": True,
            "message": "Traffic analysis completed.",
            "result": incident,
            "firewall_record": firewall_record,
            "analysis_method": "Rule-based heuristic"
        }), 200

    except ValueError as exc:

        return error_response(str(exc), 400)

    except Exception:

        app.logger.exception("Traffic analysis failed.")

        return error_response(
            "Traffic analysis could not be completed.",
            500
        )


# =========================================================
# INCIDENT MANAGEMENT
# =========================================================

@app.route("/api/incidents", methods=["GET"])
def incidents():
    """Retrieve stored incident records."""

    limit = parse_limit(
        request.args.get("limit", 100)
    )

    search = request.args.get("search")

    tier = request.args.get("tier")

    if tier:
        tier = normalise_risk_level(tier)

        if tier == "UNKNOWN":
            return error_response(
                "Invalid risk tier."
            )

    try:

        records = get_incidents(
            limit=limit,
            search=search,
            tier=tier
        )

        return jsonify({
            "success": True,
            "count": len(records),
            "incidents": records
        })

    except Exception:

        app.logger.exception("Incident retrieval failed.")

        return error_response(
            "Unable to retrieve incident records.",
            500
        )


# =========================================================
# INCIDENT WHITELIST
# =========================================================

@app.route(
    "/api/incidents/<incident_id>/whitelist",
    methods=["POST"]
)
def whitelist_incident_ip(incident_id):
    """
    Deactivate matching stored firewall-rule records
    and update matching incident statuses.
    """

    data = get_json_payload()

    if data is None:
        return error_response(
            "A valid JSON object is required."
        )

    source_ip = validate_ip(data.get("ip"))

    if not source_ip:
        return error_response(
            "A valid IPv4 or IPv6 address is required."
        )

    try:

        result = whitelist_ip(source_ip)

        return jsonify({
            "success": True,
            "message": "Whitelist request processed.",
            "incident_id": incident_id,
            "ip": source_ip,
            "result": result
        })

    except Exception:

        app.logger.exception("Whitelist operation failed.")

        return error_response(
            "Unable to process whitelist request.",
            500
        )


# =========================================================
# FIREWALL RULE RECORDS
# =========================================================

@app.route("/api/firewall", methods=["GET"])
def firewall_rules():
    """Retrieve active firewall-rule database records."""

    try:

        rules = get_firewall_rules()

        return jsonify({
            "success": True,
            "count": len(rules),
            "rules": rules
        })

    except Exception:

        app.logger.exception(
            "Firewall-rule retrieval failed."
        )

        return error_response(
            "Unable to retrieve firewall records.",
            500
        )


@app.route("/api/firewall/ban", methods=["POST"])
def ban_ip():
    """
    Create a firewall-rule database record.

    This endpoint does not execute iptables or other
    operating-system firewall commands.
    """

    data = get_json_payload()

    if data is None:
        return error_response(
            "A valid JSON object is required."
        )

    source_ip = validate_ip(data.get("ip"))

    if not source_ip:
        return error_response(
            "A valid IPv4 or IPv6 address is required."
        )

    reason = data.get(
        "reason",
        "Manual operator request"
    )

    if not isinstance(reason, str):
        return error_response(
            "Reason must be a string."
        )

    reason = reason.strip()[:500]

    try:

        record = add_firewall_rule(
            ip=source_ip,
            reason=reason,
            cmd=(
                "DATABASE RECORD ONLY - "
                "No operating-system firewall command executed"
            )
        )

        return jsonify({
            "success": True,
            "message": "Firewall-rule record created.",
            "rule": record
        }), 201

    except Exception:

        app.logger.exception(
            "Firewall-rule creation failed."
        )

        return error_response(
            "Unable to create firewall-rule record.",
            500
        )


@app.route(
    "/api/firewall/<rule_id>",
    methods=["DELETE"]
)
def delete_firewall_rule(rule_id):
    """
    Deactivate a stored firewall-rule record.

    Rule IDs are strings, for example FW-ABC123.
    """

    if not rule_id.strip():
        return error_response(
            "A valid firewall rule ID is required."
        )

    try:

        result = remove_firewall_rule(rule_id)

        if not result.get("removed"):
            return error_response(
                "Firewall rule record not found or already inactive.",
                404
            )

        return jsonify({
            "success": True,
            "message": "Firewall-rule record removed.",
            "rule_id": rule_id
        })

    except Exception:

        app.logger.exception(
            "Firewall-rule removal failed."
        )

        return error_response(
            "Unable to remove firewall-rule record.",
            500
        )


# =========================================================
# INCIDENT EXPORT
# =========================================================

@app.route(
    "/api/export/<file_format>",
    methods=["GET"]
)
def export_incidents(file_format):
    """Export incident records as JSON or CSV."""

    file_format = file_format.lower()

    if file_format not in ("json", "csv"):
        return error_response(
            "Unsupported export format. Use json or csv."
        )

    try:

        records = get_incidents(limit=500)

        if file_format == "json":

            output = json.dumps(
                records,
                indent=2,
                default=str
            )

            return Response(
                output,
                mimetype="application/json",
                headers={
                    "Content-Disposition":
                    "attachment; filename=incidents.json"
                }
            )

        # CSV export.
        output = io.StringIO()

        fieldnames = [
            "id",
            "timestamp",
            "src_ip",
            "dst_ip",
            "dst_port",
            "protocol",
            "packet_rate",
            "attack_class",
            "confidence",
            "severity_weight",
            "asset_criticality",
            "risk_score",
            "tier",
            "action",
            "status"
        ]

        writer = csv.DictWriter(
            output,
            fieldnames=fieldnames,
            extrasaction="ignore"
        )

        writer.writeheader()

        for record in records:
            writer.writerow(record)

        return Response(
            output.getvalue(),
            mimetype="text/csv",
            headers={
                "Content-Disposition":
                "attachment; filename=incidents.csv"
            }
        )

    except Exception:

        app.logger.exception("Incident export failed.")

        return error_response(
            "Unable to export incident records.",
            500
        )


# =========================================================
# CONTACT FORM
# =========================================================

@app.route("/api/contact", methods=["POST"])
def contact():
    """Receive and store contact inquiries."""

    data = get_json_payload()

    if data is None:
        return error_response(
            "A valid JSON object is required."
        )

    name = data.get("name")
    email = data.get("email")
    area = data.get("area", "")
    message = data.get("message")

    if not all(
        isinstance(value, str)
        for value in (name, email, area, message)
    ):
        return error_response(
            "Contact fields must contain valid text."
        )

    name = name.strip()
    email = email.strip()
    area = area.strip()
    message = message.strip()

    if not name or not email or not message:
        return error_response(
            "Name, email, and message are required."
        )

    if len(name) > 100:
        return error_response(
            "Name must not exceed 100 characters."
        )

    if len(email) > 254 or "@" not in email:
        return error_response(
            "Enter a valid email address."
        )

    if len(area) > 150:
        return error_response(
            "Area must not exceed 150 characters."
        )

    if len(message) > 5000:
        return error_response(
            "Message must not exceed 5000 characters."
        )

    try:

        result = save_contact(
            name,
            email,
            area,
            message
        )

        return jsonify({
            "success": True,
            "message": "Contact inquiry submitted.",
            "result": result
        }), 201

    except Exception:

        app.logger.exception(
            "Contact form submission failed."
        )

        return error_response(
            "Unable to save contact inquiry.",
            500
        )


# =========================================================
# ERROR HANDLERS
# =========================================================

@app.errorhandler(404)
def not_found(error):

    return error_response(
        "Requested endpoint was not found.",
        404
    )


@app.errorhandler(405)
def method_not_allowed(error):

    return error_response(
        "HTTP method is not allowed for this endpoint.",
        405
    )


@app.errorhandler(413)
def request_too_large(error):

    return error_response(
        "Request body exceeds the permitted size.",
        413
    )


@app.errorhandler(500)
def internal_server_error(error):

    return error_response(
        "An internal server error occurred.",
        500
    )


# =========================================================
# APPLICATION ENTRY POINT
# =========================================================

if __name__ == "__main__":

    host = os.getenv(
        "HOST",
        "127.0.0.1"
    )

    port = int(
        os.getenv("PORT", "5000")
    )

    app.logger.info("Starting AegisCloud AI backend...")
    app.logger.info("Host: %s", host)
    app.logger.info("Port: %s", port)

    app.run(
        host=host,
        port=port,
        debug=False
    )
