
"""
AegisCloud AI - Traffic Analysis and Risk Assessment Engine

Implements rule-based network traffic classification and
severity-weighted risk assessment.

Important:
- This is a heuristic analysis engine, not a trained ML model.
- Confidence values are heuristic scores, not calibrated
  statistical probabilities.
- No operating-system firewall or Kubernetes commands are executed.
"""

import ipaddress
import math


# ---------------------------------------------------------
# Attack severity weights
# ---------------------------------------------------------

SEVERITY_WEIGHTS = {
    "Volumetric DDoS": 0.95,
    "SSH Brute-Force": 0.65,
    "Port Recon Scan": 0.35,
    "Web SQL Injection": 0.75,
    "Benign Flow": 0.00
}


# ---------------------------------------------------------
# Input validation
# ---------------------------------------------------------

def validate_ip(value, field_name):
    """Validate an IPv4 or IPv6 address."""

    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{field_name} is required.")

    try:
        return str(ipaddress.ip_address(value.strip()))
    except ValueError:
        raise ValueError(f"Invalid {field_name} address.")


def numeric_value(value, field_name, default, minimum, maximum):
    """Convert and validate numeric traffic parameters."""

    if value is None:
        value = default

    try:
        result = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"{field_name} must be numeric.")

    if not math.isfinite(result):
        raise ValueError(f"{field_name} must be a finite number.")

    if result < minimum or result > maximum:
        raise ValueError(
            f"{field_name} must be between {minimum} and {maximum}."
        )

    return result


def classify_traffic(
    packet_rate,
    duration,
    syn_ratio,
    dst_port
):
    """
    Classify submitted traffic using heuristic thresholds.

    Returns:
        attack_class
        heuristic_score

    These scores are not trained-model probabilities.
    """

    if packet_rate > 50000 or (
        syn_ratio > 0.85 and packet_rate > 2000
    ):
        return "Volumetric DDoS", min(
            0.988,
            0.72 + (packet_rate / 300000.0) * 0.26
        )

    elif dst_port == 22 and (
        packet_rate > 100 or duration > 30
    ):
        return "SSH Brute-Force", min(
            0.965,
            0.78 + (duration / 120.0) * 0.18
        )

    elif (
        dst_port in [80, 443, 8080]
        and syn_ratio > 0.70
        and packet_rate < 5000
    ):
        return "Port Recon Scan", min(
            0.930,
            0.74 + syn_ratio * 0.18
        )

    elif (
        dst_port in [80, 8080]
        and 150 < packet_rate <= 1000
    ):
        return "Web SQL Injection", 0.865

    else:
        return "Benign Flow", 0.972


# ---------------------------------------------------------
# Risk assessment
# ---------------------------------------------------------

def calculate_risk_score(
    attack_class,
    heuristic_score,
    asset_criticality
):
    """
    Calculate severity-weighted risk.

    R = min(1.0, asset_criticality * severity_weight
            * heuristic_score)
    """

    severity_weight = SEVERITY_WEIGHTS.get(
        attack_class,
        0.0
    )

    risk_score = min(
        1.0,
        asset_criticality
        * severity_weight
        * heuristic_score
    )

    return round(risk_score, 3), severity_weight


# ---------------------------------------------------------
# Risk-based response categorization
# ---------------------------------------------------------

def determine_risk_tier(risk_score):
    """
    Categorize risk.

    This function describes application-level handling.
    It does not enforce firewall or network controls.
    """

    if risk_score >= 0.75:
        return {
            "tier": "HIGH",
            "action": (
                "High-risk traffic identified; "
                "firewall rule record recommended"
            ),
            "status": "Flagged for review"
        }

    elif risk_score >= 0.40:
        return {
            "tier": "MEDIUM",
            "action": (
                "Medium-risk traffic identified; "
                "operator review recommended"
            ),
            "status": "Review required"
        }

    else:
        return {
            "tier": "LOW",
            "action": (
                "Traffic recorded for monitoring "
                "and further review"
            ),
            "status": "Recorded"
        }


# ---------------------------------------------------------
# Main traffic analysis function
# ---------------------------------------------------------

def analyze_traffic_flow(flow_params):
    """
    Analyze submitted network traffic information.

    Expected input example:

    {
        "src_ip": "192.0.2.10",
        "dst_ip": "192.0.2.20",
        "dst_port": 443,
        "protocol": "TCP",
        "packet_rate": 100,
        "duration": 10,
        "syn_ratio": 0.1,
        "asset_criticality": 1.0
    }

    Returns a dictionary compatible with the SQLite
    incident record structure.
    """

    if not isinstance(flow_params, dict):
        raise ValueError("Traffic parameters must be a JSON object.")

    # -----------------------------------------------------
    # Read and validate IP addresses
    # -----------------------------------------------------

    src_ip = validate_ip(
        flow_params.get("src_ip"),
        "Source IP"
    )

    dst_ip_value = flow_params.get("dst_ip")

    if dst_ip_value:
        dst_ip = validate_ip(dst_ip_value, "Destination IP")
    else:
        dst_ip = "Unknown"

    # -----------------------------------------------------
    # Validate port
    # -----------------------------------------------------

    dst_port_value = numeric_value(
        flow_params.get("dst_port"),
        "Destination port",
        443,
        1,
        65535
    )

    if not dst_port_value.is_integer():
        raise ValueError("Destination port must be an integer.")

    dst_port = int(dst_port_value)

    # -----------------------------------------------------
    # Validate protocol
    # -----------------------------------------------------

    protocol = str(
        flow_params.get("protocol", "TCP")
    ).strip().upper()

    if protocol not in {"TCP", "UDP", "ICMP", "OTHER"}:
        raise ValueError(
            "Protocol must be TCP, UDP, ICMP, or OTHER."
        )

    # -----------------------------------------------------
    # Validate traffic features
    # -----------------------------------------------------

    packet_rate = numeric_value(
        flow_params.get("packet_rate"),
        "Packet rate",
        100,
        0,
        10000000
    )

    duration = numeric_value(
        flow_params.get("duration"),
        "Duration",
        10,
        0,
        86400
    )

    syn_ratio = numeric_value(
        flow_params.get("syn_ratio"),
        "SYN ratio",
        0.1,
        0,
        1
    )

    iat_variance = numeric_value(
        flow_params.get("iat_variance"),
        "Inter-arrival-time variance",
        0.05,
        0,
        1000000000
    )

    asset_criticality = numeric_value(
        flow_params.get("asset_criticality"),
        "Asset criticality",
        1.0,
        0,
        10
    )

    # -----------------------------------------------------
    # Rule-based classification
    # -----------------------------------------------------

    attack_class, heuristic_score = classify_traffic(
        packet_rate=packet_rate,
        duration=duration,
        syn_ratio=syn_ratio,
        dst_port=dst_port
    )

    # -----------------------------------------------------
    # Calculate risk
    # -----------------------------------------------------

    risk_score, severity_weight = calculate_risk_score(
        attack_class=attack_class,
        heuristic_score=heuristic_score,
        asset_criticality=asset_criticality
    )

    # -----------------------------------------------------
    # Determine risk tier
    # -----------------------------------------------------

    response = determine_risk_tier(risk_score)

    # -----------------------------------------------------
    # Return analysis results
    # -----------------------------------------------------

    return {
        "src_ip": src_ip,
        "dst_ip": dst_ip,
        "dst_port": dst_port,
        "protocol": protocol,

        "packet_rate": int(packet_rate),
        "duration": duration,
        "syn_ratio": syn_ratio,
        "iat_variance": iat_variance,

        "attack_class": attack_class,

        # This is a heuristic score, not ML confidence.
        "confidence": round(heuristic_score, 4),

        "severity_weight": severity_weight,
        "asset_criticality": round(asset_criticality, 2),
        "risk_score": risk_score,

        "tier": response["tier"],
        "risk_level": response["tier"],

        "action": response["action"],
        "status": response["status"],

        "analysis_method": "Rule-based heuristic",

        "probabilities": {
            "heuristic_score": round(heuristic_score, 4)
        },

        "note": (
            "Results are generated using predefined heuristic "
            "thresholds. They are not predictions from a trained "
            "machine-learning model."
        )
    }
