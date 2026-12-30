# AegisCloud AI — Cloud Intrusion Detection & Security Monitoring

An application-level cloud security prototype for network traffic analysis, threat classification, risk assessment, and security incident management.

## Overview

**AegisCloud AI** is a cybersecurity monitoring prototype that demonstrates how traffic analysis, threat assessment, incident logging, and response workflow management can be integrated into a single web application.

The application consists of:

- A **Flask backend** that exposes REST API endpoints and processes submitted traffic information.
- A **React frontend** that provides traffic inspection, incident monitoring, and dashboard interfaces.
- A **SQLite database** that stores incident information and application-level firewall-rule records.

Traffic is evaluated using rule-based heuristics. The analysis engine assigns a classification, calculates a risk score, and determines a severity tier based on the submitted traffic attributes.

## Key Features

- **Traffic Analysis:** Evaluate network-flow information submitted through the API.
- **Threat Classification:** Identify suspicious traffic patterns using rule-based heuristics.
- **Risk Assessment:** Calculate risk scores and assign severity levels.
- **Incident Management:** Store, retrieve, and manage security incident records.
- **Whitelist Management:** Mark matching incident and firewall records as whitelisted.
- **Firewall Rule Records:** Create, view, and delete application-level firewall records.
- **Security Dashboard:** Visualize incident statistics, risk levels, and recorded security events.
- **Data Export:** Export incident information in CSV and JSON formats.
- **Backend Health Monitoring:** Check the availability of the backend API.

## Technology Stack

| Component | Technologies |
|---|---|
| Backend | Python, Flask, Flask-CORS |
| Frontend | React, JavaScript, Vite |
| Database | SQLite |
| Data Visualization | Recharts |
| Icons | Lucide React |
| API | REST |

## Architecture

```text
                 AegisCloud AI
                       |
          +------------+------------+
          |                         |
     React Frontend            Flask Backend
          |                         |
     +----+------+           +------+-------+
     |           |           |              |
  Dashboard   Inspector   Analysis Engine  REST API
     |           |           |              |
     +-----------+-----------+--------------+
                       |
                  SQLite Database
                       |
             +---------+---------+
             |                   |
        Incident Records   Firewall Records
```

## Project Structure

```text
AI_Cloud_IDS/
|
|-- backend/
|   |-- app.py
|   |-- database.py
|   |-- ml_engine.py
|   |-- requirements.txt
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |-- pages/
|   |   |-- App.jsx
|   |   |-- App.css
|   |   |-- index.css
|   |   |-- main.jsx
|   |-- index.html
|   |-- package.json
|   |-- package-lock.json
|   |-- vite.config.js
|
|-- .gitignore
|-- README.md
|-- run_backend.bat
|-- run_frontend.bat
```

## Installation and Setup

### Prerequisites

- Python 3.10 or later
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd AI_Cloud_IDS
```

Replace `YOUR_REPOSITORY_URL` with the URL of your GitHub repository.

### 2. Set up the backend

From the project root:

```powershell
python -m venv .venv
```

Activate the virtual environment:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the Python dependencies:

```powershell
pip install -r backend/requirements.txt
```

Start the Flask backend:

```powershell
python backend/app.py
```

Backend address:

`http://127.0.0.1:5000`

### 3. Set up the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the development URL displayed by Vite. The default is:

`http://localhost:5173`

### 4. Open the application

With both services running, access the frontend in your browser:

`http://localhost:5173`

The frontend communicates with the local Flask backend for traffic analysis and dashboard data.

## Application Pages

| Page | Description |
|---|---|
| Home | Project introduction and monitoring overview |
| Features | Detection capabilities and implementation details |
| Threat Inspector | Submit traffic attributes for analysis |
| Dashboard | View incidents, metrics, and firewall records |
| Contact | Application contact form |

## API Reference

The Flask backend exposes the following endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend root response |
| GET | `/api/health` | Check backend health |
| GET | `/api/metrics` | Retrieve monitoring statistics |
| POST | `/api/analyze` | Analyze submitted traffic information |
| GET | `/api/incidents` | Retrieve incident records |
| POST | `/api/incidents/<incident_id>/whitelist` | Whitelist an incident's IP address |
| GET | `/api/firewall` | Retrieve firewall-rule records |
| POST | `/api/firewall/ban` | Create a firewall-rule record |
| DELETE | `/api/firewall/<rule_id>` | Delete a firewall-rule record |
| GET | `/api/export/json` | Export incident records as JSON |
| GET | `/api/export/csv` | Export incident records as CSV |
| POST | `/api/contact` | Submit contact information |

**Note:** Firewall endpoints manage application-level database records. They do not configure or enforce operating-system firewall rules.

## Traffic Analysis Workflow

1. A user submits network-flow attributes through the Traffic Inspector.
2. The frontend sends the information to the Flask API.
3. The analysis engine evaluates the submitted attributes using predefined heuristic rules.
4. The engine assigns a threat classification and calculates a risk score.
5. The backend stores the resulting incident information in SQLite.
6. The dashboard retrieves and displays the available incident and monitoring data.
7. Users can manage whitelist entries and application-level firewall records.

## Detection Categories

The current heuristic engine supports these classification categories:

- Volumetric DDoS
- SSH Brute-Force
- Port Recon Scan
- Web SQL Injection
- Benign Flow

These classifications are based on submitted traffic attributes and predefined detection rules. They should not be interpreted as results from a trained machine-learning model or deep packet inspection.

## Security Considerations and Limitations

AegisCloud AI is an experimental application-level security prototype. It is not a production-ready intrusion prevention system.

- **Rule-based detection:** The current analysis engine uses predefined heuristics rather than a verified trained ST-GNN or other deep-learning model.
- **API-based analysis:** Traffic information is submitted to the backend API. The application does not implement live packet capture or an eBPF monitoring agent.
- **Application-level response records:** Firewall entries are stored in SQLite and do not establish actual operating-system or cloud firewall enforcement.
- **Risk scores:** Calculated scores are heuristic assessment values, not calibrated probabilities of an attack.
- **Deployment security:** Authentication, authorization, rate limiting, and production-grade security controls are not implemented.
- **Production readiness:** The application has not been established as a production cloud security or automated infrastructure mitigation solution.

Do not expose this prototype directly to the public internet or rely on it to protect production infrastructure.

## Future Development

Potential areas for further development include:

- Integration with authorized live network telemetry.
- Evaluation of trained machine-learning intrusion detection models.
- Detection benchmarking using documented datasets.
- Integration with cloud-native monitoring services.
- Secure, auditable response integrations.
- Authentication and role-based access control.
- Rate limiting and improved API security.
- Production database and deployment support.

## Project Status

**AegisCloud AI** is an evolving application-level cybersecurity prototype focused on traffic classification, risk assessment, incident monitoring, and security workflow visualization.

---

**AegisCloud AI**
*Cloud Security | Intrusion Detection | Threat Analysis | Incident Management*