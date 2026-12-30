
import React, { useState } from 'react';
import { Cpu, Play, Sliders, ShieldAlert, CheckCircle, AlertOctagon } from 'lucide-react';
import './MainFunction.css';

const API_URL = 'https://ai-cloud-intrusion-detection-ygkh.vercel.app/api/analyze';

const PRESETS = {
  ddos: {
    src_ip: '192.0.2.50',
    dst_ip: '192.0.2.20',
    dst_port: 443,
    protocol: 'TCP',
    packet_rate: 100000,
    duration: 10,
    syn_ratio: 0.95,
    iat_variance: 0.05,
    asset_criticality: 1.0
  },
  bruteforce: {
    src_ip: '203.0.113.89',
    dst_ip: '192.0.2.20',
    dst_port: 22,
    protocol: 'TCP',
    packet_rate: 450,
    duration: 54,
    syn_ratio: 0.35,
    iat_variance: 0.25,
    asset_criticality: 1.15
  },
  scan: {
    src_ip: '192.0.2.14',
    dst_ip: '192.0.2.20',
    dst_port: 80,
    protocol: 'TCP',
    packet_rate: 1200,
    duration: 12,
    syn_ratio: 0.88,
    iat_variance: 0.04,
    asset_criticality: 1.0
  },
  web: {
    src_ip: '198.51.100.112',
    dst_ip: '192.0.2.20',
    dst_port: 8080,
    protocol: 'TCP',
    packet_rate: 180,
    duration: 6.5,
    syn_ratio: 0.12,
    iat_variance: 0.18,
    asset_criticality: 1.1
  },
  benign: {
    src_ip: '192.0.2.10',
    dst_ip: '192.0.2.20',
    dst_port: 443,
    protocol: 'TCP',
    packet_rate: 100,
    duration: 10,
    syn_ratio: 0.1,
    iat_variance: 0.05,
    asset_criticality: 1.0
  }
};

const MainFunction = () => {
  const [formData, setFormData] = useState(PRESETS.benign);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const [terminalLog, setTerminalLog] = useState([
    `[${new Date().toLocaleTimeString()}] AegisCloud traffic inspector initialized.`,
    `[${new Date().toLocaleTimeString()}] Waiting for traffic analysis request.`,
    `[${new Date().toLocaleTimeString()}] Analysis engine: Rule-based heuristic.`
  ]);

  const addLog = (messages) => {
    const time = new Date().toLocaleTimeString();

    setTerminalLog(previous => [
      ...previous,
      ...messages.map(message => `[${time}] ${message}`)
    ].slice(-12));
  };

  const loadPreset = (key) => {
    setFormData({ ...PRESETS[key] });
    setError('');
    setResult(null);

    addLog([
      `Loaded synthetic ${key} traffic scenario.`,
      'Submit the scenario to run backend analysis.'
    ]);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    const numericFields = [
      'dst_port',
      'packet_rate',
      'duration',
      'syn_ratio',
      'iat_variance',
      'asset_criticality'
    ];

    setFormData(previous => ({
      ...previous,
      [name]: numericFields.includes(name)
        ? Number(value)
        : value
    }));
  };

  const runInspection = async (event) => {
    if (event) event.preventDefault();

    setLoading(true);
    setError('');
    setResult(null);

    addLog([
      `Submitting traffic analysis for ${formData.src_ip}.`,
      'Sending request to Flask analysis API.'
    ]);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || `Analysis request failed (${response.status}).`
        );
      }

      // Flask returns the analysis inside data.result.
      const analysis = data.result;

      if (!analysis || typeof analysis !== 'object') {
        throw new Error('The backend returned an invalid analysis result.');
      }

      setResult(analysis);

      addLog([
        `Classification: ${analysis.attack_class}.`,
        `Heuristic score: ${(analysis.confidence * 100).toFixed(2)}%.`,
        `Risk score: ${analysis.risk_score} (${analysis.tier}).`,
        `Status: ${analysis.status}.`,
        data.firewall_record
          ? `Firewall database record created: ${data.firewall_record.id}.`
          : 'No firewall database record was created.'
      ]);

    } catch (err) {
      setError(err.message || 'Unable to complete traffic analysis.');

      addLog([
        `ERROR: ${err.message || 'Traffic analysis failed.'}`,
        'No simulated fallback result was generated.'
      ]);

    } finally {
      setLoading(false);
    }
  };

  const riskScore = result?.risk_score ?? 0;
  const needleAngle = -90 + (riskScore * 180);

  const tierClass = result?.tier === 'HIGH'
    ? 'badge-danger'
    : result?.tier === 'MEDIUM'
      ? 'badge-warning'
      : 'badge-success';

  return (
    <div className="inspector-page page-container">
      <div className="container">

        {/* Header */}
        <div className="section-header">
          <span className="section-tag section-tag-action">
            <Cpu size={14} /> Main Project Function
          </span>

          <h1 className="section-title">
            Traffic Threat Inspector & Risk Analyzer
          </h1>

          <p className="section-subtitle">
            Submit real or synthetic network-flow parameters to the
            backend rule-based analysis engine. Review traffic
            classifications, heuristic scores and severity-weighted
            risk assessments.
          </p>
        </div>

        {/* Preset Scenarios */}
        <div className="preset-strip glass-card">
          <span className="preset-label font-bold">
            <Sliders size={16} /> Quick Scenarios:
          </span>

          <div className="preset-btns">
            <button type="button" className="preset-btn btn-ddos"
              onClick={() => loadPreset('ddos')}>
              Volumetric DDoS
            </button>

            <button type="button" className="preset-btn btn-brute"
              onClick={() => loadPreset('bruteforce')}>
              SSH Brute-Force
            </button>

            <button type="button" className="preset-btn btn-scan"
              onClick={() => loadPreset('scan')}>
              Port Recon Scan
            </button>

            <button type="button" className="preset-btn btn-web"
              onClick={() => loadPreset('web')}>
              Web Injection
            </button>

            <button type="button" className="preset-btn btn-benign"
              onClick={() => loadPreset('benign')}>
              Benign Normal Flow
            </button>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="inspector-grid mt-lg">

          {/* Input Form */}
          <div className="inspector-left glass-card">

            <div className="sub-tabs">
              <button type="button" className="sub-tab active">
                Flow Parameters
              </button>
              <span className="sub-tab">
                Synthetic / Manual Input
              </span>
            </div>

            <form onSubmit={runInspection} className="telemetry-form">

              <div className="form-row">
                <div className="form-field">
                  <label>Source IP Address</label>
                  <input
                    type="text"
                    name="src_ip"
                    value={formData.src_ip}
                    onChange={handleInputChange}
                    className="input-control font-mono"
                    required
                  />
                </div>

                <div className="form-field">
                  <label>Destination IP Address</label>
                  <input
                    type="text"
                    name="dst_ip"
                    value={formData.dst_ip}
                    onChange={handleInputChange}
                    className="input-control font-mono"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Destination Port</label>
                  <select
                    name="dst_port"
                    value={formData.dst_port}
                    onChange={handleInputChange}
                    className="input-control"
                  >
                    <option value="443">Port 443 (HTTPS)</option>
                    <option value="80">Port 80 (HTTP)</option>
                    <option value="22">Port 22 (SSH)</option>
                    <option value="3306">Port 3306 (MySQL)</option>
                    <option value="8080">Port 8080 (API)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>Protocol</label>
                  <select
                    name="protocol"
                    value={formData.protocol}
                    onChange={handleInputChange}
                    className="input-control"
                  >
                    <option value="TCP">TCP</option>
                    <option value="UDP">UDP</option>
                    <option value="ICMP">ICMP</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>
                    Packet Rate:
                    <span className="text-cyan font-mono">
                      {' '}{formData.packet_rate.toLocaleString()} pps
                    </span>
                  </label>

                  <input
                    type="range"
                    name="packet_rate"
                    min="0"
                    max="300000"
                    step="1000"
                    value={formData.packet_rate}
                    onChange={handleInputChange}
                    className="slider-control"
                  />
                </div>

                <div className="form-field">
                  <label>
                    Flow Duration:
                    <span className="text-cyan font-mono">
                      {' '}{formData.duration} s
                    </span>
                  </label>

                  <input
                    type="range"
                    name="duration"
                    min="1"
                    max="120"
                    step="1"
                    value={formData.duration}
                    onChange={handleInputChange}
                    className="slider-control"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>
                    SYN Ratio:
                    <span className="text-cyan font-mono">
                      {' '}{formData.syn_ratio}
                    </span>
                  </label>

                  <input
                    type="range"
                    name="syn_ratio"
                    min="0"
                    max="1"
                    step="0.01"
                    value={formData.syn_ratio}
                    onChange={handleInputChange}
                    className="slider-control"
                  />
                </div>

                <div className="form-field">
                  <label>Inter-arrival-time Variance</label>
                  <input
                    type="number"
                    name="iat_variance"
                    min="0"
                    step="0.001"
                    value={formData.iat_variance}
                    onChange={handleInputChange}
                    className="input-control font-mono"
                  />
                </div>
              </div>

              <div className="criticality-box">
                <div className="crit-header">
                  <label>Asset Criticality Multiplier</label>

                  <span className="badge badge-cyan font-mono">
                    {formData.asset_criticality}x
                  </span>
                </div>

                <input
                  type="range"
                  name="asset_criticality"
                  min="0"
                  max="10"
                  step="0.1"
                  value={formData.asset_criticality}
                  onChange={handleInputChange}
                  className="slider-control"
                />

                <span className="crit-hint">
                  Adjusts the severity-weighted risk calculation.
                </span>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg mt-md"
                disabled={loading}
              >
                <Play size={18} />
                {loading
                  ? 'Analyzing Traffic...'
                  : 'Run Traffic Analysis'}
              </button>

            </form>

            {error && (
              <div className="mt-md" role="alert">
                <AlertOctagon size={18} />
                <span>{error}</span>
              </div>
            )}

          </div>

          {/* Analysis Results */}
          <div className="inspector-right glass-card">

            <div className="result-header">
              <h3>Analysis & Risk Assessment</h3>

              {result && (
                <span className={`badge ${tierClass}`}>
                  {result.tier} RISK
                </span>
              )}
            </div>

            {!result ? (
              <div className="risk-gauge-box">
                <ShieldAlert size={42} />
                <h3>Awaiting Analysis</h3>
                <p>
                  Submit traffic parameters to display actual
                  backend analysis results.
                </p>
              </div>
            ) : (
              <>
                <div className="risk-gauge-box">

                  <div className="gauge-frame">
                    <div className="gauge-arc"></div>

                    <div
                      className="gauge-needle"
                      style={{
                        transform: `rotate(${needleAngle}deg)`
                      }}
                    ></div>

                    <div className="gauge-cap"></div>
                  </div>

                  <div className="gauge-text">
                    <span className="gauge-label">
                      SEVERITY-WEIGHTED RISK SCORE
                    </span>

                    <span className="gauge-score font-mono">
                      {result.risk_score.toFixed(3)}
                    </span>

                    <span className="gauge-action font-semibold">
                      {result.action}
                    </span>
                  </div>

                </div>

                <div className="prob-section mt-md">
                  <h4>Traffic Classification Result</h4>

                  <div className="prob-item">
                    <div className="prob-meta">
                      <span>Attack Classification</span>
                      <strong>{result.attack_class}</strong>
                    </div>
                  </div>

                  <div className="prob-item">
                    <div className="prob-meta">
                      <span>Heuristic Score</span>
                      <span className="font-mono">
                        {(result.confidence * 100).toFixed(2)}%
                      </span>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill fill-cyan"
                        style={{
                          width: `${result.confidence * 100}%`
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="prob-item">
                    <div className="prob-meta">
                      <span>Severity Weight</span>
                      <span className="font-mono">
                        {result.severity_weight}
                      </span>
                    </div>
                  </div>

                  <div className="prob-item">
                    <div className="prob-meta">
                      <span>Asset Criticality</span>
                      <span className="font-mono">
                        {result.asset_criticality}x
                      </span>
                    </div>
                  </div>

                  <div className="prob-item">
                    <div className="prob-meta">
                      <span>Incident Status</span>
                      <span>{result.status}</span>
                    </div>
                  </div>

                </div>

                <div className="formula-audit-box mt-md">
                  <div className="audit-title font-mono text-xs text-muted">
                    RISK CALCULATION
                  </div>

                  <div className="audit-math font-mono text-cyan">
                    R = min(1, Asset Criticality Ã— Severity Weight Ã—
                    Heuristic Score)
                  </div>

                  <strong>{result.risk_score}</strong>
                </div>

                <div className="formula-audit-box mt-md">
                  <div className="audit-title">
                    Analysis Method
                  </div>

                  <p>{result.analysis_method}</p>
                  <p>{result.note}</p>
                </div>

                <div className="mt-md">
                  <CheckCircle size={16} />
                  <span>Incident ID: {result.id}</span>
                </div>

                {result.tier === 'HIGH' && (
                  <div className="mt-md">
                    <ShieldAlert size={16} />
                    <p>
                      A high-risk firewall-rule database record
                      is recommended and may have been created.
                      No operating-system firewall command
                      was executed.
                    </p>
                  </div>
                )}

              </>
            )}

            {/* Execution Log */}
            <div className="terminal-card mt-md">
              <div className="terminal-header font-mono">
                <span className="term-dot red"></span>
                <span className="term-dot yellow"></span>
                <span className="term-dot green"></span>
                <span className="term-title">
                  aegis-analysis.log
                </span>
              </div>

              <div className="terminal-body font-mono">
                {terminalLog.map((line, index) => (
                  <div key={index} className="term-line">
                    {line}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default MainFunction;

