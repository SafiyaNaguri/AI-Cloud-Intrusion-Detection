
import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Activity,
  Download,
  Search,
  Ban,
  Unlock,
  RefreshCw,
  Trash2
} from 'lucide-react';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

import './Dashboard.css';

const API_BASE = 'https://ai-cloud-intrusion-detection-ygkh.vercel.app';

const PIE_COLORS = ['#ef4444', '#f59e0b', '#00f2fe', '#8b5cf6'];

const getRisk = (incident) => {
  const value = String(
    incident.risk_level ||
    incident.tier ||
    incident.risk ||
    incident.severity ||
    'UNKNOWN'
  ).toUpperCase();

  if (['HIGH', 'CRITICAL'].includes(value)) return 'HIGH';
  if (['MEDIUM', 'MODERATE'].includes(value)) return 'MEDIUM';
  if (['LOW', 'SAFE'].includes(value)) return 'LOW';

  return 'UNKNOWN';
};

const getIncidentId = (incident) =>
  incident.id ?? incident.incident_id ?? 'N/A';

const getSourceIP = (incident) =>
  incident.src_ip || incident.source_ip || incident.ip || 'N/A';

const getAttackName = (incident) =>
  incident.attack_class ||
  incident.attack_type ||
  incident.classification ||
  incident.reason ||
  'Traffic event';

const getTimestamp = (incident) =>
  incident.timestamp || incident.created_at || 'N/A';

const getRuleId = (rule) => rule.id ?? rule.rule_id;

const getRuleCommand = (rule) =>
  rule.rule_cmd ||
  rule.kernel_command ||
  rule.command ||
  'Rule record';

const getRiskScore = (incident) => {
  const score = Number(
    incident.risk_score ?? incident.risk ?? NaN
  );

  return Number.isFinite(score) ? score : null;
};

const Dashboard = () => {
  const [incidents, setIncidents] = useState([]);
  const [firewallRules, setFirewallRules] = useState([]);
  const [metrics, setMetrics] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [manualIp, setManualIp] = useState('');

  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // -------------------------------------------------------
  // Notifications
  // -------------------------------------------------------

  const showToast = (message) => {
    setMsg(message);
    window.setTimeout(() => setMsg(''), 4000);
  };

  // -------------------------------------------------------
  // Fetch dashboard information
  // -------------------------------------------------------

  const fetchIncidents = async () => {
    const response = await fetch(`${API_BASE}/api/incidents?limit=500`);

    if (!response.ok) {
      throw new Error('Could not retrieve incident records.');
    }

    const data = await response.json();

    if (!data.success || !Array.isArray(data.incidents)) {
      throw new Error('Unexpected incident API response.');
    }

    setIncidents(data.incidents);
  };

  const fetchFirewall = async () => {
    const response = await fetch(`${API_BASE}/api/firewall`);

    if (!response.ok) {
      throw new Error('Could not retrieve firewall records.');
    }

    const data = await response.json();

    if (!data.success || !Array.isArray(data.rules)) {
      throw new Error('Unexpected firewall API response.');
    }

    setFirewallRules(data.rules);
  };

  const fetchMetrics = async () => {
    const response = await fetch(`${API_BASE}/api/metrics`);

    if (!response.ok) {
      throw new Error('Could not retrieve dashboard metrics.');
    }

    const data = await response.json();

    if (!data.success || !data.metrics) {
      throw new Error('Unexpected metrics API response.');
    }

    setMetrics(data.metrics);
  };

  const refreshDashboard = async () => {
    setLoading(true);
    setApiError('');

    try {
      await Promise.all([
        fetchIncidents(),
        fetchFirewall(),
        fetchMetrics()
      ]);
    } catch (error) {
      console.error('Dashboard loading error:', error);
      setApiError(error.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshDashboard();

    const interval = window.setInterval(() => {
      refreshDashboard();
    }, 15000);

    return () => window.clearInterval(interval);
  }, []);

  // -------------------------------------------------------
  // Filter incident records
  // -------------------------------------------------------

  const filtered = useMemo(() => {
    const search = searchTerm.toLowerCase();

    return incidents.filter((incident) => {
      const matchesSearch = [
        getSourceIP(incident),
        getAttackName(incident),
        getIncidentId(incident),
        incident.action || '',
        incident.status || ''
      ].some(value =>
        String(value).toLowerCase().includes(search)
      );

      const matchesTier =
        tierFilter === 'ALL' ||
        getRisk(incident) === tierFilter;

      return matchesSearch && matchesTier;
    });
  }, [incidents, searchTerm, tierFilter]);

  // -------------------------------------------------------
  // Risk distribution from actual incident records
  // -------------------------------------------------------

  const riskDistribution = useMemo(() => {
    const counts = {
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
      UNKNOWN: 0
    };

    incidents.forEach((incident) => {
      counts[getRisk(incident)] += 1;
    });

    return [
      { name: 'High Risk', value: counts.HIGH },
      { name: 'Medium Risk', value: counts.MEDIUM },
      { name: 'Low Risk', value: counts.LOW },
      { name: 'Unclassified', value: counts.UNKNOWN }
    ].filter(item => item.value > 0);
  }, [incidents]);

  // -------------------------------------------------------
  // Incident timeline from stored timestamps
  // -------------------------------------------------------

  const incidentTimeline = useMemo(() => {
    const grouped = {};

    incidents.forEach((incident) => {
      const timestamp = getTimestamp(incident);

      if (timestamp === 'N/A') return;

      const parsed = new Date(timestamp);

      if (Number.isNaN(parsed.getTime())) return;

      const day = parsed.toLocaleDateString();

      grouped[day] = (grouped[day] || 0) + 1;
    });

    return Object.entries(grouped)
      .sort((a, b) => new Date(a[0]) - new Date(b[0]))
      .slice(-10)
      .map(([date, count]) => ({
        date,
        incidents: count
      }));
  }, [incidents]);

  // -------------------------------------------------------
  // Whitelist IP
  // -------------------------------------------------------

  const handleWhitelist = async (ip, id) => {
    if (!ip || ip === 'N/A') {
      showToast('No valid source IP is available for this incident.');
      return;
    }

    setActionLoading(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/incidents/${encodeURIComponent(id)}/whitelist`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ ip })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Whitelist request failed.');
      }

      showToast(`Whitelist request processed for ${ip}.`);

      await refreshDashboard();

    } catch (error) {
      console.error('Whitelist error:', error);
      showToast(error.message || 'Unable to whitelist IP.');
    } finally {
      setActionLoading(false);
    }
  };

  // -------------------------------------------------------
  // Add firewall rule record
  // -------------------------------------------------------

  const handleManualBan = async (event) => {
    event.preventDefault();

    const ip = manualIp.trim();

    if (!ip) return;

    setActionLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/firewall/ban`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ip,
          reason: 'Manual operator request'
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to create firewall record.');
      }

      setManualIp('');

      showToast(`Firewall rule record created for ${ip}.`);

      await refreshDashboard();

    } catch (error) {
      console.error('Firewall record error:', error);
      showToast(error.message || 'Unable to create firewall record.');
    } finally {
      setActionLoading(false);
    }
  };

  // -------------------------------------------------------
  // Delete firewall rule record
  // -------------------------------------------------------

  const handleFlushRule = async (ruleId) => {
    if (!Number.isInteger(Number(ruleId))) {
      showToast('This rule has no valid numeric database ID.');
      return;
    }

    setActionLoading(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/firewall/${Number(ruleId)}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to remove firewall record.');
      }

      showToast(`Firewall record ${ruleId} removal processed.`);

      await refreshDashboard();

    } catch (error) {
      console.error('Firewall removal error:', error);
      showToast(error.message || 'Unable to remove firewall record.');
    } finally {
      setActionLoading(false);
    }
  };

  // -------------------------------------------------------
  // Export incident records
  // -------------------------------------------------------

  const exportFile = (format) => {
    window.open(
      `${API_BASE}/api/export/${format}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  // -------------------------------------------------------
  // Render
  // -------------------------------------------------------

  return (
    <div className="dashboard-page page-container">

      <div className="container">

        {/* Header */}
        <div className="section-header">

          <span className="section-tag">
            <BarChart3 size={14} />
            Security Monitoring Dashboard
          </span>

          <h1 className="section-title">
            Security Operations Dashboard
          </h1>

          <p className="section-subtitle">
            Review stored traffic analysis results, risk
            classifications, incident records, and firewall-rule
            records through the application backend.
          </p>

        </div>

        {msg && (
          <div className="dashboard-toast glass-card">
            {msg}
          </div>
        )}

        {apiError && (
          <div className="dashboard-toast glass-card">
            Backend error: {apiError}
          </div>
        )}

        {/* Summary Cards */}
        <div className="dash-metrics-grid">

          <div className="dash-metric-card glass-card">
            <span className="d-label">
              Recorded Incidents
            </span>

            <span className="d-num font-mono text-cyan">
              {metrics?.incidents_recorded ?? incidents.length}
            </span>

            <span className="d-footer text-cyan">
              Stored database records
            </span>
          </div>

          <div className="dash-metric-card glass-card">
            <span className="d-label">
              High-Risk Incidents
            </span>

            <span className="d-num font-mono text-rose">
              {metrics?.high_risk_incidents ?? 0}
            </span>

            <span className="d-footer text-rose">
              Recorded high-risk events
            </span>
          </div>

          <div className="dash-metric-card glass-card">
            <span className="d-label">
              Medium-Risk Incidents
            </span>

            <span className="d-num font-mono text-amber">
              {metrics?.medium_risk_incidents ?? 0}
            </span>

            <span className="d-footer text-amber">
              Recorded medium-risk events
            </span>
          </div>

          <div className="dash-metric-card glass-card">
            <span className="d-label">
              Firewall Rule Records
            </span>

            <span className="d-num font-mono text-rose">
              {metrics?.firewall_rule_records ?? firewallRules.length}
            </span>

            <span className="d-footer text-cyan">
              Stored rule records
            </span>
          </div>

        </div>

        {/* Charts */}
        <div className="charts-grid mt-xl">

          {/* Incident Timeline */}
          <div className="chart-box glass-card">

            <div className="chart-header">
              <h3>Recorded Incident Timeline</h3>

              <span className="badge badge-cyan font-mono">
                DATABASE
              </span>
            </div>

            <div className="chart-canvas-wrap">

              {incidentTimeline.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={incidentTimeline}>

                    <defs>
                      <linearGradient
                        id="incidentGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#00f2fe"
                          stopOpacity={0.6}
                        />

                        <stop
                          offset="95%"
                          stopColor="#00f2fe"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <XAxis
                      dataKey="date"
                      stroke="#64748b"
                    />

                    <YAxis
                      allowDecimals={false}
                      stroke="#64748b"
                    />

                    <Tooltip
                      contentStyle={{
                        background: '#0d121f',
                        border: '1px solid rgba(0,242,254,0.3)',
                        borderRadius: '6px'
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="incidents"
                      name="Incidents"
                      stroke="#00f2fe"
                      fill="url(#incidentGradient)"
                      strokeWidth={2}
                    />

                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted">
                  No timestamped incident records available.
                </p>
              )}

            </div>
          </div>

          {/* Risk Distribution */}
          <div className="chart-box glass-card">

            <div className="chart-header">
              <h3>Incident Risk Distribution</h3>

              <span className="badge badge-cyan font-mono">
                {incidents.length} RECORDS
              </span>
            </div>

            <div className="chart-pie-wrap">

              {riskDistribution.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={240}>

                    <PieChart>

                      <Pie
                        data={riskDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={4}
                        dataKey="value"
                        nameKey="name"
                      >
                        {riskDistribution.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={PIE_COLORS[index % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          background: '#0d121f',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '6px'
                        }}
                      />

                    </PieChart>

                  </ResponsiveContainer>

                  <div className="pie-legend">

                    {riskDistribution.map((item, index) => (
                      <div key={item.name} className="legend-entry">

                        <span
                          className="legend-box"
                          style={{
                            background: PIE_COLORS[index % PIE_COLORS.length]
                          }}
                        ></span>

                        <span>
                          {item.name}: <strong>{item.value}</strong>
                        </span>

                      </div>
                    ))}

                  </div>
                </>
              ) : (
                <p className="text-muted">
                  No incident data available for risk distribution.
                </p>
              )}

            </div>
          </div>

        </div>

        {/* Incident Ledger */}
        <div className="ledger-card glass-card mt-xl">

          <div className="ledger-top-bar">

            <div>
              <h3>Incident Records</h3>

              <p className="text-muted text-xs">
                Stored incident information retrieved from the backend.
              </p>
            </div>

            <div className="ledger-ctrls">

              <div className="search-wrap">

                <Search size={15} className="text-muted" />

                <input
                  type="text"
                  placeholder="Filter by IP, attack, action..."
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  className="search-input"
                />

              </div>

              <select
                value={tierFilter}
                onChange={event => setTierFilter(event.target.value)}
                className="tier-select"
              >
                <option value="ALL">All Risk Levels</option>
                <option value="HIGH">High Risk</option>
                <option value="MEDIUM">Medium Risk</option>
                <option value="LOW">Low Risk</option>
                <option value="UNKNOWN">Unclassified</option>
              </select>

              <button
                className="btn btn-outline btn-sm"
                onClick={() => exportFile('csv')}
              >
                <Download size={14} />
                Export CSV
              </button>

              <button
                className="btn btn-outline btn-sm"
                onClick={() => exportFile('json')}
              >
                <Download size={14} />
                Export JSON
              </button>

              <button
                className="btn btn-outline btn-sm"
                onClick={refreshDashboard}
                disabled={loading || actionLoading}
              >
                <RefreshCw size={14} />
                Refresh
              </button>

            </div>

          </div>

          <div className="table-responsive">

            <table className="ledger-tbl">

              <thead>
                <tr>
                  <th>Incident ID</th>
                  <th>Timestamp</th>
                  <th>Source IP</th>
                  <th>Port</th>
                  <th>Classification</th>
                  <th>Confidence</th>
                  <th>Risk</th>
                  <th>Recorded Action</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {loading && incidents.length === 0 ? (
                  <tr>
                    <td colSpan="10">
                      Loading incident records...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan="10">
                      No matching incident records found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((incident, index) => {
                    const risk = getRisk(incident);
                    const score = getRiskScore(incident);

                    const confidence = Number(incident.confidence);

                    const confidenceText =
                      Number.isFinite(confidence)
                        ? `${(confidence * 100).toFixed(1)}%`
                        : 'N/A';

                    const id = getIncidentId(incident);
                    const ip = getSourceIP(incident);

                    return (
                      <tr key={`${id}-${index}`}>

                        <td>
                          <strong className="font-mono text-cyan">
                            {id}
                          </strong>
                        </td>

                        <td className="font-mono text-muted text-xs">
                          {getTimestamp(incident)}
                        </td>

                        <td className="font-mono">
                          {ip}
                        </td>

                        <td className="font-mono">
                          {incident.dst_port ?? 'N/A'}
                        </td>

                        <td>
                          <strong>
                            {getAttackName(incident)}
                          </strong>
                        </td>

                        <td className="font-mono">
                          {confidenceText}
                        </td>

                        <td>
                          <span
                            className={`badge ${
                              risk === 'HIGH'
                                ? 'badge-danger'
                                : risk === 'MEDIUM'
                                  ? 'badge-warning'
                                  : 'badge-success'
                            } font-mono`}
                          >
                            {score !== null ? score : risk}
                          </span>
                        </td>

                        <td className="text-xs">
                          {incident.action || 'N/A'}
                        </td>

                        <td>
                          <span className="badge badge-cyan">
                            {incident.status || 'Recorded'}
                          </span>
                        </td>

                        <td>
                          <button
                            className="btn-icon-sm"
                            disabled={actionLoading || ip === 'N/A'}
                            onClick={() => handleWhitelist(ip, id)}
                            title="Submit whitelist request"
                          >
                            <Unlock
                              size={14}
                              className="text-emerald"
                            />
                          </button>
                        </td>

                      </tr>
                    );
                  })
                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* Firewall Rule Records */}
        <div className="firewall-grid mt-xl">

          <div className="firewall-card glass-card">

            <div className="fw-header">

              <h3>Firewall Rule Records</h3>

              <button
                className="btn btn-outline btn-xs"
                onClick={refreshDashboard}
                disabled={loading || actionLoading}
              >
                <RefreshCw size={12} />
                Refresh
              </button>

            </div>

            <p className="text-muted text-xs">
              Database records only. These entries do not confirm
              operating-system firewall enforcement.
            </p>

            <div className="fw-list">

              {firewallRules.length === 0 ? (
                <p className="text-muted">
                  No firewall rule records found.
                </p>
              ) : (
                firewallRules.map((rule, index) => (
                  <div
                    key={getRuleId(rule) ?? index}
                    className="fw-item"
                  >

                    <div className="fw-meta">

                      <span className="font-mono text-rose text-xs">
                        {getRuleCommand(rule)}
                      </span>

                      <span className="text-muted text-xs">
                        IP: {rule.ip || rule.src_ip || 'N/A'}
                        {' | '}
                        Reason: {rule.reason || 'N/A'}
                        {' | '}
                        Time: {rule.created_at || 'N/A'}
                      </span>

                    </div>

                    <button
                      className="btn-icon-sm text-rose"
                      onClick={() => handleFlushRule(getRuleId(rule))}
                      disabled={actionLoading}
                      title="Remove stored firewall rule record"
                    >
                      <Trash2 size={14} />
                    </button>

                  </div>
                ))
              )}

            </div>

          </div>

          {/* Manual Firewall Record Form */}
          <div className="manual-ban-card glass-card">

            <h3>Create Firewall Rule Record</h3>

            <p className="text-muted text-xs">
              Submit an IP address to create a firewall-rule
              record in the backend database. This does not
              execute an operating-system firewall command.
            </p>

            <form
              onSubmit={handleManualBan}
              className="mt-md"
            >

              <div className="ban-input-group">

                <input
                  type="text"
                  placeholder="Enter IP (e.g. 192.0.2.10)"
                  value={manualIp}
                  onChange={event => setManualIp(event.target.value)}
                  className="input-control font-mono"
                  required
                />

                <button
                  type="submit"
                  className="btn btn-danger btn-sm"
                  disabled={actionLoading}
                >
                  <Ban size={14} />
                  Add Record
                </button>

              </div>

            </form>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;

