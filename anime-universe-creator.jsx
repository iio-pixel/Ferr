import { useState, useEffect, useRef, useCallback } from "react";

// ─── DESIGN TOKENS ──────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Rajdhani:wght@300;400;500;600;700&family=Orbitron:wght@400;700;900&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --void: #020408;
    --abyss: #060c14;
    --deep: #0a1628;
    --mid: #0f2040;
    --surface: #142850;
    --glass: rgba(14,32,64,0.6);
    --glass2: rgba(20,40,80,0.4);
    --crimson: #e8193c;
    --crimson-glow: rgba(232,25,60,0.4);
    --gold: #f5a623;
    --gold-glow: rgba(245,166,35,0.3);
    --cyan: #00d4ff;
    --cyan-glow: rgba(0,212,255,0.25);
    --violet: #9b59f5;
    --violet-glow: rgba(155,89,245,0.3);
    --text-primary: #e8eef8;
    --text-secondary: #8fa3c8;
    --text-muted: #4a6080;
    --border: rgba(255,255,255,0.06);
    --border-active: rgba(0,212,255,0.4);
    --font-display: 'Cinzel', serif;
    --font-ui: 'Rajdhani', sans-serif;
    --font-tech: 'Orbitron', monospace;
  }

  html, body { height: 100%; overflow: hidden; }

  body {
    background: var(--void);
    color: var(--text-primary);
    font-family: var(--font-ui);
    font-size: 15px;
    line-height: 1.5;
  }

  /* Scrollbar */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--abyss); }
  ::-webkit-scrollbar-thumb { background: var(--violet); border-radius: 2px; }

  /* Animations */
  @keyframes flicker { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.8} 94%{opacity:1} 97%{opacity:0.9} 98%{opacity:1} }
  @keyframes pulse-glow { 0%,100%{box-shadow:0 0 20px var(--cyan-glow)} 50%{box-shadow:0 0 40px var(--cyan-glow),0 0 80px var(--cyan-glow)} }
  @keyframes drift { 0%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-8px) rotate(2deg)} 100%{transform:translateY(0) rotate(0deg)} }
  @keyframes scan { 0%{transform:translateY(-100%)} 100%{transform:translateY(200vh)} }
  @keyframes spin-slow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
  @keyframes typewriter { from{width:0} to{width:100%} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes particle { 0%{transform:translateY(0) scale(1);opacity:1} 100%{transform:translateY(-120px) scale(0);opacity:0} }
  @keyframes border-dance { 0%{border-color:var(--cyan)} 33%{border-color:var(--violet)} 66%{border-color:var(--crimson)} 100%{border-color:var(--cyan)} }

  .app-shell {
    display: flex;
    height: 100vh;
    overflow: hidden;
    position: relative;
  }

  /* Background particles */
  .bg-field {
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    overflow: hidden;
  }
  .bg-grid {
    position: absolute;
    inset: 0;
    background-image: 
      linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
      linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
  }
  .scan-line {
    position: absolute;
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, transparent, var(--cyan), transparent);
    opacity: 0.15;
    animation: scan 8s linear infinite;
  }
  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    pointer-events: none;
  }

  /* SIDEBAR */
  .sidebar {
    width: 72px;
    background: var(--abyss);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px 0;
    gap: 4px;
    z-index: 10;
    flex-shrink: 0;
    position: relative;
  }
  .sidebar::after {
    content: '';
    position: absolute;
    right: 0; top: 0; bottom: 0;
    width: 1px;
    background: linear-gradient(to bottom, transparent, var(--cyan), transparent);
    opacity: 0.4;
  }
  .logo-mark {
    width: 44px;
    height: 44px;
    background: linear-gradient(135deg, var(--crimson), var(--violet));
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--font-tech);
    font-size: 18px;
    font-weight: 900;
    color: white;
    margin-bottom: 20px;
    position: relative;
    cursor: pointer;
    animation: flicker 6s ease-in-out infinite;
  }
  .logo-mark::after {
    content: '';
    position: absolute;
    inset: -2px;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--crimson), var(--violet));
    z-index: -1;
    filter: blur(8px);
    opacity: 0.6;
  }
  .nav-item {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    position: relative;
    border: 1px solid transparent;
    gap: 3px;
  }
  .nav-item:hover { background: var(--glass); border-color: var(--border-active); }
  .nav-item.active {
    background: linear-gradient(135deg, rgba(0,212,255,0.15), rgba(155,89,245,0.15));
    border-color: var(--cyan);
    box-shadow: 0 0 20px rgba(0,212,255,0.2);
  }
  .nav-item .icon { font-size: 20px; line-height: 1; }
  .nav-item .label { font-size: 8px; font-family: var(--font-tech); color: var(--text-muted); letter-spacing: 0.5px; }
  .nav-item.active .label { color: var(--cyan); }
  .nav-item.active::before {
    content: '';
    position: absolute;
    left: -1px;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 24px;
    background: var(--cyan);
    border-radius: 0 2px 2px 0;
    box-shadow: 0 0 8px var(--cyan);
  }
  .sidebar-divider {
    width: 32px;
    height: 1px;
    background: var(--border);
    margin: 8px 0;
  }

  /* MAIN CONTENT */
  .main {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    z-index: 1;
  }

  /* TOPBAR */
  .topbar {
    height: 56px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    padding: 0 24px;
    gap: 16px;
    background: rgba(6,12,20,0.8);
    backdrop-filter: blur(20px);
    flex-shrink: 0;
  }
  .topbar-title {
    font-family: var(--font-display);
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 2px;
    color: var(--text-primary);
    flex: 1;
  }
  .topbar-title span { color: var(--cyan); }
  .status-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 20px;
    font-size: 11px;
    font-family: var(--font-tech);
    color: var(--text-secondary);
  }
  .status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #00ff88;
    box-shadow: 0 0 6px #00ff88;
    animation: pulse-glow 2s ease-in-out infinite;
  }
  .premium-badge {
    padding: 4px 12px;
    background: linear-gradient(135deg, var(--gold), #e8831a);
    border-radius: 20px;
    font-size: 10px;
    font-family: var(--font-tech);
    font-weight: 700;
    color: var(--void);
    letter-spacing: 1px;
    cursor: pointer;
  }

  /* PAGE CONTENT */
  .page-content {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 24px;
    position: relative;
  }

  /* SECTION HEADER */
  .section-header {
    margin-bottom: 24px;
    animation: fadeUp 0.4s ease;
  }
  .section-tag {
    font-family: var(--font-tech);
    font-size: 10px;
    color: var(--cyan);
    letter-spacing: 3px;
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .section-title {
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 1px;
    line-height: 1.2;
  }
  .section-title .accent { color: var(--crimson); }
  .section-sub {
    color: var(--text-secondary);
    font-size: 14px;
    margin-top: 6px;
  }

  /* CARDS GRID */
  .cards-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    margin-bottom: 24px;
  }

  /* STUDIO CARD */
  .studio-card {
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 20px;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    overflow: hidden;
    animation: fadeUp 0.4s ease both;
    backdrop-filter: blur(10px);
  }
  .studio-card::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 16px;
    background: linear-gradient(135deg, transparent 60%, rgba(255,255,255,0.03));
    pointer-events: none;
  }
  .studio-card:hover {
    border-color: var(--border-active);
    transform: translateY(-2px);
    box-shadow: 0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px rgba(0,212,255,0.2);
  }
  .studio-card.featured {
    border-color: var(--crimson);
    box-shadow: 0 0 30px rgba(232,25,60,0.15);
  }
  .card-icon-wrap {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    margin-bottom: 12px;
    position: relative;
  }
  .card-title {
    font-family: var(--font-display);
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 1px;
    margin-bottom: 6px;
  }
  .card-desc {
    font-size: 12px;
    color: var(--text-secondary);
    line-height: 1.6;
    margin-bottom: 14px;
  }
  .card-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .card-count {
    font-family: var(--font-tech);
    font-size: 11px;
    color: var(--text-muted);
  }
  .card-arrow {
    width: 28px;
    height: 28px;
    border: 1px solid var(--border-active);
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--cyan);
    font-size: 14px;
    transition: all 0.2s;
  }
  .studio-card:hover .card-arrow {
    background: var(--cyan);
    color: var(--void);
  }

  /* GENERATION STUDIO */
  .studio-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    height: calc(100vh - 140px);
    animation: fadeUp 0.4s ease;
  }
  .studio-panel {
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 16px;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    backdrop-filter: blur(10px);
  }
  .panel-header {
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
    display: flex;
    align-items: center;
    gap: 10px;
    background: rgba(0,0,0,0.2);
  }
  .panel-title {
    font-family: var(--font-tech);
    font-size: 11px;
    letter-spacing: 2px;
    color: var(--text-secondary);
    text-transform: uppercase;
    flex: 1;
  }
  .panel-body {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
  }

  /* FORM ELEMENTS */
  .form-group { margin-bottom: 16px; }
  .form-label {
    display: block;
    font-family: var(--font-tech);
    font-size: 10px;
    letter-spacing: 2px;
    color: var(--text-muted);
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .form-input, .form-select, .form-textarea {
    width: 100%;
    background: rgba(0,0,0,0.3);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 10px 14px;
    color: var(--text-primary);
    font-family: var(--font-ui);
    font-size: 14px;
    transition: all 0.2s;
    outline: none;
    resize: none;
  }
  .form-input:focus, .form-select:focus, .form-textarea:focus {
    border-color: var(--cyan);
    box-shadow: 0 0 0 3px rgba(0,212,255,0.1);
    background: rgba(0,212,255,0.04);
  }
  .form-textarea { min-height: 80px; }
  .form-select { appearance: none; cursor: pointer; }
  option { background: var(--deep); }

  /* TAGS */
  .tag-group {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 6px;
  }
  .tag {
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 11px;
    font-family: var(--font-tech);
    cursor: pointer;
    border: 1px solid var(--border);
    color: var(--text-secondary);
    background: rgba(0,0,0,0.2);
    transition: all 0.15s;
    letter-spacing: 0.5px;
  }
  .tag:hover { border-color: var(--cyan); color: var(--cyan); }
  .tag.active {
    background: rgba(0,212,255,0.15);
    border-color: var(--cyan);
    color: var(--cyan);
  }
  .tag.crimson.active {
    background: rgba(232,25,60,0.15);
    border-color: var(--crimson);
    color: var(--crimson);
  }
  .tag.gold.active {
    background: rgba(245,166,35,0.15);
    border-color: var(--gold);
    color: var(--gold);
  }
  .tag.violet.active {
    background: rgba(155,89,245,0.15);
    border-color: var(--violet);
    color: var(--violet);
  }

  /* GENERATE BUTTON */
  .btn-generate {
    width: 100%;
    padding: 14px;
    border: none;
    border-radius: 12px;
    background: linear-gradient(135deg, var(--crimson), var(--violet));
    color: white;
    font-family: var(--font-tech);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    overflow: hidden;
    margin-top: 8px;
  }
  .btn-generate::before {
    content: '';
    position: absolute;
    top: 0; left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
    transition: left 0.5s;
  }
  .btn-generate:hover::before { left: 100%; }
  .btn-generate:hover { box-shadow: 0 0 30px rgba(232,25,60,0.5), 0 0 60px rgba(155,89,245,0.3); transform: translateY(-1px); }
  .btn-generate:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
  .btn-secondary {
    padding: 8px 16px;
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 8px;
    color: var(--text-secondary);
    font-family: var(--font-tech);
    font-size: 11px;
    letter-spacing: 1px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .btn-secondary:hover { border-color: var(--cyan); color: var(--cyan); }

  /* OUTPUT PANEL */
  .output-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    color: var(--text-muted);
  }
  .output-empty-icon { font-size: 48px; opacity: 0.3; animation: drift 4s ease-in-out infinite; }
  .output-empty-text { font-family: var(--font-tech); font-size: 11px; letter-spacing: 2px; }

  /* RESULT CARD */
  .result-card {
    background: rgba(0,0,0,0.3);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 12px;
    animation: fadeUp 0.3s ease;
  }
  .result-section-title {
    font-family: var(--font-tech);
    font-size: 9px;
    letter-spacing: 3px;
    color: var(--cyan);
    text-transform: uppercase;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .result-section-title::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(to right, var(--border-active), transparent);
  }
  .result-name {
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 4px;
  }
  .result-subtitle {
    font-size: 12px;
    color: var(--gold);
    font-family: var(--font-tech);
    letter-spacing: 1px;
    margin-bottom: 12px;
  }
  .result-text {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.8;
  }
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin: 12px 0;
  }
  .stat-box {
    background: rgba(0,0,0,0.3);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 10px;
    text-align: center;
  }
  .stat-label {
    font-family: var(--font-tech);
    font-size: 8px;
    letter-spacing: 1.5px;
    color: var(--text-muted);
    text-transform: uppercase;
    margin-bottom: 4px;
  }
  .stat-value {
    font-family: var(--font-tech);
    font-size: 20px;
    font-weight: 700;
    color: var(--cyan);
  }
  .stat-bar-wrap { margin: 4px 0; }
  .stat-bar-label {
    display: flex;
    justify-content: space-between;
    font-family: var(--font-tech);
    font-size: 10px;
    color: var(--text-muted);
    margin-bottom: 4px;
  }
  .stat-bar {
    height: 4px;
    background: rgba(255,255,255,0.06);
    border-radius: 2px;
    overflow: hidden;
  }
  .stat-bar-fill {
    height: 100%;
    border-radius: 2px;
    transition: width 1s ease;
  }
  .ability-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    background: rgba(155,89,245,0.1);
    border: 1px solid rgba(155,89,245,0.3);
    border-radius: 6px;
    font-size: 11px;
    color: var(--violet);
    margin: 3px;
  }
  .quote-block {
    border-left: 3px solid var(--crimson);
    padding: 10px 14px;
    background: rgba(232,25,60,0.05);
    border-radius: 0 8px 8px 0;
    font-style: italic;
    color: var(--text-secondary);
    font-size: 13px;
    margin: 12px 0;
  }

  /* LOADING */
  .loading-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 20px;
  }
  .loading-ring {
    width: 60px;
    height: 60px;
    border: 2px solid var(--border);
    border-top-color: var(--crimson);
    border-right-color: var(--violet);
    border-radius: 50%;
    animation: spin-slow 1s linear infinite;
  }
  .loading-text {
    font-family: var(--font-tech);
    font-size: 11px;
    letter-spacing: 3px;
    color: var(--text-muted);
    animation: shimmer 2s linear infinite;
    background: linear-gradient(90deg, var(--text-muted), var(--cyan), var(--text-muted));
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
  .loading-subtext { font-size: 11px; color: var(--text-muted); opacity: 0.6; }

  /* DASHBOARD STATS */
  .dash-stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-bottom: 24px;
  }
  .dash-stat {
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px;
    position: relative;
    overflow: hidden;
    animation: fadeUp 0.4s ease both;
    backdrop-filter: blur(10px);
  }
  .dash-stat::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
  }
  .dash-stat.c { }
  .dash-stat.c::before { background: linear-gradient(90deg, var(--crimson), transparent); }
  .dash-stat.g::before { background: linear-gradient(90deg, var(--gold), transparent); }
  .dash-stat.v::before { background: linear-gradient(90deg, var(--violet), transparent); }
  .dash-stat.b::before { background: linear-gradient(90deg, var(--cyan), transparent); }
  .stat-num {
    font-family: var(--font-tech);
    font-size: 32px;
    font-weight: 900;
    line-height: 1;
    margin-bottom: 4px;
  }
  .dash-stat.c .stat-num { color: var(--crimson); }
  .dash-stat.g .stat-num { color: var(--gold); }
  .dash-stat.v .stat-num { color: var(--violet); }
  .dash-stat.b .stat-num { color: var(--cyan); }
  .stat-label2 {
    font-size: 12px;
    color: var(--text-secondary);
    font-family: var(--font-ui);
  }
  .stat-icon2 {
    position: absolute;
    right: 16px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 32px;
    opacity: 0.15;
  }

  /* WORLD ENTITIES */
  .entity-list { display: flex; flex-direction: column; gap: 10px; }
  .entity-item {
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 12px;
    padding: 14px 18px;
    display: flex;
    align-items: center;
    gap: 14px;
    cursor: pointer;
    transition: all 0.2s;
    animation: fadeUp 0.3s ease both;
    backdrop-filter: blur(10px);
  }
  .entity-item:hover { border-color: var(--border-active); transform: translateX(4px); }
  .entity-avatar {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    flex-shrink: 0;
  }
  .entity-info { flex: 1; }
  .entity-name {
    font-family: var(--font-display);
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 2px;
  }
  .entity-meta {
    font-size: 11px;
    color: var(--text-muted);
    font-family: var(--font-tech);
    letter-spacing: 0.5px;
  }
  .entity-badge {
    padding: 3px 8px;
    border-radius: 6px;
    font-size: 10px;
    font-family: var(--font-tech);
    letter-spacing: 0.5px;
  }

  /* RELATIONSHIP GRAPH */
  .graph-container {
    flex: 1;
    position: relative;
    background: radial-gradient(ellipse at center, rgba(0,212,255,0.03), transparent 70%);
  }

  /* COMMUNITY */
  .community-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 14px;
  }
  .world-card {
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 14px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.3s;
    animation: fadeUp 0.3s ease both;
    backdrop-filter: blur(10px);
  }
  .world-card:hover { border-color: var(--violet); transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,0.4); }
  .world-banner {
    height: 90px;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 40px;
  }
  .world-body { padding: 14px; }
  .world-name {
    font-family: var(--font-display);
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 4px;
  }
  .world-author { font-size: 11px; color: var(--text-muted); margin-bottom: 10px; }
  .world-tags { display: flex; gap: 4px; flex-wrap: wrap; }
  .world-tag {
    padding: 2px 8px;
    background: rgba(155,89,245,0.1);
    border: 1px solid rgba(155,89,245,0.2);
    border-radius: 4px;
    font-size: 10px;
    color: var(--violet);
    font-family: var(--font-tech);
  }
  .world-actions {
    display: flex;
    gap: 12px;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--border);
  }
  .world-action {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    color: var(--text-muted);
    font-family: var(--font-tech);
  }

  /* SCROLLABLE OUTPUT */
  .output-scroll {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* TIMELINE */
  .timeline-wrap { padding: 20px 0; }
  .timeline-event {
    display: flex;
    gap: 16px;
    margin-bottom: 20px;
    animation: fadeUp 0.3s ease both;
    position: relative;
  }
  .timeline-line {
    position: absolute;
    left: 19px;
    top: 40px;
    bottom: -20px;
    width: 2px;
    background: linear-gradient(to bottom, var(--violet), transparent);
  }
  .timeline-dot {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 2px solid var(--violet);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    font-size: 16px;
    background: var(--deep);
    position: relative;
    z-index: 1;
  }
  .timeline-content {
    flex: 1;
    background: var(--glass);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 12px 16px;
    backdrop-filter: blur(8px);
  }
  .timeline-era {
    font-family: var(--font-tech);
    font-size: 9px;
    letter-spacing: 2px;
    color: var(--violet);
    margin-bottom: 4px;
  }
  .timeline-event-name {
    font-family: var(--font-display);
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 4px;
  }
  .timeline-desc { font-size: 12px; color: var(--text-secondary); }

  /* MOBILE RESPONSIVE */
  @media (max-width: 768px) {
    .sidebar { width: 56px; }
    .studio-layout { grid-template-columns: 1fr; height: auto; }
    .dash-stats { grid-template-columns: repeat(2, 1fr); }
    .cards-grid { grid-template-columns: 1fr; }
  }
`;

// ─── MOCK DATA ───────────────────────────────────────────────────────────────
const MOCK_WORLDS = [
  { id:1, name:"Shattered Heavens", author:"VoidCaster", emoji:"⚡", tags:["war","betrayal","gods"], likes:2847, forks:312, color:"linear-gradient(135deg,#1a0a2e,#2d1b69)" },
  { id:2, name:"Crimson Epoch", author:"BladeArchitect", emoji:"🔥", tags:["revolution","empire","power"], likes:1923, forks:198, color:"linear-gradient(135deg,#2d0a0a,#691b1b)" },
  { id:3, name:"The Null Realm", author:"EchoReaper", emoji:"🌑", tags:["mystery","void","cosmic"], likes:3412, forks:445, color:"linear-gradient(135deg,#0a0a1a,#1a1a2d)" },
  { id:4, name:"Thousand Clans", author:"StormForge", emoji:"⚔️", tags:["clans","bloodlines","war"], likes:876, forks:91, color:"linear-gradient(135deg,#0a1a0a,#1b2d1b)" },
  { id:5, name:"Celestial Breach", author:"NightSeal", emoji:"🌌", tags:["celestial","invasion","fate"], likes:4201, forks:567, color:"linear-gradient(135deg,#0a0e2d,#1b2169)" },
  { id:6, name:"Iron Sanctuary", author:"ArcaneRoot", emoji:"🏰", tags:["fortress","politics","intrigue"], likes:1544, forks:203, color:"linear-gradient(135deg,#1a1208,#2d2012)" },
];

const MOCK_ENTITIES = {
  characters: [
    { id:1, name:"Ryuji Ashborne", role:"Fallen Shinigami", emoji:"💀", badge:"S-RANK", badgeColor:"rgba(232,25,60,0.15)", badgeText:"var(--crimson)" },
    { id:2, name:"Kairu Vex", role:"Void Walker", emoji:"🌀", badge:"LEGENDARY", badgeColor:"rgba(245,166,35,0.15)", badgeText:"var(--gold)" },
    { id:3, name:"Sable Nocturne", role:"Shadow Sovereign", emoji:"🖤", badge:"MYTHIC", badgeColor:"rgba(155,89,245,0.15)", badgeText:"var(--violet)" },
    { id:4, name:"Ren Stormcall", role:"Storm Archon", emoji:"⚡", badge:"A-RANK", badgeColor:"rgba(0,212,255,0.1)", badgeText:"var(--cyan)" },
  ],
  clans: [
    { id:1, name:"House of Ashen Blood", role:"Bloodline: Crimson Rift", emoji:"🩸", badge:"ANCIENT", badgeColor:"rgba(232,25,60,0.1)", badgeText:"var(--crimson)" },
    { id:2, name:"The Void Covenant", role:"Bloodline: Null Aura", emoji:"⚫", badge:"FORBIDDEN", badgeColor:"rgba(155,89,245,0.1)", badgeText:"var(--violet)" },
    { id:3, name:"Storm Syndicate", role:"Bloodline: Sky Fracture", emoji:"🌪️", badge:"DOMINANT", badgeColor:"rgba(0,212,255,0.1)", badgeText:"var(--cyan)" },
  ],
};

const TIMELINE_EVENTS = [
  { era:"YEAR 0 — THE SHATTERING", name:"The God Wars Begin", desc:"Seven divine beings tear the heavens apart, sealing their power into mortal bloodlines.", emoji:"⚡" },
  { era:"YEAR 847 — THE DARK AGE", name:"Rise of the Null Clans", desc:"Thirteen clans form in the ruins, each wielding a fragment of divine power.", emoji:"🌑" },
  { era:"YEAR 1203 — THE COVENANT", name:"The Truce of Blood", desc:"All thirteen clans sign the Blood Compact, ending 400 years of clan wars.", emoji:"📜" },
  { era:"YEAR 1891 — PRESENT", name:"The Compact Breaks", desc:"An unknown force destroys the Blood Compact. The age of war has returned.", emoji:"💥" },
];

// ─── GENERATORS ─────────────────────────────────────────────────────────────
const ARCHETYPES = ["Anti-Hero","Prodigy","Fallen God","Exiled Prince","Cursed Warrior","Silent Assassin","Chaotic Neutral","Redeemed Villain"];
const POWER_TYPES = ["Void Manipulation","Blood Alchemy","Storm Archery","Soul Binding","Time Fracture","Shadow Weaving","Divine Consecration","Null Force"];
const ARC_TYPES = ["Betrayal Arc","Tournament Arc","War Arc","Training Arc","Revenge Arc","Invasion Arc","Final Battle Arc","Redemption Arc"];
const CLAN_ARCHETYPES = ["Ancient Bloodline","Shadow Order","Warrior Guild","Noble House","Exile Faction","God-Touched Clan","Demon Contract","Celestial Pact"];
const POWER_SYSTEMS = ["Aura Ranking","Soul Threads","Void Gates","Blood Resonance","Chakra Fractures","Divine Marks","Null Fields","Ether Chains"];

// ─── API CALL ────────────────────────────────────────────────────────────────
async function callClaude(prompt, systemPrompt) {
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: "user", content: prompt }]
    })
  });
  const data = await resp.json();
  return data.content?.[0]?.text || "";
}

// ─── COMPONENTS ─────────────────────────────────────────────────────────────

function Background() {
  return (
    <div className="bg-field">
      <div className="bg-grid" />
      <div className="scan-line" />
      <div className="orb" style={{ width:400, height:400, top:"-10%", left:"-5%", background:"radial-gradient(circle, rgba(155,89,245,0.08), transparent 70%)" }} />
      <div className="orb" style={{ width:500, height:500, bottom:"-15%", right:"-5%", background:"radial-gradient(circle, rgba(232,25,60,0.06), transparent 70%)" }} />
      <div className="orb" style={{ width:300, height:300, top:"40%", left:"40%", background:"radial-gradient(circle, rgba(0,212,255,0.04), transparent 70%)" }} />
    </div>
  );
}

function Sidebar({ active, setActive }) {
  const items = [
    { id:"dashboard", icon:"🏠", label:"HOME" },
    { id:"character", icon:"⚔️", label:"CHAR" },
    { id:"clan", icon:"🩸", label:"CLAN" },
    { id:"power", icon:"⚡", label:"POWER" },
    { id:"kingdom", icon:"🏰", label:"REALM" },
    { id:"arc", icon:"📖", label:"ARC" },
    null,
    { id:"timeline", icon:"⏳", label:"TIME" },
    { id:"community", icon:"🌐", label:"HUB" },
    { id:"lore", icon:"📚", label:"LORE" },
  ];

  return (
    <div className="sidebar">
      <div className="logo-mark" title="ANIME UNIVERSE">AU</div>
      {items.map((item, i) =>
        item === null ? <div key={i} className="sidebar-divider" /> :
        <div key={item.id} className={`nav-item${active===item.id?" active":""}`} onClick={() => setActive(item.id)} title={item.label}>
          <span className="icon">{item.icon}</span>
          <span className="label">{item.label}</span>
        </div>
      )}
    </div>
  );
}

function Topbar({ page }) {
  const TITLES = {
    dashboard:"WORLD DASHBOARD", character:"CHARACTER STUDIO", clan:"CLAN FORGE",
    power:"POWER ARCHITECT", kingdom:"REALM BUILDER", arc:"ARC WEAVER",
    timeline:"WORLD TIMELINE", community:"COMMUNITY HUB", lore:"LORE ENGINE",
  };
  return (
    <div className="topbar">
      <div className="topbar-title">{TITLES[page]?.split(" ").map((w,i) => i===1 ? <span key={i} style={{color:"var(--cyan)"}}>{" "+w}</span> : w)}</div>
      <div className="status-pill"><div className="status-dot" />AI ENGINE ONLINE</div>
      <div className="premium-badge">✦ PREMIUM</div>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard({ setPage }) {
  const studios = [
    { id:"character", icon:"⚔️", color:"linear-gradient(135deg,rgba(232,25,60,0.2),rgba(232,25,60,0.05))", borderColor:"var(--crimson)", title:"Character Studio", desc:"Generate deep, unique anime characters with full backstories, stats, abilities, evolution paths, and hidden secrets.", count:"2,847 generated" },
    { id:"clan", icon:"🩸", color:"linear-gradient(135deg,rgba(245,166,35,0.2),rgba(245,166,35,0.05))", borderColor:"var(--gold)", title:"Clan Forge", desc:"Build ancient bloodlines, clan hierarchies, legendary members, and forbidden techniques with full political depth.", count:"1,203 clans" },
    { id:"power", icon:"⚡", color:"linear-gradient(135deg,rgba(0,212,255,0.2),rgba(0,212,255,0.05))", borderColor:"var(--cyan)", title:"Power Architect", desc:"Design complex power systems with rankings, forbidden techniques, aura classifications, and combat mechanics.", count:"894 systems" },
    { id:"kingdom", icon:"🏰", color:"linear-gradient(135deg,rgba(155,89,245,0.2),rgba(155,89,245,0.05))", borderColor:"var(--violet)", title:"Realm Builder", desc:"Construct kingdoms with geography, military, economy, religion, and deep political conflicts and alliances.", count:"412 realms", featured:true },
    { id:"arc", icon:"📖", color:"linear-gradient(135deg,rgba(0,212,255,0.15),rgba(155,89,245,0.1))", borderColor:"rgba(0,212,255,0.4)", title:"Arc Weaver", desc:"Craft cinematic story arcs — betrayals, wars, tournaments, final battles — with full emotional progression.", count:"678 arcs" },
    { id:"lore", icon:"📚", color:"linear-gradient(135deg,rgba(245,166,35,0.1),rgba(232,25,60,0.1))", borderColor:"rgba(245,166,35,0.3)", title:"Lore Engine", desc:"The AI memory system that keeps your world consistent across all characters, timelines, and power systems.", count:"ACTIVE" },
  ];

  return (
    <div>
      <div className="section-header">
        <div className="section-tag">✦ ANIME UNIVERSE CREATOR</div>
        <div className="section-title">Your Creative <span className="accent">Multiverse</span></div>
        <div className="section-sub">Build infinite anime worlds. Every character, clan, and kingdom remembered.</div>
      </div>
      <div className="dash-stats">
        {[
          {n:"47",l:"Characters Created",cls:"c",icon:"⚔️"},
          {n:"12",l:"Active Worlds",cls:"g",icon:"🌐"},
          {n:"8",l:"Power Systems",cls:"v",icon:"⚡"},
          {n:"2.4k",l:"Community Likes",cls:"b",icon:"♥"},
        ].map((s,i) => (
          <div key={i} className={`dash-stat ${s.cls}`} style={{animationDelay:`${i*0.1}s`}}>
            <div className="stat-num">{s.n}</div>
            <div className="stat-label2">{s.l}</div>
            <div className="stat-icon2">{s.icon}</div>
          </div>
        ))}
      </div>
      <div className="cards-grid">
        {studios.map((s, i) => (
          <div key={s.id} className={`studio-card${s.featured?" featured":""}`}
            style={{background:s.color, borderColor:s.borderColor, animationDelay:`${i*0.08}s`}}
            onClick={() => setPage(s.id)}>
            <div className="card-icon-wrap" style={{background:"rgba(0,0,0,0.3)"}}>{s.icon}</div>
            <div className="card-title">{s.title}</div>
            <div className="card-desc">{s.desc}</div>
            <div className="card-meta">
              <div className="card-count">{s.count}</div>
              <div className="card-arrow">›</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── GENERIC STUDIO ──────────────────────────────────────────────────────────
function GeneratorStudio({ config }) {
  const [selections, setSelections] = useState({});
  const [customInput, setCustomInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [savedItems, setSavedItems] = useState([]);

  const toggleTag = (group, val) => {
    setSelections(prev => ({...prev, [group]: prev[group]===val ? null : val}));
  };

  const generate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const context = Object.entries(selections).map(([k,v])=>`${k}: ${v}`).join(", ");
      const prompt = `${config.prompt}\n\nUser specifications: ${context}\nAdditional notes: ${customInput || "none"}\n\nRespond with a rich, detailed ${config.type} for an anime universe. Make it unique, dramatic, and memorable.`;
      const system = `You are an elite anime worldbuilding AI. Create vivid, dramatic, unique content for anime universes. Your output must feel like it belongs in a top-tier anime series (think Attack on Titan, Demon Slayer, Naruto level quality). Be specific, creative, and cinematic. Format your response clearly with sections using markdown headers.`;
      const text = await callClaude(prompt, system);
      setResult(text);
    } catch(e) {
      setResult("⚠ Connection error. Check your API key or try again.");
    }
    setLoading(false);
  };

  const save = () => {
    if(result) setSavedItems(prev => [{text:result, time:new Date().toLocaleTimeString()}, ...prev.slice(0,4)]);
  };

  return (
    <div className="studio-layout">
      {/* INPUT PANEL */}
      <div className="studio-panel">
        <div className="panel-header">
          <span style={{fontSize:18}}>{config.icon}</span>
          <div className="panel-title">Configure {config.type}</div>
        </div>
        <div className="panel-body">
          {config.groups.map((group, gi) => (
            <div key={gi} className="form-group">
              <div className="form-label">{group.label}</div>
              <div className="tag-group">
                {group.options.map(opt => (
                  <div key={opt} className={`tag ${group.color||""} ${selections[group.key]===opt?"active":""}`}
                    onClick={() => toggleTag(group.key, opt)}>{opt}</div>
                ))}
              </div>
            </div>
          ))}
          <div className="form-group">
            <div className="form-label">Additional Vision</div>
            <textarea className="form-textarea" placeholder={config.placeholder}
              value={customInput} onChange={e => setCustomInput(e.target.value)} />
          </div>
          <button className="btn-generate" onClick={generate} disabled={loading}>
            {loading ? "⟳ GENERATING..." : `✦ GENERATE ${config.type.toUpperCase()}`}
          </button>
          {savedItems.length > 0 && (
            <div style={{marginTop:16}}>
              <div className="form-label" style={{marginBottom:8}}>Saved This Session</div>
              {savedItems.map((s,i) => (
                <div key={i} className="result-card" style={{cursor:"pointer", padding:"10px 14px"}} onClick={() => setResult(s.text)}>
                  <div style={{fontSize:11, color:"var(--text-muted)", fontFamily:"var(--font-tech)"}}>Saved {s.time}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* OUTPUT PANEL */}
      <div className="studio-panel">
        <div className="panel-header">
          <div className="panel-title">Generated Output</div>
          {result && !loading && (
            <div style={{display:"flex", gap:8}}>
              <button className="btn-secondary" onClick={save}>💾 Save</button>
              <button className="btn-secondary" onClick={() => navigator.clipboard?.writeText(result)}>📋 Copy</button>
            </div>
          )}
        </div>
        {loading ? (
          <div className="loading-state">
            <div className="loading-ring" />
            <div className="loading-text">WEAVING YOUR WORLD</div>
            <div className="loading-subtext">The AI is crafting your universe...</div>
          </div>
        ) : result ? (
          <div className="output-scroll">
            <ResultRenderer text={result} type={config.type} />
          </div>
        ) : (
          <div className="output-empty">
            <div className="output-empty-icon">{config.icon}</div>
            <div className="output-empty-text">Configure and generate your {config.type}</div>
          </div>
        )}
      </div>
    </div>
  );
}

function ResultRenderer({ text, type }) {
  const sections = text.split(/\n#{1,3} /).filter(Boolean);

  return (
    <div>
      {sections.map((section, i) => {
        const lines = section.split("\n").filter(Boolean);
        const title = lines[0]?.replace(/^#+\s*/, "").replace(/\*\*/g,"");
        const body = lines.slice(1).join("\n").replace(/\*\*/g,"").replace(/\*/g,"");

        return (
          <div key={i} className="result-card">
            {i === 0 ? (
              <>
                <div className="result-section-title">Generated {type}</div>
                <div className="result-name">{title}</div>
                {body && <div className="result-text" style={{marginTop:8}}>{body}</div>}
              </>
            ) : (
              <>
                <div className="result-section-title">{title}</div>
                {body.includes("**") || body.length < 200 ? (
                  <StatSection body={body} title={title} />
                ) : (
                  <div className="result-text">{body}</div>
                )}
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

function StatSection({ body, title }) {
  const lower = title.toLowerCase();
  if (lower.includes("stat") || lower.includes("rank") || lower.includes("level")) {
    const lines = body.split("\n").filter(l => l.includes(":"));
    return (
      <div>
        {lines.map((line, i) => {
          const [label, val] = line.split(":").map(s => s.trim());
          const num = parseInt(val);
          const isNum = !isNaN(num) && num <= 100;
          return isNum ? (
            <div key={i} className="stat-bar-wrap">
              <div className="stat-bar-label"><span>{label}</span><span>{val}</span></div>
              <div className="stat-bar">
                <div className="stat-bar-fill" style={{width:`${Math.min(num,100)}%`, background:num>80?"var(--crimson)":num>60?"var(--gold)":"var(--cyan)"}} />
              </div>
            </div>
          ) : (
            <div key={i} style={{fontSize:12, color:"var(--text-secondary)", marginBottom:4}}>
              <span style={{color:"var(--text-muted)"}}>{label}: </span>{val}
            </div>
          );
        })}
      </div>
    );
  }
  if (lower.includes("abilit") || lower.includes("technique") || lower.includes("power")) {
    const items = body.split("\n").filter(l => l.trim().startsWith("-")).map(l => l.replace(/^-\s*/,""));
    return (
      <div>{items.map((a,i) => <span key={i} className="ability-chip">⚡ {a}</span>)}</div>
    );
  }
  if (lower.includes("quote")) {
    return <div className="quote-block">"{body.replace(/^-\s*"?|"?\s*$/g,"")}"</div>;
  }
  return <div className="result-text">{body}</div>;
}

// ─── TIMELINE PAGE ───────────────────────────────────────────────────────────
function TimelinePage() {
  const [events] = useState(TIMELINE_EVENTS);
  return (
    <div>
      <div className="section-header">
        <div className="section-tag">✦ WORLD CHRONICLE</div>
        <div className="section-title">The <span className="accent">Timeline</span></div>
        <div className="section-sub">Every era, conflict, and turning point in your world's history.</div>
      </div>
      <div className="timeline-wrap">
        {events.map((ev, i) => (
          <div key={i} className="timeline-event" style={{animationDelay:`${i*0.1}s`}}>
            {i < events.length-1 && <div className="timeline-line" />}
            <div className="timeline-dot">{ev.emoji}</div>
            <div className="timeline-content">
              <div className="timeline-era">{ev.era}</div>
              <div className="timeline-event-name">{ev.name}</div>
              <div className="timeline-desc">{ev.desc}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{background:"var(--glass)", border:"1px dashed rgba(0,212,255,0.2)", borderRadius:12, padding:20, textAlign:"center", cursor:"pointer"}}
        onClick={() => {}}>
        <div style={{fontSize:24, marginBottom:8}}>+</div>
        <div style={{fontFamily:"var(--font-tech)", fontSize:11, letterSpacing:2, color:"var(--text-muted)"}}>ADD TIMELINE EVENT</div>
      </div>
    </div>
  );
}

// ─── LORE ENGINE ─────────────────────────────────────────────────────────────
function LoreEngine() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [history, setHistory] = useState([
    { q:"What is the origin of the Void Covenant?", a:"The Void Covenant was formed 847 years ago by thirteen exiled warriors who refused to die in the God Wars. They sealed their souls into obsidian contracts, trading mortality for power." },
    { q:"How does blood alchemy work in this world?", a:"Blood Alchemy draws on the divine remnants within mortal bloodlines. Practitioners unlock ancestral memory by fracturing their own spiritual core — a painful but exponentially powerful technique." },
  ]);

  const askLore = async () => {
    if(!query.trim()) return;
    setLoading(true);
    const q = query;
    setQuery("");
    try {
      const context = history.slice(0,3).map(h=>`Q: ${h.q}\nA: ${h.a}`).join("\n\n");
      const prompt = `World lore context:\n${context}\n\nNew question: ${q}`;
      const system = "You are the Lore Memory Engine for an anime universe. Answer questions about the world's history, characters, power systems, and lore in an atmospheric, dramatic way. Keep answers 2-4 sentences. Be consistent with any established lore context given.";
      const ans = await callClaude(prompt, system);
      setHistory(prev => [{q, a:ans}, ...prev]);
      setAnswer(ans);
    } catch(e) {
      setAnswer("⚠ Lore engine temporarily offline.");
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="section-header">
        <div className="section-tag">✦ AI MEMORY SYSTEM</div>
        <div className="section-title">The Lore <span className="accent">Engine</span></div>
        <div className="section-sub">Ask anything about your world. The AI remembers your history, characters, and power rules.</div>
      </div>
      <div style={{background:"var(--glass)", border:"1px solid var(--border)", borderRadius:16, padding:20, marginBottom:20, backdropFilter:"blur(10px)"}}>
        <div className="form-label">Ask The Lore Engine</div>
        <div style={{display:"flex", gap:10, marginTop:6}}>
          <input className="form-input" placeholder="What happened during the God Wars? Who founded the Storm Syndicate?..."
            value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key==="Enter" && askLore()} style={{flex:1}} />
          <button className="btn-generate" onClick={askLore} disabled={loading}
            style={{width:120, marginTop:0, padding:"10px 16px"}}>
            {loading ? "..." : "ASK"}
          </button>
        </div>
      </div>
      <div className="entity-list">
        {history.map((h,i) => (
          <div key={i} className="entity-item" style={{flexDirection:"column", alignItems:"flex-start", cursor:"default", animationDelay:`${i*0.05}s`}}>
            <div style={{fontFamily:"var(--font-tech)", fontSize:10, color:"var(--cyan)", letterSpacing:1, marginBottom:6}}>✦ QUERY</div>
            <div style={{fontFamily:"var(--font-display)", fontSize:13, marginBottom:8}}>{h.q}</div>
            <div style={{fontSize:13, color:"var(--text-secondary)", lineHeight:1.7, borderLeft:"2px solid var(--violet)", paddingLeft:12}}>{h.a}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── COMMUNITY HUB ───────────────────────────────────────────────────────────
function CommunityHub() {
  const [liked, setLiked] = useState(new Set());
  const toggle = (id) => setLiked(prev => { const n = new Set(prev); n.has(id)?n.delete(id):n.add(id); return n; });

  return (
    <div>
      <div className="section-header">
        <div className="section-tag">✦ PUBLIC WORLDS</div>
        <div className="section-title">Community <span className="accent">Universes</span></div>
        <div className="section-sub">Explore, fork, and remix worlds created by the community.</div>
      </div>
      <div style={{display:"flex", gap:10, marginBottom:20}}>
        {["ALL","TRENDING","NEW","MOST FORKED"].map(f => (
          <div key={f} className="tag" style={{padding:"6px 14px"}}>{f}</div>
        ))}
      </div>
      <div className="community-grid">
        {MOCK_WORLDS.map((w,i) => (
          <div key={w.id} className="world-card" style={{animationDelay:`${i*0.07}s`}}>
            <div className="world-banner" style={{background:w.color}}>{w.emoji}</div>
            <div className="world-body">
              <div className="world-name">{w.name}</div>
              <div className="world-author">by {w.author}</div>
              <div className="world-tags">{w.tags.map(t => <div key={t} className="world-tag">{t}</div>)}</div>
              <div className="world-actions">
                <div className="world-action" onClick={() => toggle(w.id)} style={{cursor:"pointer", color: liked.has(w.id)?"var(--crimson)":"var(--text-muted)"}}>
                  {liked.has(w.id)?"❤":"♡"} {w.likes + (liked.has(w.id)?1:0)}
                </div>
                <div className="world-action">⑂ {w.forks}</div>
                <div className="world-action" style={{marginLeft:"auto", cursor:"pointer", color:"var(--cyan)"}}>FORK →</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── STUDIO CONFIGS ──────────────────────────────────────────────────────────
const STUDIO_CONFIGS = {
  character: {
    icon:"⚔️", type:"Character", placeholder:"Describe your character's unique trait, conflict, or story...",
    prompt:"Create a detailed anime character profile.",
    groups:[
      {key:"archetype", label:"Archetype", options:ARCHETYPES.slice(0,6), color:"crimson"},
      {key:"power", label:"Power Type", options:POWER_TYPES.slice(0,6), color:""},
      {key:"alignment", label:"Alignment", options:["Chaotic Good","Lawful Evil","True Neutral","Lawful Good","Chaotic Evil"], color:"violet"},
      {key:"rank", label:"Power Rank", options:["F-Rank","C-Rank","B-Rank","A-Rank","S-Rank","SS-Rank","DIVINE"], color:"gold"},
    ]
  },
  clan: {
    icon:"🩸", type:"Clan", placeholder:"Describe the clan's origin, unique curse, or legendary event...",
    prompt:"Create a detailed anime clan with bloodline abilities and political structure.",
    groups:[
      {key:"archetype", label:"Clan Archetype", options:CLAN_ARCHETYPES.slice(0,6), color:"crimson"},
      {key:"power", label:"Bloodline Power", options:POWER_TYPES.slice(0,6)},
      {key:"status", label:"Current Status", options:["Dominant","Declining","Exiled","Extinct","Rising","Hidden","Corrupted"], color:"gold"},
      {key:"alignment", label:"Political Stance", options:["Isolationist","Expansionist","Neutral","Warmonger","Diplomatic","Chaotic"], color:"violet"},
    ]
  },
  power: {
    icon:"⚡", type:"Power System", placeholder:"Describe the core concept or limitation of this power...",
    prompt:"Design a complete anime power system with rankings, techniques, and limitations.",
    groups:[
      {key:"system", label:"Energy System", options:POWER_SYSTEMS.slice(0,6)},
      {key:"style", label:"Combat Style", options:["Close Range","Long Range","Support","Summoning","Transformation","Passive","Continuous"], color:"crimson"},
      {key:"risk", label:"Risk Level", options:["Safe","Moderate","Dangerous","Crippling","Lethal","Soul-Destroying"], color:"gold"},
      {key:"rarity", label:"Rarity Tier", options:["Common","Uncommon","Rare","Legendary","Mythic","Divine","Forbidden"], color:"violet"},
    ]
  },
  kingdom: {
    icon:"🏰", type:"Kingdom", placeholder:"Describe the kingdom's founding myth or greatest conflict...",
    prompt:"Build a detailed anime kingdom with geography, military, religion, and political structure.",
    groups:[
      {key:"biome", label:"Geography", options:["Mountain Empire","Desert Caliphate","Ocean Kingdom","Forest Realm","Frozen North","Underground City","Floating Islands","Volcanic Domain"], color:""},
      {key:"gov", label:"Government", options:["Monarchy","Theocracy","Military Junta","Oligarchy","Democracy","Clan Council","Divine Rule"], color:"gold"},
      {key:"power", label:"Military Strength", options:["Weak","Moderate","Strong","Superpower","Invincible"], color:"crimson"},
      {key:"faith", label:"Religion", options:["Ancestor Worship","God-King Cult","Void Faith","Nature Covenant","War Doctrine","Atheist","Multifaith"], color:"violet"},
    ]
  },
  arc: {
    icon:"📖", type:"Story Arc", placeholder:"Describe the protagonist's personal stake or what they stand to lose...",
    prompt:"Craft a complete anime story arc with dramatic beats, twists, and emotional climaxes.",
    groups:[
      {key:"type", label:"Arc Type", options:ARC_TYPES.slice(0,6), color:"crimson"},
      {key:"tone", label:"Tone", options:["Dark & Gritty","Epic & Grand","Tragic","Hopeful","Morally Grey","Chaotic"], color:"violet"},
      {key:"scale", label:"Scale", options:["Personal","City-Wide","National","Continental","World-Ending","Cosmic"], color:"gold"},
      {key:"theme", label:"Core Theme", options:["Power vs Humanity","Destiny vs Choice","Revenge","Sacrifice","Redemption","Identity","Survival"], color:""},
    ]
  },
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");

  const renderPage = () => {
    if(page === "dashboard") return <Dashboard setPage={setPage} />;
    if(STUDIO_CONFIGS[page]) return <GeneratorStudio config={STUDIO_CONFIGS[page]} />;
    if(page === "timeline") return <TimelinePage />;
    if(page === "community") return <CommunityHub />;
    if(page === "lore") return <LoreEngine />;
    return <Dashboard setPage={setPage} />;
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="app-shell">
        <Background />
        <Sidebar active={page} setActive={setPage} />
        <div className="main">
          <Topbar page={page} />
          <div className="page-content">
            {renderPage()}
          </div>
        </div>
      </div>
    </>
  );
}
