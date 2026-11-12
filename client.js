window.__ModuleLoader__.load({
  id: '@local/dsh-push-deploy',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    let createPortal = null
    try {
      const ReactDOM = require('react-dom')
      if (ReactDOM && typeof ReactDOM.createPortal === 'function') createPortal = ReactDOM.createPortal
    } catch {}
    const { useCallback, useEffect, useRef, useState } = React

    const API = '/push-deploy'
    const PACKAGE_NAME = '@local/dsh-push-deploy'
    const STORAGE_KEY = 'dsh-push-deploy:workspace'
    const STYLE_ID = 'dsh-push-deploy-style'
    const ACTION_LABELS = {
      commit: '提交',
      push: '推送',
      deploy: '部署',
      both: '推送并部署',
      test: '部署连接测试',
    }
    const BUSY_LABELS = {
      save: '正在保存设置…',
      commit: '正在提交…',
      push: '正在推送…',
      deploy: '正在部署…',
      both: '正在推送并部署…',
      test: '正在测试 SSH…',
    }
    const TASK_BADGE_LABELS = {
      commit: { running: '提交中', done: '提交完成', error: '提交失败' },
      push: { running: '推送中', done: '推送完成', error: '推送失败' },
      deploy: { running: '部署中', done: '部署完成', error: '部署失败' },
      both: { running: '推送部署中', done: '推送部署完成', error: '推送部署失败' },
    }

    const CSS = `
.pd-root { display:flex; flex-direction:column; gap:16px; width:100%; max-width:1120px; color:var(--dsw-alias-label-primary); font-size:13px; line-height:1.55; }
.pd-root-embedded { max-width:100%; }
.pd-detail-section { display:flex; flex-direction:column; gap:12px; }
.pd-detail-head { display:flex; flex-direction:column; gap:2px; }
.pd-detail-title { margin:0; font-size:14px; font-weight:500; line-height:20px; }
.pd-detail-sub { margin:0; font-size:12px; line-height:18px; color:var(--dsw-alias-label-secondary); }
.pd-head { display:flex; flex-direction:column; gap:3px; }
.pd-title { margin:0; font-size:18px; font-weight:600; letter-spacing:-0.01em; }
.pd-sub { margin:0; font-size:12px; color:var(--dsw-alias-label-secondary); }
.pd-title-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.pd-head-ws { max-width:360px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; padding:2px 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; color:var(--dsw-alias-label-secondary); font-size:11px; }
.pd-section { display:flex; flex-direction:column; gap:12px; min-width:0; }
.pd-section + .pd-section { padding-top:16px; border-top:1px solid var(--dsw-alias-border-l1); }
.pd-section-head { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.pd-section-titlewrap { display:flex; flex-direction:column; gap:2px; min-width:0; }
.pd-section-title { margin:0; font-size:15px; font-weight:600; line-height:22px; }
.pd-section-sub { margin:0; font-size:12px; line-height:18px; color:var(--dsw-alias-label-secondary); }
.pd-toolbar { display:flex; align-items:center; gap:8px; flex:1 1 320px; min-width:0; justify-content:flex-end; }
.pd-toolbar .pd-select { flex:1 1 260px; max-width:420px; width:auto; min-width:0; }
.pd-ws-path { font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:11px; color:var(--dsw-alias-label-secondary); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.pd-statusline { display:flex; flex-wrap:wrap; gap:8px; }
.pd-statusitem { display:flex; flex-direction:column; gap:1px; flex:1 1 180px; min-width:0; padding:7px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; text-align:left; cursor:pointer; }
.pd-statusitem:hover { border-color:var(--dsw-alias-brand-primary); }
.pd-statusitem[data-ok="false"] .pd-statusvalue { color:var(--dsw-alias-label-secondary); }
.pd-statuslabel { font-size:10px; font-weight:600; letter-spacing:.04em; color:var(--dsw-alias-label-secondary); text-transform:uppercase; }
.pd-statusvalue { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:11px; }
.pd-tabs { display:flex; gap:3px; padding:3px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); width:max-content; max-width:100%; overflow-x:auto; }
.pd-tab { box-sizing:border-box; display:inline-flex; align-items:center; gap:6px; padding:6px 14px; border:1px solid transparent; border-radius:7px; background:transparent; color:var(--dsw-alias-label-secondary); font:inherit; font-size:12px; font-weight:500; cursor:pointer; white-space:nowrap; }
.pd-tab:hover { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-2); }
.pd-tab.pd-tab-active { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); border-color:var(--dsw-alias-border-l1); }
.pd-tab-dot { width:6px; height:6px; flex:none; border-radius:50%; background:var(--dsw-alias-state-success-primary); }
.pd-tabpanel { display:flex; flex-direction:column; gap:12px; min-width:0; }
.pd-tab-grid { display:grid; grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr); gap:12px; align-items:start; }
.pd-card { display:flex; flex-direction:column; gap:10px; min-width:0; padding:13px 14px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); }
.pd-card-head { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; }
.pd-card-title { margin:0; font-size:14px; font-weight:600; }
.pd-card-heading { display:flex; align-items:flex-start; gap:8px; min-width:0; }
.pd-card-titlewrap { display:flex; flex-direction:column; gap:2px; min-width:0; }
.pd-card-sub { margin:0; font-size:11px; color:var(--dsw-alias-label-secondary); }
.pd-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0; }
.pd-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; min-width:0; }
.pd-grid-server { display:grid; grid-template-columns:minmax(0,2fr) minmax(90px,.7fr) minmax(0,1.2fr); gap:12px; min-width:0; }
.pd-field { display:flex; flex-direction:column; gap:5px; min-width:0; }
.pd-label { font-size:12px; font-weight:500; color:var(--dsw-alias-label-secondary); }
.pd-hint { font-size:11px; line-height:1.45; color:var(--dsw-alias-label-secondary); opacity:.85; }
.pd-field-invalid .pd-label { color:var(--dsw-alias-state-error-primary); }
.pd-field-error { font-size:11px; line-height:1.45; color:var(--dsw-alias-state-error-primary); }
.pd-input { box-sizing:border-box; width:100%; min-height:32px; padding:6px 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font:inherit; font-size:13px; outline:none; transition:border-color .15s ease, box-shadow .15s ease; }
.pd-input:focus { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 1px var(--dsw-alias-brand-primary); }
.pd-input:disabled { opacity:.6; cursor:not-allowed; }
.pd-input::placeholder { color:var(--dsw-alias-label-secondary); opacity:.6; }
.pd-input[aria-invalid="true"] { border-color:var(--dsw-alias-state-error-primary); box-shadow:0 0 0 1px var(--dsw-alias-state-error-primary); }
textarea.pd-input { min-height:64px; resize:vertical; font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:12px; line-height:1.5; }
.pd-select { max-width:640px; }
.pd-grow { flex:1 1 auto; min-width:0; width:auto; }
.pd-mono { font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; }
.pd-span-2 { grid-column:1 / -1; }
.pd-path { overflow-wrap:anywhere; }
.pd-check { display:inline-flex; align-items:center; gap:8px; font-size:12px; color:var(--dsw-alias-label-secondary); cursor:pointer; }
.pd-check input { width:14px; height:14px; margin:0; accent-color:var(--dsw-alias-brand-primary); }
.pd-check:has(input:disabled) { opacity:.6; cursor:not-allowed; }
.pd-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; height:30px; padding:0 12px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; cursor:pointer; transition:border-color .15s ease, opacity .15s ease; white-space:nowrap; }
.pd-btn:hover:not(:disabled) { border-color:var(--dsw-alias-border-l2); }
.pd-btn:disabled { opacity:.5; cursor:not-allowed; }
.pd-btn.pd-btn-small { height:26px; padding:0 9px; font-size:11px; }
.pd-btn-primary { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-label-primary); font-weight:600; }
.pd-btn-primary:hover:not(:disabled) { border-color:var(--dsw-alias-brand-primary); opacity:.88; }
.pd-btn-danger { border-color:var(--dsw-alias-state-error-primary); color:var(--dsw-alias-state-error-primary); }
.pd-btn-danger:hover:not(:disabled) { border-color:var(--dsw-alias-state-error-primary); opacity:.85; }
.pd-btn:focus-visible, .pd-tab:focus-visible, .pd-statusitem:focus-visible, .pd-input:focus-visible, .pd-side-btn:focus-visible, .pd-task-badge:focus-visible, .pd-side-ws:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
.pd-badge { display:inline-flex; align-items:center; padding:2px 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; font-size:11px; color:var(--dsw-alias-label-secondary); white-space:nowrap; }
.pd-badge-ok { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); }
.pd-badge-warn { color:var(--dsw-alias-state-warn-primary); border-color:var(--dsw-alias-state-warn-primary); }
.pd-badge-idle { color:var(--dsw-alias-state-idle-primary); border-color:var(--dsw-alias-state-idle-primary); }
.pd-alert { padding:8px 12px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; font-size:12px; overflow-wrap:anywhere; }
.pd-alert-error { color:var(--dsw-alias-state-error-primary); border-color:var(--dsw-alias-state-error-primary); background:var(--dsw-alias-bg-layer-1); }
.pd-alert-ok { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); background:var(--dsw-alias-bg-layer-1); }
.pd-alert-warn { color:var(--dsw-alias-state-warn-primary); border-color:var(--dsw-alias-state-warn-primary); background:var(--dsw-alias-bg-layer-1); }
.pd-note { margin:0; font-size:11px; color:var(--dsw-alias-label-secondary); }
.pd-cred-compact { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; padding:8px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); }
.pd-cred-line { flex:1 1 180px; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:12px; }
.pd-advanced { border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); }
.pd-advanced > summary { display:flex; align-items:center; gap:8px; padding:8px 10px; cursor:pointer; list-style:none; font-size:12px; color:var(--dsw-alias-label-secondary); }
.pd-advanced > summary::-webkit-details-marker { display:none; }
.pd-advanced > summary::before { content:'▸'; color:var(--dsw-alias-label-secondary); }
.pd-advanced[open] > summary::before { content:'▾'; }
.pd-advanced-body { display:flex; flex-direction:column; gap:10px; padding:10px; border-top:1px solid var(--dsw-alias-border-l1); }
.pd-model-card { gap:9px; }
.pd-model-row { display:flex; align-items:flex-end; gap:10px; flex-wrap:wrap; }
.pd-model-row .pd-field { flex:1 1 180px; min-width:0; }
.pd-model-row .pd-field:nth-of-type(2) { flex:1 1 220px; }
.pd-model-row .pd-btn { flex:none; }
.pd-model-note { margin:0; font-size:11px; color:var(--dsw-alias-label-secondary); }
.pd-model-warn { color:var(--dsw-alias-state-warn-primary); }
.pd-log-card { gap:8px; }
.pd-log { margin:0; max-height:260px; overflow:auto; padding:9px 11px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:11px; line-height:1.55; white-space:pre-wrap; overflow-wrap:anywhere; }
.pd-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:26px 16px; border:1px dashed var(--dsw-alias-border-l1); border-radius:10px; color:var(--dsw-alias-label-secondary); font-size:12px; text-align:center; }
.pd-spinner { width:14px; height:14px; flex:none; border-radius:50%; border:2px solid var(--dsw-alias-border-l2); border-top-color:var(--dsw-alias-brand-primary); animation:pd-spin .8s linear infinite; }
@keyframes pd-spin { to { transform:rotate(360deg); } }
.pd-savebar { position:sticky; bottom:0; z-index:6; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-top:2px; padding:10px 12px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); box-shadow:0 -8px 24px rgba(0,0,0,.12); }
.pd-savebar-state { display:flex; align-items:center; gap:8px; min-width:0; font-size:12px; color:var(--dsw-alias-label-secondary); }
.pd-savebar-dirty { color:var(--dsw-alias-state-warn-primary); font-weight:500; }
.pd-savebar-actions { display:flex; align-items:center; gap:8px; }
.pd-header-actions { display:flex; align-items:center; gap:6px; position:relative; flex:none; }
.pd-side-btn { display:inline-flex; align-items:center; justify-content:center; gap:4px; height:26px; padding:0 7px; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; font-size:11px; line-height:1; white-space:nowrap; cursor:pointer; }
.pd-side-btn:hover:not(:disabled) { border-color:var(--dsw-alias-brand-primary); background:var(--dsw-alias-bg-layer-2); }
.pd-side-btn:disabled { opacity:.45; cursor:not-allowed; }
.pd-side-btn.pd-side-active { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); }
.pd-side-btn-label { white-space:nowrap; }
.pd-task-badge { display:inline-flex; align-items:center; gap:5px; height:26px; padding:0 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-secondary); font:inherit; font-size:11px; white-space:nowrap; cursor:pointer; }
.pd-task-badge:hover { border-color:var(--dsw-alias-brand-primary); }
.pd-task-running { color:var(--dsw-alias-state-warn-primary); border-color:var(--dsw-alias-state-warn-primary); }
.pd-task-done { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); }
.pd-task-error { color:var(--dsw-alias-state-error-primary); border-color:var(--dsw-alias-state-error-primary); }
.pd-task-pop.pd-task-running, .pd-task-pop.pd-task-done, .pd-task-pop.pd-task-error { color:var(--dsw-alias-label-primary); }
.pd-task-dot { width:6px; height:6px; flex:none; border-radius:50%; background:currentColor; }
.pd-task-running .pd-task-dot { animation:pd-task-pulse 1.2s ease-in-out infinite; }
.pd-task-text { white-space:nowrap; }
@keyframes pd-task-pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:.35; transform:scale(.75); } }
.pd-task-pop { display:flex; flex-direction:column; overflow:hidden; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); box-shadow:0 14px 38px rgba(0,0,0,.28); }
.pd-task-heading { display:flex; align-items:center; gap:7px; min-width:0; }
.pd-task-headright { display:flex; align-items:center; gap:7px; flex:none; }
.pd-side-head { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 12px; border-bottom:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); }
.pd-side-title { font-size:13px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.pd-side-close { padding:0 4px; border:0; border-radius:4px; background:transparent; color:var(--dsw-alias-label-secondary); font-size:18px; line-height:22px; cursor:pointer; }
.pd-side-close:hover { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.pd-side-body { display:flex; flex-direction:column; gap:8px; padding:10px 12px; overflow:auto; min-height:0; }
.pd-side-note { margin:0; font-size:11px; color:var(--dsw-alias-label-secondary); }
.pd-side-msg { padding:7px 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-secondary); font-size:11px; }
.pd-side-msg-error { color:var(--dsw-alias-state-error-primary); border-color:var(--dsw-alias-state-error-primary); }
.pd-side-msg-ok { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); }
.pd-side-list { display:flex; flex-direction:column; gap:6px; }
.pd-side-ws { display:flex; flex-direction:column; gap:2px; width:100%; box-sizing:border-box; padding:8px 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; text-align:left; cursor:pointer; }
.pd-side-ws:hover:not(:disabled) { border-color:var(--dsw-alias-brand-primary); }
.pd-side-ws:disabled { opacity:.5; cursor:not-allowed; }
.pd-side-ws-title { font-size:12px; font-weight:600; }
.pd-side-ws-path { font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:10px; color:var(--dsw-alias-label-secondary); word-break:break-all; }
.pd-side-ws-meta { font-size:10px; color:var(--dsw-alias-label-secondary); word-break:break-all; }
.pd-side-target { display:flex; flex-direction:column; gap:2px; padding:8px 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-layer-1); }
.pd-side-log { margin:0; max-height:240px; overflow:auto; padding:8px 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:11px; line-height:1.5; white-space:pre-wrap; overflow-wrap:anywhere; }
.pd-side-foot { display:flex; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:8px; padding:8px 12px; border-top:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); }
@media (max-width:880px) { .pd-tab-grid { grid-template-columns:1fr; } }
@media (max-width:720px) { .pd-side-btn-label, .pd-task-text { display:none; } .pd-side-btn { width:26px; padding:0; } .pd-statusitem { flex:1 1 140px; } }
@media (max-width:640px) { .pd-grid, .pd-grid-server { grid-template-columns:1fr; } .pd-toolbar { justify-content:flex-start; } .pd-toolbar .pd-select { max-width:none; flex:1 1 100%; } .pd-savebar-actions { width:100%; justify-content:flex-end; } .pd-model-row .pd-btn { width:100%; } }
@media (prefers-reduced-motion:reduce) { .pd-task-running .pd-task-dot, .pd-spinner { animation:none; } }
`

    function ensureStyles() {
      if (typeof document === 'undefined') return
      if (document.getElementById(STYLE_ID)) return
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = CSS
      document.head.appendChild(style)
    }

    function readSavedId() {
      try {
        return window.localStorage.getItem(STORAGE_KEY) || ''
      } catch {
        return ''
      }
    }

    function saveSelectedId(id) {
      try {
        window.localStorage.setItem(STORAGE_KEY, id)
      } catch {}
    }

    function isAutoCommitMessage(value) {
      return /^chore: (?:更新|同步) .+ \d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(String(value || '').trim())
    }

    async function request(method, subpath, body) {
      const response = await fetch(`${API}${subpath}`, {
        method,
        cache: 'no-store',
        headers: body === undefined ? undefined : { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
      const text = await response.text()
      let data
      try {
        data = text ? JSON.parse(text) : {}
      } catch {
        throw new Error(text || `HTTP ${response.status}`)
      }
      if (!data || typeof data !== 'object') throw new Error('服务器响应格式无效')
      if (!response.ok) throw new Error(data.error || `HTTP ${response.status}`)
      if (data.ok === false && !Array.isArray(data.steps) && !Array.isArray(data.results)) {
        throw new Error(data.error || '请求失败')
      }
      return data
    }

    function normalizeModel(raw) {
      const value = raw && typeof raw === 'object' ? raw : {}
      return {
        provider: typeof value.provider === 'string' ? value.provider : '',
        model: typeof value.model === 'string' ? value.model : '',
        reasoningEffort: typeof value.reasoningEffort === 'string' ? value.reasoningEffort : '',
      }
    }

    function validateDraft(draft) {
      const errors = {}
      const value = draft && typeof draft === 'object' ? draft : {}

      const remote = String(value.remote || '').trim()
      if (remote && (remote.startsWith('-') || /[\s\u0000-\u001f]/.test(remote))) {
        errors.remote = '远程仓库名称或 URL 无效'
      }

      const branch = String(value.branch || '').trim()
      if (branch) {
        const invalid = branch.startsWith('-')
          || branch.startsWith('/')
          || branch.endsWith('/')
          || branch.endsWith('.')
          || /[\s\u0000-\u001f]/.test(branch)
          || branch.indexOf('..') >= 0
          || /[~^:?*\[\\]/.test(branch)
        if (invalid) errors.branch = '分支名称无效'
      }

      const host = String(value.deployHost || '').trim()
      if (host) {
        const bracketed = /^\[[0-9A-Fa-f:.]+\]$/.test(host)
        if (!bracketed && !/^[A-Za-z0-9._-]+$/.test(host)) {
          errors.deployHost = '服务器地址格式无效（IPv6 请用 [地址]）'
        }
      }

      const user = String(value.deployUser || '').trim()
      if (user && !/^[A-Za-z0-9._-]+$/.test(user)) {
        errors.deployUser = '用户名只能包含字母、数字、点、下划线、短横线'
      }

      const rawPort = value.deployPort
      if (rawPort !== '' && rawPort !== null && rawPort !== undefined) {
        const port = Number(rawPort)
        if (!Number.isInteger(port) || port < 1 || port > 65535) {
          errors.deployPort = '端口必须是 1-65535 的整数'
        }
      }

      const dir = String(value.deployDir || '').trim()
      if (dir) {
        if (dir.charAt(0) !== '/') {
          errors.deployDir = '必须是绝对路径'
        } else if (dir.split('/').indexOf('..') >= 0) {
          errors.deployDir = '不能包含 ..'
        } else {
          const normalized = dir.replace(/\/+/g, '/').replace(/\/$/, '')
          if (!normalized || normalized === '.') errors.deployDir = '不能部署到根目录'
        }
      }

      const identity = String(value.identityFile || '').trim()
      if (identity && /[\u0000-\u001f]/.test(identity)) errors.identityFile = '路径包含不可见字符'

      return { errors, count: Object.keys(errors).length }
    }

    function Field(props) {
      const className = 'pd-field' + (props.error ? ' pd-field-invalid' : '')
      return h('label', { className },
        h('span', { className: 'pd-label' }, props.label),
        props.children,
        props.error
          ? h('span', { className: 'pd-field-error', role: 'alert' }, props.error)
          : (props.hint ? h('span', { className: 'pd-hint' }, props.hint) : null),
      )
    }

    function TextInput({ value, onChange, className = '', ...rest }) {
      return h('input', {
        ...rest,
        className: 'pd-input ' + className.trim(),
        value: value === undefined || value === null ? '' : String(value),
        onChange: (event) => onChange(event.target.value),
      })
    }

    function TextArea({ value, onChange, className = '', ...rest }) {
      return h('textarea', {
        ...rest,
        className: 'pd-input ' + className.trim(),
        value: value === undefined || value === null ? '' : String(value),
        onChange: (event) => onChange(event.target.value),
      })
    }

    function Checkbox({ checked, onChange, disabled = false, children }) {
      return h('label', { className: 'pd-check' },
        h('input', {
          type: 'checkbox',
          checked: Boolean(checked),
          disabled,
          onChange: (event) => onChange(event.target.checked),
        }),
        h('span', null, children),
      )
    }

    function Badge({ kind, children }) {
      return h('span', { className: 'pd-badge pd-badge-' + kind }, children)
    }

    function SectionHead(props) {
      return h('div', { className: 'pd-section-head' },
        h('div', { className: 'pd-section-titlewrap' },
          h('h2', { className: 'pd-section-title' }, props.title),
          props.sub ? h('p', { className: 'pd-section-sub' }, props.sub) : null,
        ),
        props.right || null,
      )
    }

    function StatusLine(props) {
      return h('div', { className: 'pd-statusline', role: 'group', 'aria-label': '当前配置状态' },
        props.items.map((item) => h('button', {
          key: item.key,
          type: 'button',
          className: 'pd-statusitem',
          'data-ok': item.ok ? 'true' : 'false',
          title: item.title || item.value,
          'aria-label': item.label + '：' + item.value,
          onClick: item.onClick,
        },
          h('span', { className: 'pd-statuslabel' }, item.label),
          h('span', { className: 'pd-statusvalue' }, item.value),
        )),
      )
    }

    function SettingsTabs(props) {
      const tabs = props.tabs
      const onKeyDown = (event) => {
        const keys = tabs.map((tab) => tab.id)
        const index = keys.indexOf(props.active)
        let next = -1
        if (event.key === 'ArrowRight') next = (index + 1) % keys.length
        else if (event.key === 'ArrowLeft') next = (index - 1 + keys.length) % keys.length
        else if (event.key === 'Home') next = 0
        else if (event.key === 'End') next = keys.length - 1
        if (next < 0) return
        event.preventDefault()
        props.onChange(keys[next])
        const target = event.currentTarget.querySelector('[data-tab-id="' + keys[next] + '"]')
        if (target && typeof target.focus === 'function') target.focus()
      }
      return h('div', { className: 'pd-tabs', role: 'tablist', 'aria-label': '设置分类', onKeyDown },
        tabs.map((tab) => h('button', {
          key: tab.id,
          type: 'button',
          role: 'tab',
          id: 'pd-tab-' + tab.id,
          'data-tab-id': tab.id,
          'aria-selected': props.active === tab.id ? 'true' : 'false',
          'aria-controls': 'pd-panel-' + tab.id,
          tabIndex: props.active === tab.id ? 0 : -1,
          className: 'pd-tab' + (props.active === tab.id ? ' pd-tab-active' : ''),
          onClick: () => props.onChange(tab.id),
        },
          tab.icon ? h(tab.icon) : null,
          h('span', null, tab.label),
          tab.dot ? h('span', { className: 'pd-tab-dot', title: tab.dotTitle || '' }) : null,
        )),
      )
    }

    function GitPushCard(props) {
      const draft = props.draft
      const disabled = props.disabled
      const branchInfo = props.branchInfo
      const commitAi = props.commitAi
      const branchHint = branchInfo.loading
        ? '正在读取本地分支…'
        : branchInfo.error
          ? '读取失败：' + branchInfo.error + '；可直接输入分支名'
          : '可选择本地分支，也可直接输入；留空使用当前分支'
      const commitBaseHint = commitAi.loading
        ? '正在生成提交信息…'
        : commitAi.model
          ? '已用 ' + commitAi.model + ' 生成，可修改'
          : commitAi.error
            ? '生成失败：' + commitAi.error
            : props.legacyMessage
              ? '当前是旧版自动占位文案，推送时会被忽略并重新生成'
              : '留空时，推送会用全局 AI 模型自动生成提交信息'
      const commitHint = String(draft.commitMessage || '').length > 500
        ? commitBaseHint + '；超过 500 字符，保存时会被截断'
        : commitBaseHint
      return h('div', { className: 'pd-card' },
        h('div', { className: 'pd-card-head' },
          h('div', { className: 'pd-card-heading' },
            h('div', { className: 'pd-card-titlewrap' },
              h('h3', { className: 'pd-card-title' }, 'Git 推送'),
              h('p', { className: 'pd-card-sub' }, '远程仓库、分支与提交信息'),
            ),
          ),
        ),
        h('div', { className: 'pd-grid' },
          h(Field, { label: '远程仓库', hint: 'git remote 名称或 URL', error: props.errors.remote },
            h(TextInput, {
              value: draft.remote,
              disabled,
              className: 'pd-mono',
              placeholder: 'origin',
              onBlur: () => props.onBlur('remote'),
              onChange: (value) => props.onUpdate('remote', value),
              'aria-invalid': props.errors.remote ? 'true' : undefined,
            }),
          ),
          h(Field, { label: '分支', hint: branchHint, error: props.errors.branch },
            h('div', { className: 'pd-row' },
              h('input', {
                className: 'pd-input pd-mono pd-grow',
                list: 'pd-branch-options',
                value: draft.branch || '',
                disabled: disabled || branchInfo.loading,
                placeholder: branchInfo.current ? '当前分支（' + branchInfo.current + '）' : '当前分支（自动）',
                onChange: (event) => props.onUpdate('branch', event.target.value),
                onBlur: () => props.onBlur('branch'),
                'aria-invalid': props.errors.branch ? 'true' : undefined,
              }),
              h('datalist', { id: 'pd-branch-options' },
                branchInfo.branches.map((name) => h('option', { key: name, value: name })),
              ),
              h('button', {
                type: 'button',
                className: 'pd-btn pd-btn-small',
                disabled: disabled || branchInfo.loading,
                onClick: () => props.onRefreshBranches(),
              }, branchInfo.loading ? '读取中…' : '刷新'),
            ),
          ),
        ),
        h(Field, { label: '提交信息', hint: commitHint, error: props.errors.commitMessage },
          h('div', { className: 'pd-row' },
            h(TextInput, {
              value: draft.commitMessage,
              disabled,
              className: 'pd-grow',
              placeholder: '留空则由全局模型生成',
              onBlur: () => props.onBlur('commitMessage'),
              onChange: (value) => props.onUpdate('commitMessage', value),
            }),
            h('button', {
              type: 'button',
              className: 'pd-btn pd-btn-small',
              disabled: disabled || commitAi.loading || !props.workspaceId,
              title: '使用全局 AI 提交模型生成提交信息',
              onClick: () => props.onGenerateMessage(),
            }, commitAi.loading ? '生成中…' : 'AI 生成'),
            props.legacyMessage
              ? h('button', {
                  type: 'button',
                  className: 'pd-btn pd-btn-small',
                  disabled,
                  title: '清除旧的自动占位文案',
                  onClick: () => props.onClearMessage(),
                }, '清除占位')
              : null,
          ),
        ),
      )
    }

    function CredentialsCard(props) {
      const data = props.data
      const configured = data && data.configured === true
      const git = !data || data.git !== false
      const working = props.loading || Boolean(props.busy)
      const compact = git && configured && !props.editing
      const head = h('div', { className: 'pd-card-head' },
        h('div', { className: 'pd-card-heading' },
          h('div', { className: 'pd-card-titlewrap' },
            h('h3', { className: 'pd-card-title' }, 'Git HTTPS 凭据'),
            h('p', { className: 'pd-card-sub' }, 'HTTPS 推送认证；Token 只保存在仓库本地'),
          ),
        ),
        h(Badge, { kind: configured ? 'ok' : 'idle' }, configured ? '已配置' : '未配置'),
      )
      if (!git) {
        return h('div', { className: 'pd-card' }, head,
          h('div', { className: 'pd-alert pd-alert-error' }, (data && data.remoteError) || '当前工作区不是 Git 仓库，无法配置 HTTPS 凭据。'),
        )
      }
      const remoteLine = data && data.remoteUrl
        ? h('p', { className: 'pd-note pd-path', title: data.remoteUrl }, '当前远程：' + data.remoteUrl)
        : null
      const fileLine = data && data.credentialFile
        ? h('p', { className: 'pd-note pd-path', title: data.credentialFile }, '凭据文件：' + data.credentialFile)
        : null
      const messages = h(React.Fragment, null,
        props.error ? h('div', { className: 'pd-alert pd-alert-error', role: 'alert' }, props.error) : null,
        props.notice ? h('div', { className: 'pd-alert pd-alert-' + props.notice.kind, role: 'status' }, props.notice.text) : null,
      )
      if (compact) {
        return h('div', { className: 'pd-card' }, head,
          h('div', { className: 'pd-cred-compact' },
            h('span', { className: 'pd-cred-line', title: (data && data.credentialFile) || '' },
              '已保存：' + ((data && data.username) || props.username || '凭据') + ' · ' + ((data && data.httpsHost) || 'HTTPS'),
            ),
            h('div', { className: 'pd-row' },
              h('button', {
                type: 'button',
                className: 'pd-btn pd-btn-small',
                disabled: working,
                onClick: () => props.onTest(),
              }, props.busy === '/git-credentials/test' ? '测试中…' : '测试连接'),
              h('button', {
                type: 'button',
                className: 'pd-btn pd-btn-small',
                disabled: working || !String(props.username || '').trim(),
                title: '把凭据写入所有 Git 工作区的 credential 文件',
                onClick: () => props.onSaveAll(),
              }, '同步到所有'),
              h('button', {
                type: 'button',
                className: 'pd-btn pd-btn-small',
                disabled: working,
                onClick: () => props.onEdit(),
              }, '更换凭据'),
              h('button', {
                type: 'button',
                className: 'pd-btn pd-btn-small' + (props.confirmClear ? ' pd-btn-danger' : ''),
                disabled: working,
                title: props.confirmClear ? '再次点击确认清除' : '清除这个工作区保存的凭据',
                onClick: () => (props.confirmClear ? props.onClear() : props.onRequestClear()),
              }, props.confirmClear ? '确认清除' : '清除'),
            ),
          ),
          remoteLine,
          fileLine,
          messages,
        )
      }
      return h('div', { className: 'pd-card' }, head,
        h('p', { className: 'pd-note' }, '用于 HTTPS 的 git push 认证；Token 只写入该仓库的 .git/.git-credentials（权限 600），不会保存到插件配置。'),
        props.loading && !data ? h('p', { className: 'pd-note' }, '正在读取凭据状态…') : null,
        remoteLine,
        fileLine,
        data && data.remoteError ? h('p', { className: 'pd-note' }, '远程读取提示：' + data.remoteError) : null,
        h('div', { className: 'pd-grid' },
          h(Field, { label: 'Git 用户名', hint: '例如代码托管平台的登录名' },
            h(TextInput, {
              value: props.username,
              disabled: props.disabled || working,
              placeholder: '输入 Git 用户名',
              autoComplete: 'username',
              onChange: props.onUsername,
            }),
          ),
          h(Field, { label: 'Git Token', hint: configured ? '留空沿用已保存的 Token' : '在代码托管平台生成' },
            h(TextInput, {
              type: 'password',
              value: props.token,
              disabled: props.disabled || working,
              placeholder: configured ? '留空沿用已保存 Token' : '输入 Token',
              autoComplete: 'new-password',
              onChange: props.onToken,
            }),
          ),
        ),
        String(props.token || '') && !String(props.username || '').trim()
          ? h('div', { className: 'pd-alert pd-alert-warn' }, '请填写 Git 用户名。')
          : null,
        h('div', { className: 'pd-row' },
          h('button', {
            type: 'button',
            className: 'pd-btn',
            disabled: props.disabled || working || !String(props.username || '').trim() || (!props.token && !configured),
            title: !String(props.username || '').trim() ? '请先填写 Git 用户名' : (!props.token && !configured ? '请填写 Token' : '保存到该仓库'),
            onClick: () => props.onSave(),
          }, props.busy === '/git-credentials/save' ? '保存中…' : '保存凭据'),
          h('button', {
            type: 'button',
            className: 'pd-btn',
            disabled: props.disabled || working || !String(props.username || '').trim() || (!props.token && !configured),
            title: '把凭据写入所有 Git 工作区的 credential 文件',
            onClick: () => props.onSaveAll(),
          }, '保存到所有仓库'),
          configured ? h('button', {
            type: 'button',
            className: 'pd-btn',
            disabled: working,
            onClick: () => props.onCancel(),
          }, '取消') : null,
        ),
        messages,
      )
    }

    function DeployCard(props) {
      const draft = props.draft
      const disabled = props.disabled
      return h('div', { className: 'pd-card' },
        h('div', { className: 'pd-card-head' },
          h('div', { className: 'pd-card-heading' },
            h('div', { className: 'pd-card-titlewrap' },
              h('h3', { className: 'pd-card-title' }, '服务器部署'),
              h('p', { className: 'pd-card-sub' }, 'SSH + tar 流式上传；服务器无需安装 rsync'),
            ),
          ),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-small',
            disabled: !props.canOperate,
            onClick: () => props.onTest(),
          }, props.busy === 'test' ? '测试中…' : '测试部署连接'),
        ),
        h('div', { className: 'pd-grid-server' },
          h(Field, { label: '服务器地址', error: props.errors.deployHost },
            h(TextInput, {
              value: draft.deployHost,
              disabled,
              placeholder: '192.168.1.10 或 example.com',
              'aria-invalid': props.errors.deployHost ? 'true' : undefined,
              onBlur: () => props.onBlur('deployHost'),
              onChange: (value) => props.onUpdate('deployHost', value),
            }),
          ),
          h(Field, { label: '端口', error: props.errors.deployPort },
            h(TextInput, {
              type: 'number',
              min: 1,
              max: 65535,
              value: draft.deployPort,
              disabled,
              'aria-invalid': props.errors.deployPort ? 'true' : undefined,
              onBlur: () => props.onBlur('deployPort'),
              onChange: (value) => props.onUpdate('deployPort', value),
            }),
          ),
          h(Field, { label: '用户名', error: props.errors.deployUser },
            h(TextInput, {
              value: draft.deployUser,
              disabled,
              placeholder: 'root',
              'aria-invalid': props.errors.deployUser ? 'true' : undefined,
              onBlur: () => props.onBlur('deployUser'),
              onChange: (value) => props.onUpdate('deployUser', value),
            }),
          ),
        ),
        h(Field, { label: '远程部署目录', hint: '必须是绝对路径；部署前会自动创建', error: props.errors.deployDir },
          h(TextInput, {
            value: draft.deployDir,
            disabled,
            className: 'pd-mono',
            placeholder: '/var/www/myapp',
            'aria-invalid': props.errors.deployDir ? 'true' : undefined,
            onBlur: () => props.onBlur('deployDir'),
            onChange: (value) => props.onUpdate('deployDir', value),
          }),
        ),
        h(Field, { label: 'SSH 私钥', hint: '可填写路径，或上传私钥文件；上传后自动填入路径，保存后生效', error: props.errors.identityFile },
          h('div', { className: 'pd-row' },
            h(TextInput, {
              value: draft.identityFile,
              disabled,
              className: 'pd-grow pd-mono',
              placeholder: '~/.ssh/id_ed25519',
              autoComplete: 'off',
              'aria-invalid': props.errors.identityFile ? 'true' : undefined,
              onBlur: () => props.onBlur('identityFile'),
              onChange: (value) => props.onUpdate('identityFile', value),
            }),
            h('button', {
              type: 'button',
              className: 'pd-btn pd-btn-small',
              disabled: disabled || props.uploadingKey,
              title: '上传 OpenSSH/PEM 私钥到 DSH',
              onClick: () => props.onPickKey(),
            }, props.uploadingKey ? '上传中…' : '上传私钥'),
            h('input', {
              ref: props.keyFileRef,
              type: 'file',
              accept: '.pem,.key,id_ed25519,id_rsa,id_ecdsa',
              style: { display: 'none' },
              onChange: (event) => {
                const file = event.target.files && event.target.files[0]
                if (file) props.onUploadKey(file)
              },
            }),
          ),
        ),
        h('details', { className: 'pd-advanced' },
          h('summary', null,
            h('span', null, '高级部署选项'),
            h('span', { className: 'pd-note' }, 'SSH 密码 / 排除文件 / 构建命令 / 后续命令'),
          ),
          h('div', { className: 'pd-advanced-body' },
            h(Field, { label: 'SSH 密码', hint: '不推荐；需要本机安装 sshpass' },
              h(TextInput, {
                type: 'password',
                autoComplete: 'new-password',
                value: draft.sshPassword,
                disabled,
                placeholder: draft.hasPassword ? '已保存密码（留空保持不变）' : '留空则使用密钥 / SSH Agent',
                onChange: (value) => props.onPasswordChange(value),
              }),
            ),
            h(Checkbox, {
              checked: draft.clearPassword === true,
              disabled,
              onChange: props.onToggleClearPassword,
            }, '清除已保存的 SSH 密码'),
            h(Field, { label: '排除文件', hint: '每行一个 tar --exclude 模式，例如 .git、node_modules、.env' },
              h(TextArea, {
                value: (Array.isArray(draft.exclude) ? draft.exclude : []).join('\n'),
                disabled,
                rows: 3,
                spellCheck: false,
                onChange: (value) => props.onUpdate('exclude', value.split(/\r?\n/)),
              }),
            ),
            h('div', { className: 'pd-grid' },
              h(Field, { label: '构建命令', hint: '可选；部署前在工作区本地执行，失败会中止' },
                h(TextInput, {
                  value: draft.buildCommand,
                  disabled,
                  placeholder: '例如 npm run build',
                  onChange: (value) => props.onUpdate('buildCommand', value),
                }),
              ),
              h(Field, { label: '远程后续命令', hint: '可选；上传完成后在远程目录执行' },
                h(TextInput, {
                  value: draft.postCommand,
                  disabled,
                  placeholder: '例如 docker compose up -d',
                  onChange: (value) => props.onUpdate('postCommand', value),
                }),
              ),
              h('p', { className: 'pd-note pd-span-2' }, '部署采用 tar 覆盖上传，不会删除远端已有但本地已删除的文件。'),
            ),
          ),
        ),
      )
    }

    function GlobalModelCard(props) {
      const catalog = props.catalog || []
      const value = props.value
      const providerInfo = catalog.find((item) => item.provider === value.provider)
      const providerOptions = catalog.map((item) => h('option', { key: item.provider, value: item.provider }, item.name || item.provider))
      if (value.provider && !providerInfo) {
        providerOptions.push(h('option', { key: value.provider, value: value.provider }, value.provider))
      }
      const models = (providerInfo && Array.isArray(providerInfo.models) ? providerInfo.models : []).slice()
      if (value.model && !models.some((item) => item.id === value.model)) {
        models.push({ id: value.model, name: value.model })
      }
      const modelOptions = models.map((item) => h('option', { key: item.id, value: item.id }, item.name || item.id))
      const unavailable = catalog.length > 0
        && Boolean(value.provider && value.model)
        && (!providerInfo || !(providerInfo.models || []).some((item) => item.id === value.model))
      const badgeKind = !value.provider || !value.model ? 'idle' : (unavailable ? 'warn' : 'ok')
      const badgeText = !value.provider || !value.model ? '未指定' : (unavailable ? '已失效' : '已指定')
      return h('div', { className: 'pd-card pd-model-card' },
        h('div', { className: 'pd-card-head' },
          h('div', { className: 'pd-card-heading' },
            h('div', { className: 'pd-card-titlewrap' },
              h('h3', { className: 'pd-card-title' }, 'AI 提交模型'),
              h('p', { className: 'pd-card-sub' }, '全局生效，所有工作区共用；用于生成提交信息'),
            ),
          ),
          h(Badge, { kind: badgeKind }, badgeText),
        ),
        h('div', { className: 'pd-model-row' },
          h(Field, { label: '服务商' },
            h('select', {
              className: 'pd-input pd-select',
              value: value.provider,
              disabled: props.loading || props.busy,
              onChange: (event) => props.onChangeProvider(event.target.value),
            },
              h('option', { value: '' }, props.loading ? '正在读取模型…' : '选择服务商'),
              providerOptions,
            ),
          ),
          h(Field, { label: '模型' },
            h('select', {
              className: 'pd-input pd-select',
              value: value.model,
              disabled: props.loading || props.busy || !value.provider,
              onChange: (event) => props.onChangeModel(event.target.value),
            },
              h('option', { value: '' }, value.provider ? '选择模型' : '先选择服务商'),
              modelOptions,
            ),
          ),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-primary',
            disabled: props.loading || props.busy || !props.dirty || !value.provider || !value.model,
            onClick: () => props.onSave(),
          }, props.busy ? '保存中…' : '保存模型'),
        ),
        unavailable
          ? h('p', { className: 'pd-model-note pd-model-warn' }, '已保存的模型当前不在服务商列表中，推送生成时可能失败。')
          : null,
        catalog.length === 0 && !props.loading
          ? h('p', { className: 'pd-model-note' }, value.provider && value.model
              ? '未能读取可用模型列表；已保存的模型保持不变。'
              : '当前环境没有可用模型；配置好模型服务后再回来选择。')
          : h('p', { className: 'pd-model-note' }, props.dirty
              ? '有未保存的修改。'
              : (value.provider && value.model ? '生成提交信息时使用此模型。' : '未指定时，提交会使用默认文案。')),
        props.error ? h('div', { className: 'pd-alert pd-alert-error', role: 'alert' }, props.error) : null,
        props.notice ? h('div', { className: 'pd-alert pd-alert-ok', role: 'status' }, props.notice) : null,
      )
    }

    function OperationLog(props) {
      if (!props.log && !props.busy) return null
      return h('div', { className: 'pd-card pd-log-card' },
        h('div', { className: 'pd-card-head' },
          h('h3', { className: 'pd-card-title' }, '操作日志'),
          h('div', { className: 'pd-row' },
            props.busy ? h('span', { className: 'pd-note' }, props.label || '执行中…') : null,
            props.log ? h('button', {
              type: 'button',
              className: 'pd-btn pd-btn-small',
              onClick: () => props.onClear(),
            }, '清空') : null,
          ),
        ),
        h('pre', { className: 'pd-log', role: 'log', 'aria-live': 'polite', ref: props.logRef }, props.log || '正在执行…'),
      )
    }

    function SaveBar(props) {
      return h('div', { className: 'pd-savebar' },
        h('div', { className: 'pd-savebar-state' },
          props.busy === 'save'
            ? '正在保存设置…'
            : props.dirty
              ? h('span', { className: 'pd-savebar-dirty' }, '有未保存的修改')
              : '所有修改已保存',
        ),
        h('div', { className: 'pd-savebar-actions' },
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-small',
            disabled: props.disabled || !props.dirty,
            title: '放弃未保存的修改',
            onClick: () => props.onRestore(),
          }, '恢复'),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-primary',
            disabled: props.disabled,
            'aria-busy': props.busy === 'save' ? 'true' : undefined,
            title: '保存设置（Ctrl+S）',
            onClick: () => props.onSave(),
          }, props.busy === 'save' ? '保存中…' : '保存设置'),
        ),
      )
    }

    function PushDeploySection(props) {
      const embedded = Boolean(props && props.embedded)
      const [loading, setLoading] = useState(true)
      const [workspaces, setWorkspaces] = useState([])
      const [selectedId, setSelectedId] = useState('')
      const [draft, setDraft] = useState(null)
      const [savedDraft, setSavedDraft] = useState(null)
      const [touched, setTouched] = useState({})
      const [showAllErrors, setShowAllErrors] = useState(false)
      const [dirty, setDirty] = useState(false)
      const [busy, setBusy] = useState(null)
      const [error, setError] = useState('')
      const [notice, setNotice] = useState(null)
      const [log, setLog] = useState('')
      const [branchInfo, setBranchInfo] = useState({ branches: [], current: '', loading: false, error: '' })
      const [commitAi, setCommitAi] = useState({ loading: false, error: '', model: '' })
      const [gitCred, setGitCred] = useState({ loading: false, error: '', data: null, busy: '' })
      const [credUsername, setCredUsername] = useState('')
      const [credToken, setCredToken] = useState('')
      const [credEditing, setCredEditing] = useState(false)
      const [credConfirmClear, setCredConfirmClear] = useState(false)
      const [credNotice, setCredNotice] = useState(null)
      const [uploadingKey, setUploadingKey] = useState(false)
      const [activeTab, setActiveTab] = useState('git')
      const [globalModel, setGlobalModel] = useState({ provider: '', model: '', reasoningEffort: '' })
      const [savedGlobalModel, setSavedGlobalModel] = useState({ provider: '', model: '', reasoningEffort: '' })
      const [modelCatalog, setModelCatalog] = useState([])
      const [modelLoading, setModelLoading] = useState(false)
      const [modelBusy, setModelBusy] = useState(false)
      const [modelError, setModelError] = useState('')
      const [modelNotice, setModelNotice] = useState(null)
      const branchRequestRef = useRef(0)
      const gitCredRequestRef = useRef(0)
      const commitRequestRef = useRef(0)
      const draftRef = useRef(null)
      const rootRef = useRef(null)
      const logRef = useRef(null)
      const keyFileRef = useRef(null)
      const keyUploadRequestRef = useRef(0)
      const clearTimerRef = useRef(0)

      const applyDraft = useCallback((next) => {
        draftRef.current = next
        setDraft(next)
      }, [])

      const saveDraft = useCallback(async (options = {}) => {
        const current = draftRef.current
        if (!selectedId || !current) throw new Error('请先选择工作区')
        setError('')
        try {
          const data = await request('POST', '/save', {
            workspaceId: selectedId,
            config: { ...current, clearPassword: current.clearPassword === true },
          })
          const next = { ...data.config, clearPassword: false }
          applyDraft(next)
          setSavedDraft(next)
          setWorkspaces((previous) => previous.map((item) => (
            item.id === selectedId ? { ...item, config: { ...data.config } } : item
          )))
          setDirty(false)
          if (!options.quiet) setNotice({ kind: 'ok', text: '设置已保存。' })
          return next
        } catch (caught) {
          setError(caught.message)
          throw caught
        }
      }, [selectedId, applyDraft])

      const loadBranches = useCallback(async (workspaceId) => {
        const token = branchRequestRef.current + 1
        branchRequestRef.current = token
        if (!workspaceId) {
          setBranchInfo({ branches: [], current: '', loading: false, error: '' })
          return
        }
        setBranchInfo((previous) => ({ ...previous, loading: true, error: '' }))
        try {
          const data = await request('GET', '/branches?workspaceId=' + encodeURIComponent(workspaceId))
          if (branchRequestRef.current !== token) return
          setBranchInfo({
            branches: Array.isArray(data.branches) ? data.branches : [],
            current: typeof data.current === 'string' ? data.current : '',
            loading: false,
            error: '',
          })
        } catch (caught) {
          if (branchRequestRef.current !== token) return
          setBranchInfo({ branches: [], current: '', loading: false, error: caught.message })
        }
      }, [])

      const loadGitCred = useCallback(async (workspaceId) => {
        const token = gitCredRequestRef.current + 1
        gitCredRequestRef.current = token
        setCredEditing(false)
        setCredConfirmClear(false)
        if (!workspaceId) {
          setGitCred({ loading: false, error: '', data: null, busy: '' })
          setCredUsername('')
          setCredToken('')
          return
        }
        setGitCred((previous) => ({ ...previous, loading: true, error: '', busy: '' }))
        try {
          const data = await request('GET', '/git-credentials?workspaceId=' + encodeURIComponent(workspaceId))
          if (gitCredRequestRef.current !== token) return
          setGitCred({ loading: false, error: '', data, busy: '' })
          setCredUsername(typeof data.username === 'string' ? data.username : '')
          setCredToken('')
        } catch (caught) {
          if (gitCredRequestRef.current !== token) return
          setGitCred({ loading: false, error: caught.message, data: null, busy: '' })
        }
      }, [])

      const loadGlobalModel = useCallback(async () => {
        setModelLoading(true)
        setModelError('')
        try {
          const data = await request('GET', '/settings')
          const saved = normalizeModel(data && data.settings ? data.settings.commitModel : {})
          setGlobalModel(saved)
          setSavedGlobalModel(saved)
          setModelCatalog(Array.isArray(data && data.providers) ? data.providers : [])
        } catch (caught) {
          setModelError(caught.message)
        } finally {
          setModelLoading(false)
        }
      }, [])

      const saveGlobalModel = useCallback(async () => {
        if (!globalModel.provider || !globalModel.model) {
          setModelError('请选择服务商和模型。')
          return
        }
        setModelBusy(true)
        setModelError('')
        setModelNotice(null)
        try {
          const data = await request('POST', '/settings/save', { commitModel: globalModel })
          const saved = normalizeModel(data && data.settings ? data.settings.commitModel : globalModel)
          setGlobalModel(saved)
          setSavedGlobalModel(saved)
          if (data && Array.isArray(data.providers)) setModelCatalog(data.providers)
          setModelNotice('全局 AI 提交模型已保存。')
        } catch (caught) {
          setModelError(caught.message)
        } finally {
          setModelBusy(false)
        }
      }, [globalModel])

      const load = useCallback(async (preferredId) => {
        setLoading(true)
        setError('')
        try {
          const data = await request('GET', '/state')
          const list = Array.isArray(data.workspaces) ? data.workspaces : []
          const selectable = list.filter((item) => item.git !== false)
          setWorkspaces(list)
          const remembered = preferredId || readSavedId()
          const id = selectable.some((item) => item.id === remembered) ? remembered : (selectable[0] ? selectable[0].id : '')
          setSelectedId(id)
          const workspace = list.find((item) => item.id === id)
          const next = workspace ? { ...workspace.config, clearPassword: false } : null
          applyDraft(next)
          setSavedDraft(next)
          setTouched({})
          setShowAllErrors(false)
          commitRequestRef.current += 1
          keyUploadRequestRef.current += 1
          setUploadingKey(false)
          setCommitAi({ loading: false, error: '', model: '' })
          setCredEditing(false)
          setCredConfirmClear(false)
          setCredNotice(null)
          setLog('')
          setDirty(false)
          setNotice(null)
          if (id) saveSelectedId(id)
          void loadBranches(id)
          void loadGitCred(id)
        } catch (caught) {
          setError(caught.message)
          setNotice(null)
        } finally {
          setLoading(false)
        }
      }, [applyDraft, loadBranches, loadGitCred])

      useEffect(() => {
        void loadGlobalModel()
        void load()
      }, [load, loadGlobalModel])

      useEffect(() => {
        const element = logRef.current
        if (element) element.scrollTop = element.scrollHeight
      }, [log])

      useEffect(() => () => {
        if (typeof window !== 'undefined') window.clearTimeout(clearTimerRef.current)
      }, [])

      const update = useCallback((key, value) => {
        const current = draftRef.current
        if (!current) return
        const next = { ...current, [key]: value }
        draftRef.current = next
        setDraft(next)
        setDirty(true)
        setNotice(null)
      }, [])

      const markTouched = useCallback((key) => {
        setTouched((previous) => (previous[key] ? previous : { ...previous, [key]: true }))
      }, [])

      const uploadPrivateKey = useCallback(async (file) => {
        if (!file || !selectedId) return
        if (file.size > 64 * 1024) {
          setError('私钥文件不能超过 64 KiB。')
          return
        }
        const token = keyUploadRequestRef.current + 1
        keyUploadRequestRef.current = token
        setUploadingKey(true)
        setError('')
        setNotice(null)
        try {
          const content = await file.text()
          const data = await request('POST', '/upload-key', {
            workspaceId: selectedId,
            filename: file.name,
            content,
          })
          if (keyUploadRequestRef.current !== token) return
          update('identityFile', data.path)
          const fingerprint = data.fingerprint ? '（' + data.fingerprint + '）' : ''
          setNotice({
            kind: 'ok',
            text: '私钥已上传' + fingerprint + '，路径已填入；保存设置后生效。',
          })
        } catch (caught) {
          if (keyUploadRequestRef.current === token) setError(caught.message)
        } finally {
          if (keyUploadRequestRef.current === token) {
            setUploadingKey(false)
            if (keyFileRef.current) keyFileRef.current.value = ''
          }
        }
      }, [selectedId, update])

      const generateCommitMessage = useCallback(async (workspaceId) => {
        if (!workspaceId) return
        const token = commitRequestRef.current + 1
        commitRequestRef.current = token
        setCommitAi({ loading: true, error: '', model: '' })
        try {
          const data = await request('POST', '/commit-message', { workspaceId })
          if (commitRequestRef.current !== token) return
          const message = typeof data.message === 'string' ? data.message.trim() : ''
          if (!message) throw new Error('模型没有返回提交信息。')
          update('commitMessage', message)
          setTouched((previous) => ({ ...previous, commitMessage: true }))
          setCommitAi({
            loading: false,
            error: '',
            model: data.model && data.model.provider && data.model.model ? data.model.provider + '/' + data.model.model : '',
          })
        } catch (caught) {
          if (commitRequestRef.current !== token) return
          setCommitAi({ loading: false, error: caught.message, model: '' })
        }
      }, [update])

      const gitCredAction = useCallback(async (subpath, extra = {}) => {
        if (!selectedId) return
        setCredNotice(null)
        setGitCred((previous) => ({ ...previous, error: '', busy: subpath }))
        try {
          const data = await request('POST', subpath, { workspaceId: selectedId, ...extra })
          await loadGitCred(selectedId)
          const results = Array.isArray(data.workspaces) ? data.workspaces : []
          const failed = results.filter((item) => !item.ok)
          const done = results.filter((item) => item.ok && !item.skipped).length
          let text = '操作完成。'
          let kind = 'ok'
          if (subpath.endsWith('/save')) {
            if (failed.length > 0) {
              kind = 'error'
              text = '已保存 ' + done + ' 个 Git 仓库，' + failed.length + ' 个失败：' + failed.map((item) => item.title + '：' + item.error).join('；')
            } else {
              text = extra.all ? '已保存 ' + done + ' 个 Git 仓库的凭据。' : 'HTTPS 凭据已保存。'
            }
          } else if (subpath.endsWith('/clear')) {
            if (failed.length > 0) {
              kind = 'error'
              text = '已清除 ' + done + ' 个 Git 仓库，' + failed.length + ' 个失败：' + failed.map((item) => item.title + '：' + item.error).join('；')
            } else {
              text = extra.all ? '已清除 ' + done + ' 个 Git 仓库的凭据。' : 'HTTPS 凭据已清除。'
            }
          } else if (subpath.endsWith('/test')) {
            text = data.output || 'HTTPS 连接成功。'
          }
          if (subpath.endsWith('/save') || subpath.endsWith('/clear')) {
            setCredToken('')
            setCredEditing(false)
            setCredConfirmClear(false)
          }
          setCredNotice({ kind, text })
        } catch (caught) {
          if (typeof window !== 'undefined') window.clearTimeout(clearTimerRef.current)
          setCredConfirmClear(false)
          setGitCred((previous) => ({ ...previous, busy: '', error: caught.message }))
        }
      }, [selectedId, loadGitCred])

      const requestClearCredential = useCallback(() => {
        setCredConfirmClear(true)
        if (typeof window !== 'undefined') {
          window.clearTimeout(clearTimerRef.current)
          clearTimerRef.current = window.setTimeout(() => setCredConfirmClear(false), 4000)
        }
      }, [])

      const clearGitCredential = useCallback(() => {
        if (typeof window !== 'undefined') window.clearTimeout(clearTimerRef.current)
        setCredConfirmClear(false)
        void gitCredAction('/git-credentials/clear')
      }, [gitCredAction])

      const updatePassword = useCallback((value) => {
        const current = draftRef.current
        if (!current) return
        const next = { ...current, sshPassword: value, clearPassword: false }
        draftRef.current = next
        setDraft(next)
        setDirty(true)
        setNotice(null)
      }, [])

      const toggleClearPassword = useCallback((checked) => {
        const current = draftRef.current
        if (!current) return
        const next = {
          ...current,
          clearPassword: checked,
          ...(checked ? { sshPassword: '' } : {}),
        }
        draftRef.current = next
        setDraft(next)
        setDirty(true)
        setNotice(null)
      }, [])

      const selectWorkspace = useCallback(async (id) => {
        if (!id || id === selectedId) return
        let autoSaved = false
        if (dirty && draftRef.current) {
          setBusy('save')
          try {
            await saveDraft({ quiet: true })
            autoSaved = true
          } catch {
            setBusy(null)
            return
          }
          setBusy(null)
        }
        const workspace = workspaces.find((item) => item.id === id)
        setSelectedId(id)
        const next = workspace ? { ...workspace.config, clearPassword: false } : null
        applyDraft(next)
        setSavedDraft(next)
        setTouched({})
        setShowAllErrors(false)
        commitRequestRef.current += 1
        keyUploadRequestRef.current += 1
        setUploadingKey(false)
        setCommitAi({ loading: false, error: '', model: '' })
        setCredEditing(false)
        setCredConfirmClear(false)
        setCredNotice(null)
        setLog('')
        setDirty(false)
        setError('')
        setNotice(autoSaved ? { kind: 'ok', text: '已保存当前工作区的修改。' } : null)
        saveSelectedId(id)
        void loadBranches(id)
        void loadGitCred(id)
      }, [selectedId, dirty, workspaces, applyDraft, saveDraft, loadBranches, loadGitCred])

      const onRefresh = useCallback(async () => {
        let autoSaved = false
        if (dirty && draftRef.current) {
          setBusy('save')
          try {
            await saveDraft({ quiet: true })
            autoSaved = true
          } catch {
            setBusy(null)
            return
          }
          setBusy(null)
        }
        await load(selectedId)
        if (autoSaved) setNotice({ kind: 'ok', text: '已保存当前工作区的修改。' })
      }, [dirty, selectedId, saveDraft, load])

      const onRestore = useCallback(() => {
        if (!savedDraft) return
        const next = { ...savedDraft, clearPassword: false }
        applyDraft(next)
        setTouched({})
        setShowAllErrors(false)
        setDirty(false)
        setError('')
        setNotice({ kind: 'ok', text: '已恢复到上次保存的配置。' })
      }, [savedDraft, applyDraft])

      const onSave = useCallback(async () => {
        if (!draftRef.current) return
        const result = validateDraft(draftRef.current)
        if (result.count > 0) {
          const errorKeys = Object.keys(result.errors)
          const deployKeys = ['deployHost', 'deployPort', 'deployUser', 'deployDir', 'identityFile']
          if (errorKeys.some((key) => deployKeys.indexOf(key) >= 0)) setActiveTab('deploy')
          setShowAllErrors(true)
          setNotice({ kind: 'error', text: '请先修正 ' + result.count + ' 处配置后再保存。' })
          if (typeof window !== 'undefined') {
            window.setTimeout(() => {
              const root = rootRef.current
              const invalid = root ? root.querySelector('[aria-invalid="true"]') : null
              if (invalid && typeof invalid.scrollIntoView === 'function') {
                invalid.scrollIntoView({ block: 'center', behavior: 'smooth' })
                if (typeof invalid.focus === 'function') invalid.focus({ preventScroll: true })
              }
            }, 0)
          }
          return
        }
        setBusy('save')
        try {
          await saveDraft()
          setShowAllErrors(false)
          setTouched({})
        } catch {} finally {
          setBusy(null)
        }
      }, [saveDraft])

      const runAction = useCallback(async (action) => {
        if (!selectedId) return
        const current = draftRef.current
        const label = ACTION_LABELS[action] || '操作'
        if (action === 'test') {
          const result = validateDraft(current)
          const deployKeys = ['deployHost', 'deployPort', 'deployUser', 'deployDir', 'identityFile']
          const deployErrorCount = Object.keys(result.errors).filter((key) => deployKeys.indexOf(key) >= 0).length
          if (deployErrorCount > 0) {
            setActiveTab('deploy')
            setShowAllErrors(true)
            setNotice({ kind: 'error', text: '请先修正 ' + deployErrorCount + ' 处部署配置后再测试连接。' })
            return
          }
          if (!String(current && current.deployHost ? current.deployHost : '').trim()) {
            setShowAllErrors(true)
            setTouched((previous) => ({ ...previous, deployHost: true }))
            setNotice({ kind: 'error', text: '请先填写服务器地址。' })
            return
          }
        }
        setBusy(action)
        setError('')
        setNotice(null)
        setLog('正在' + label + '…\n')
        try {
          await saveDraft({ quiet: true })
          const data = await request('POST', '/run', { workspaceId: selectedId, action })
          setLog(typeof data.log === 'string' && data.log ? data.log : '(无输出)')
          if (data.ok) {
            setNotice({ kind: 'ok', text: label + '完成，所有步骤成功。' })
          } else {
            setNotice({ kind: 'warn', text: label + '完成，但存在失败步骤，请查看下方日志。' })
          }
        } catch (caught) {
          setError(caught.message)
          setLog((previous) => (previous || '') + '\n[请求失败] ' + caught.message)
        } finally {
          setBusy(null)
        }
      }, [selectedId, saveDraft])

      useEffect(() => {
        if (typeof window === 'undefined') return undefined
        const onKeyDown = (event) => {
          if (!(event.metaKey || event.ctrlKey) || String(event.key).toLowerCase() !== 's') return
          if (!selectedId || !draftRef.current || loading || busy !== null) return
          event.preventDefault()
          void onSave()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [onSave, selectedId, loading, busy])

      const selectableWorkspaces = workspaces.filter((item) => item.git !== false)
      const selectedWorkspace = workspaces.find((item) => item.id === selectedId) || null
      const disabled = busy !== null || loading
      const canOperate = Boolean(selectedId && draft) && !disabled
      const busyLabel = busy ? (BUSY_LABELS[busy] || '处理中…') : ''
      const validation = validateDraft(draft)
      const fieldErrors = {}
      if (draft) {
        Object.keys(validation.errors).forEach((key) => {
          if (showAllErrors || touched[key]) fieldErrors[key] = validation.errors[key]
        })
      }
      const credConfigured = Boolean(gitCred.data && gitCred.data.configured === true)
      const credBusy = Boolean(gitCred.busy) || gitCred.loading
      const legacyMessage = Boolean(draft && isAutoCommitMessage(draft.commitMessage))
      const modelDirty = globalModel.provider !== savedGlobalModel.provider
        || globalModel.model !== savedGlobalModel.model
        || globalModel.reasoningEffort !== savedGlobalModel.reasoningEffort
      const statusItems = draft ? [
        {
          key: 'git',
          label: 'Git',
          value: draft.remote ? draft.remote + ' / ' + (draft.branch || branchInfo.current || '当前分支') : '未配置',
          ok: Boolean(draft.remote),
          title: draft.remote ? draft.remote + ' / ' + (draft.branch || branchInfo.current || '当前分支') : '尚未配置远程仓库',
          onClick: () => setActiveTab('git'),
        },
        {
          key: 'cred',
          label: 'HTTPS 凭据',
          value: credBusy ? '读取中…' : (credConfigured ? '已配置' : '未配置'),
          ok: credConfigured,
          title: credConfigured ? 'HTTPS 推送凭据已保存' : '尚未保存 HTTPS 推送凭据',
          onClick: () => setActiveTab('git'),
        },
        {
          key: 'deploy',
          label: '服务器部署',
          value: draft.deployHost
            ? (draft.deployUser || 'root') + '@' + draft.deployHost + (draft.deployDir ? ':' + draft.deployDir : '')
            : '未配置',
          ok: Boolean(draft.deployHost && draft.deployDir),
          title: draft.deployHost
            ? (draft.deployUser || 'root') + '@' + draft.deployHost + (draft.deployDir ? ':' + draft.deployDir : '')
            : '尚未配置部署服务器',
          onClick: () => setActiveTab('deploy'),
        },
      ] : []
      const tabs = [
        { id: 'git', label: 'Git 推送', icon: PushIcon, dot: credConfigured, dotTitle: 'HTTPS 凭据已配置' },
        { id: 'deploy', label: '服务器部署', icon: DeployIcon, dot: Boolean(draft && draft.deployHost && draft.deployDir), dotTitle: '部署目标已配置' },
      ]
      const picker = h('div', { className: 'pd-toolbar' },
        h('select', {
          className: 'pd-input pd-select',
          'aria-label': '选择工作区',
          value: selectedId,
          disabled: disabled || selectableWorkspaces.length === 0,
          title: selectedWorkspace ? selectedWorkspace.path : '选择工作区',
          onChange: (event) => selectWorkspace(event.target.value),
        },
          selectableWorkspaces.length === 0
            ? h('option', { value: '' }, '没有可用的 Git 工作区')
            : selectableWorkspaces.map((item) => h('option', { key: item.id, value: item.id }, item.title + ' — ' + item.path)),
        ),
        h('button', {
          type: 'button',
          className: 'pd-btn pd-btn-small',
          disabled: disabled,
          onClick: onRefresh,
        }, '刷新'),
      )

      return h('div', { ref: rootRef, className: 'pd-root' + (embedded ? ' pd-root-embedded' : '') },
        embedded ? null : h('div', { className: 'pd-head' },
          h('div', { className: 'pd-title-row' },
            h('h2', { className: 'pd-title' }, '推送与部署'),
            selectedWorkspace ? h('span', { className: 'pd-head-ws', title: selectedWorkspace.path }, selectedWorkspace.title) : null,
          ),
          h('p', { className: 'pd-sub' }, '每个工作区单独保存配置：Git 推送 + SSH 部署到指定服务器目录。'),
        ),
        error ? h('div', { className: 'pd-alert pd-alert-error', role: 'alert' }, error) : null,
        notice ? h('div', {
          className: 'pd-alert pd-alert-' + notice.kind,
          role: notice.kind === 'error' ? 'alert' : 'status',
        }, notice.text) : null,
        h('section', { className: 'pd-section' },
          h(SectionHead, {
            title: '工作区配置',
            sub: '每个工作区单独保存；修改后点「保存设置」生效。',
            right: picker,
          }),
          selectedWorkspace ? h('div', { className: 'pd-ws-path', title: selectedWorkspace.path }, selectedWorkspace.path) : null,
          loading
            ? h('div', { className: 'pd-empty' },
                h('span', { className: 'pd-spinner', 'aria-hidden': 'true' }),
                h('span', null, '正在加载工作区…'),
              )
            : selectableWorkspaces.length === 0
              ? h('div', { className: 'pd-empty' },
                  h('span', null, error
                    ? '无法读取工作区列表，请点击刷新重试。'
                    : workspaces.length === 0
                      ? '当前没有已注册的工作区。请先创建或打开一个工作区，然后点击刷新。'
                      : '当前没有可用的 Git 工作区；非 Git 目录已隐藏。'),
                  h('button', {
                    type: 'button',
                    className: 'pd-btn pd-btn-small',
                    disabled: busy !== null,
                    onClick: onRefresh,
                  }, '刷新'),
                )
              : draft ? h(React.Fragment, null,
                  h(StatusLine, { items: statusItems }),
                  h(SettingsTabs, { tabs, active: activeTab, onChange: setActiveTab }),
                  activeTab === 'git'
                    ? h('div', { className: 'pd-tabpanel', role: 'tabpanel', id: 'pd-panel-git', 'aria-labelledby': 'pd-tab-git' },
                        h('div', { className: 'pd-tab-grid' },
                          h(GitPushCard, {
                            draft,
                            disabled,
                            branchInfo,
                            commitAi,
                            legacyMessage,
                            workspaceId: selectedId,
                            errors: fieldErrors,
                            onUpdate: update,
                            onBlur: markTouched,
                            onRefreshBranches: () => loadBranches(selectedId),
                            onGenerateMessage: () => generateCommitMessage(selectedId),
                            onClearMessage: () => update('commitMessage', ''),
                          }),
                          h(CredentialsCard, {
                            data: gitCred.data,
                            loading: gitCred.loading,
                            busy: gitCred.busy,
                            error: gitCred.error,
                            notice: credNotice,
                            username: credUsername,
                            token: credToken,
                            editing: credEditing,
                            disabled,
                            confirmClear: credConfirmClear,
                            onUsername: setCredUsername,
                            onToken: setCredToken,
                            onSave: () => gitCredAction('/git-credentials/save', { username: credUsername.trim(), token: credToken }),
                            onSaveAll: () => gitCredAction('/git-credentials/save', { username: credUsername.trim(), token: credToken, all: true }),
                            onTest: () => gitCredAction('/git-credentials/test'),
                            onEdit: () => setCredEditing(true),
                            onCancel: () => {
                              setCredEditing(false)
                              setCredToken('')
                            },
                            onRequestClear: requestClearCredential,
                            onClear: clearGitCredential,
                          }),
                        ),
                      )
                    : h('div', { className: 'pd-tabpanel', role: 'tabpanel', id: 'pd-panel-deploy', 'aria-labelledby': 'pd-tab-deploy' },
                        h(DeployCard, {
                          draft,
                          disabled,
                          busy,
                          canOperate,
                          errors: fieldErrors,
                          uploadingKey,
                          keyFileRef,
                          onUpdate: update,
                          onBlur: markTouched,
                          onPickKey: () => {
                            if (keyFileRef.current) keyFileRef.current.click()
                          },
                          onUploadKey: (file) => { void uploadPrivateKey(file) },
                          onPasswordChange: updatePassword,
                          onToggleClearPassword: toggleClearPassword,
                          onTest: () => { void runAction('test') },
                        }),
                      ),
                  h(OperationLog, {
                    log,
                    busy: busy && busy !== 'save' ? busy : null,
                    label: busyLabel,
                    logRef,
                    onClear: () => setLog(''),
                  }),
                  h(SaveBar, {
                    dirty,
                    busy,
                    disabled: !selectedId || loading || busy !== null,
                    onSave,
                    onRestore,
                  }),
                ) : null,
        ),
        h('section', { className: 'pd-section' },
          h(SectionHead, { title: '全局设置', sub: '跨工作区共用，单独保存。' }),
          h(GlobalModelCard, {
            catalog: modelCatalog,
            value: globalModel,
            loading: modelLoading,
            busy: modelBusy,
            dirty: modelDirty,
            error: modelError,
            notice: modelNotice,
            onChangeProvider: (provider) => {
              const found = modelCatalog.find((item) => item.provider === provider)
              setGlobalModel({ provider, model: found && found.models && found.models[0] ? found.models[0].id : '', reasoningEffort: '' })
              setModelError('')
              setModelNotice(null)
            },
            onChangeModel: (model) => {
              setGlobalModel((previous) => ({ ...previous, model, reasoningEffort: '' }))
              setModelError('')
              setModelNotice(null)
            },
            onSave: () => { void saveGlobalModel() },
          }),
        ),
      )
    }

    function CommitIcon() {
      return h('svg', {
        width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true',
      },
        h('path', {
          d: 'M2.2 8h3.3M10.5 8h3.3',
          stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round',
        }),
        h('circle', {
          cx: 8, cy: 8, r: 2.5,
          stroke: 'currentColor', strokeWidth: 1.4,
        }),
      )
    }

    function PushIcon() {
      return h('svg', {
        width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true',
      },
        h('path', {
          d: 'M8 10.5V2.5M4.8 5.7 8 2.5l3.2 3.2M2.8 13h10.4',
          stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      )
    }

    function DeployIcon() {
      return h('svg', {
        width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true',
      },
        h('rect', {
          x: 2.4, y: 3, width: 11.2, height: 4, rx: 1,
          stroke: 'currentColor', strokeWidth: 1.3,
        }),
        h('rect', {
          x: 2.4, y: 9, width: 11.2, height: 4, rx: 1,
          stroke: 'currentColor', strokeWidth: 1.3,
        }),
        h('path', {
          d: 'M5 5h.01M5 11h.01M10.5 5h1.5M10.5 11h1.5',
          stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round',
        }),
      )
    }

    function canRunAction(action, item) {
      const config = item?.config || {}
      if (action === 'commit') return true
      if (action === 'deploy') return Boolean(config.deployHost && config.deployDir)
      if (action === 'both') {
        return Boolean(config.remote && config.deployHost && config.deployDir)
      }
      return Boolean(config.remote)
    }

    function workspaceTargetText(action, item) {
      const config = item?.config || {}
      if (action === 'commit') return '提交到本地仓库（不推送）'
      if (action === 'deploy' || action === 'both') {
        if (!config.deployHost) return '未配置部署服务器'
        const host = `${config.deployUser || 'root'}@${config.deployHost}`
        const target = config.deployDir ? `${host}:${config.deployDir}` : host
        if (action === 'both') {
          const repo = `${config.remote || 'origin'}${config.branch ? ` / ${config.branch}` : ' / 当前分支'}`
          return `${repo} → ${target}`
        }
        return target
      }
      return `${config.remote || 'origin'}${config.branch ? ` / ${config.branch}` : ' / 当前分支'}`
    }

    function activeWorkspaceId(sessionId, items) {
      if (!sessionId) return ''
      const match = (Array.isArray(items) ? items : []).find((item) => (
        Array.isArray(item.sessionIds) && item.sessionIds.includes(sessionId)
      ))
      return match?.workspaceId || ''
    }

    const selectWorkspaceItems = (snapshot) => snapshot?.items

    const QUICK_ACTION_INITIAL = {
      action: 'push',
      phase: 'idle',
      workspaces: [],
      targetId: '',
      log: '',
      message: '',
      error: '',
      busy: false,
      startedAt: 0,
    }
    let quickActionState = { ...QUICK_ACTION_INITIAL }
    let quickOpenToken = 0
    const quickActionListeners = new Set()

    function getQuickActionState() {
      return quickActionState
    }

    function setQuickActionState(patch) {
      const next = typeof patch === 'function' ? patch(quickActionState) : patch
      quickActionState = { ...quickActionState, ...next }
      for (const listener of quickActionListeners) {
        try { listener() } catch {}
      }
    }

    function subscribeQuickAction(listener) {
      quickActionListeners.add(listener)
      return () => quickActionListeners.delete(listener)
    }

    function useQuickActionState() {
      const [state, setState] = useState(getQuickActionState)
      useEffect(() => subscribeQuickAction(() => setState(getQuickActionState())), [])
      return state
    }

    async function startQuickRun(nextAction, item, list) {
      if (!item || getQuickActionState().busy) return
      setQuickActionState({
        action: nextAction,
        phase: 'running',
        workspaces: Array.isArray(list) ? list : [],
        targetId: item.id,
        log: `${BUSY_LABELS[nextAction] || '正在执行…'}\n`,
        message: '',
        error: '',
        busy: true,
        startedAt: Date.now(),
      })
      try {
        const data = await request('POST', '/run', {
          workspaceId: item.id,
          action: nextAction,
        })
        const ok = data.ok !== false
        setQuickActionState({
          phase: ok ? 'done' : 'error',
          log: typeof data.log === 'string' && data.log
            ? data.log
            : (ok ? '执行完成。' : '执行失败。'),
          message: ok
            ? `${ACTION_LABELS[nextAction] || '操作'}完成。`
            : `${ACTION_LABELS[nextAction] || '操作'}失败，请查看日志。`,
          error: '',
          busy: false,
        })
      } catch (caught) {
        setQuickActionState({
          phase: 'error',
          error: caught?.message || String(caught),
          busy: false,
        })
      }
    }

    async function openQuickPanel(nextAction, sessionId, items) {
      if (getQuickActionState().busy) return
      const token = quickOpenToken + 1
      quickOpenToken = token
      setQuickActionState({
        action: nextAction,
        phase: 'loading',
        workspaces: [],
        targetId: '',
        log: '',
        message: '',
        error: '',
        busy: false,
        startedAt: 0,
      })
      try {
        const data = await request('GET', '/state')
        if (token !== quickOpenToken) return
        const all = Array.isArray(data.workspaces) ? data.workspaces : []
        const list = all.filter((item) => item.git !== false)
        setQuickActionState({ workspaces: list })
        const activeId = activeWorkspaceId(sessionId, Array.isArray(items) ? items : [])
        const active = list.find((item) => item.id === activeId)
        const activeButNotGit = !active && all.some((item) => item.id === activeId)
        if (active && canRunAction(nextAction, active)) {
          if (token !== quickOpenToken) return
          await startQuickRun(nextAction, active, list)
          return
        }
        if (activeButNotGit) {
          setQuickActionState({
            phase: 'choose',
            message: '当前工作区不是 Git 仓库，无法使用提交/推送/部署快捷操作。',
          })
        } else if (active) {
          setQuickActionState({
            phase: 'choose',
            targetId: active.id,
            message: nextAction === 'deploy'
              ? '该工作区还没有配置部署服务器，请先在设置页填写。'
              : '该工作区还没有可用的远程仓库配置。',
          })
        } else {
          setQuickActionState({
            phase: 'choose',
            message: '当前没有打开的工作区。请选择一个工作区开始。',
          })
        }
      } catch (caught) {
        if (token !== quickOpenToken) return
        setQuickActionState({
          phase: 'error',
          error: caught?.message || String(caught),
        })
      }
    }

    function createHeaderActions(ctx) {
      return function HeaderQuickActions({ sessionId, useWorkspaces }) {
        const snapshotItems = typeof useWorkspaces === 'function'
          ? useWorkspaces(selectWorkspaceItems)
          : []
        const items = Array.isArray(snapshotItems) ? snapshotItems : []
        const itemsRef = useRef(items)
        itemsRef.current = items
        const quick = useQuickActionState()
        const [detailsOpen, setDetailsOpen] = useState(false)
        const [panelPos, setPanelPos] = useState({ top: 56, left: 16, width: 360, maxHeight: 520 })
        const [now, setNow] = useState(Date.now())
        const badgeRef = useRef(null)
        const panelRef = useRef(null)
        const logRef = useRef(null)
        const headerRef = useRef(null)

        const positionPanel = () => {
          const anchor = badgeRef.current || headerRef.current
          if (!anchor || typeof window === 'undefined') return
          const rect = anchor.getBoundingClientRect()
          const width = Math.max(280, Math.min(380, window.innerWidth - 24))
          let left = Math.round(rect.right - width)
          left = Math.max(12, Math.min(left, window.innerWidth - width - 12))
          const top = Math.round(rect.bottom + 8)
          const maxHeight = Math.max(180, Math.min(520, window.innerHeight - top - 16))
          setPanelPos({ top, left, width, maxHeight })
        }

        const openDetails = () => {
          positionPanel()
          setDetailsOpen(true)
        }

        useEffect(() => {
          if (!quick.busy) return undefined
          const timer = setInterval(() => setNow(Date.now()), 1000)
          return () => clearInterval(timer)
        }, [quick.busy, quick.startedAt])

        useEffect(() => {
          if (quick.phase === 'running') setDetailsOpen(false)
        }, [quick.phase])

        useEffect(() => {
          const element = logRef.current
          if (element && detailsOpen) element.scrollTop = element.scrollHeight
        }, [detailsOpen, quick.log])

        useEffect(() => {
          if (!detailsOpen) return undefined
          positionPanel()
          const onResize = () => positionPanel()
          window.addEventListener('resize', onResize)
          return () => window.removeEventListener('resize', onResize)
        }, [detailsOpen, quick.phase, quick.targetId])

        const closeDetails = () => {
          if (getQuickActionState().phase === 'loading') quickOpenToken += 1
          setDetailsOpen(false)
        }

        const clearTask = () => {
          quickOpenToken += 1
          setDetailsOpen(false)
          setQuickActionState({ ...QUICK_ACTION_INITIAL })
        }

        useEffect(() => {
          if (!detailsOpen) return undefined
          const onKey = (event) => {
            if (event.key === 'Escape') closeDetails()
          }
          const onPointer = (event) => {
            if (badgeRef.current?.contains(event.target)) return
            if (panelRef.current?.contains(event.target)) return
            closeDetails()
          }
          document.addEventListener('keydown', onKey)
          document.addEventListener('pointerdown', onPointer)
          return () => {
            document.removeEventListener('keydown', onKey)
            document.removeEventListener('pointerdown', onPointer)
          }
        }, [detailsOpen, quick.phase])

        const trigger = (action) => {
          if (getQuickActionState().busy) {
            openDetails()
            return
          }
          openDetails()
          void openQuickPanel(action, sessionId, itemsRef.current)
        }

        const button = (action, Icon, label) => h('button', {
          type: 'button',
          className: `pd-side-btn${detailsOpen && quick.action === action ? ' pd-side-active' : ''}`,
          title: quick.busy ? '正在执行，点击查看进度' : `${label}当前工作区`,
          'aria-label': `${label}当前工作区`,
          onClick: () => trigger(action),
        }, h(Icon), h('span', { className: 'pd-side-btn-label' }, label))

        const target = quick.workspaces.find((item) => item.id === quick.targetId)
        const running = quick.phase === 'running'
        const finished = quick.phase === 'done' || quick.phase === 'error'
        const hasTask = Boolean(quick.targetId) && (running || finished)
        const badgeLabels = TASK_BADGE_LABELS[quick.action] || {
          running: '任务中',
          done: '任务完成',
          error: '任务失败',
        }
        const elapsed = quick.busy && quick.startedAt
          ? Math.max(0, Math.floor((now - quick.startedAt) / 1000))
          : 0
        const badgeText = running
          ? `${badgeLabels.running}${elapsed ? ` ${elapsed}s` : ''}`
          : finished
            ? badgeLabels[quick.phase]
            : ''
        const targetTitle = target
          ? `${target.title} · ${target.path}`
          : '工作区'
        const panelTitle = running
          ? (BUSY_LABELS[quick.action] || '正在执行…')
          : finished
            ? (badgeLabels[quick.phase] || '任务结束')
            : quick.phase === 'loading'
              ? '正在读取工作区…'
              : '选择工作区'
        const chooseList = quick.phase === 'choose'
          ? (quick.workspaces.length === 0
              ? h('p', { className: 'pd-side-note' }, '没有可选的 Git 工作区。')
              : h('div', { className: 'pd-side-list' },
                  quick.workspaces.map((item) => {
                    const enabled = !quick.busy && canRunAction(quick.action, item)
                    return h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'pd-side-ws',
                      disabled: !enabled,
                      title: enabled ? `对 ${item.title} 执行${ACTION_LABELS[quick.action] || '操作'}` : '请先在设置页完成配置',
                      onClick: () => {
                        if (enabled) void startQuickRun(quick.action, item, quick.workspaces)
                      },
                    },
                      h('span', { className: 'pd-side-ws-title' }, item.title),
                      h('span', { className: 'pd-side-ws-path' }, item.path),
                      h('span', { className: 'pd-side-ws-meta' }, workspaceTargetText(quick.action, item)),
                    )
                  }),
                ))
          : null

        const badge = hasTask ? h('button', {
          ref: badgeRef,
          type: 'button',
          className: `pd-task-badge pd-task-${quick.phase}`,
          title: `${ACTION_LABELS[quick.action] || '操作'}：${targetTitle}`,
          'aria-label': `${ACTION_LABELS[quick.action] || '操作'}${running ? '进行中' : quick.phase === 'done' ? '完成' : '失败'}：${targetTitle}`,
          'aria-expanded': detailsOpen ? 'true' : 'false',
          onClick: () => {
            if (detailsOpen) {
              setDetailsOpen(false)
            } else {
              openDetails()
            }
          },
        },
          h('span', { className: 'pd-task-dot' }),
          h('span', { className: 'pd-task-text' }, badgeText),
        ) : null

        const panel = detailsOpen ? h('div', {
          ref: panelRef,
          className: `pd-task-pop pd-task-${quick.phase}`,
          role: 'dialog',
          'aria-label': panelTitle,
          style: {
            position: 'fixed',
            top: `${panelPos.top}px`,
            left: `${panelPos.left}px`,
            right: 'auto',
            width: `${panelPos.width}px`,
            maxHeight: `${panelPos.maxHeight}px`,
            zIndex: 1200,
          },
        },
          h('div', { className: 'pd-side-head' },
            h('div', { className: 'pd-task-heading' },
              h('span', { className: 'pd-task-dot' }),
              h('span', { className: 'pd-side-title' }, panelTitle),
            ),
            h('div', { className: 'pd-task-headright' },
              running ? h('span', { className: 'pd-side-note' }, `${elapsed}s`) : null,
              h('button', {
                type: 'button',
                className: 'pd-side-close',
                title: '最小化',
                'aria-label': '最小化',
                onClick: closeDetails,
              }, '×'),
            ),
          ),
          h('div', { className: 'pd-side-body' },
            quick.phase === 'loading' ? h('p', { className: 'pd-side-note' }, '正在读取工作区…') : null,
            quick.message
              ? h('div', {
                  className: `pd-side-msg${quick.phase === 'done' ? ' pd-side-msg-ok' : ''}${quick.phase === 'error' ? ' pd-side-msg-error' : ''}`,
                  role: 'status',
                }, quick.message)
              : null,
            quick.error ? h('div', { className: 'pd-side-msg pd-side-msg-error', role: 'alert' }, quick.error) : null,
            chooseList,
            target && (running || finished)
              ? h('div', { className: 'pd-side-target' },
                  h('span', { className: 'pd-side-ws-title' }, target.title),
                  h('span', { className: 'pd-side-ws-path' }, target.path),
                  h('span', { className: 'pd-side-ws-meta' }, workspaceTargetText(quick.action, target)),
                )
              : null,
            (running || finished)
              ? h('pre', { className: 'pd-side-log', ref: logRef }, quick.log || (running ? '正在执行…' : '没有日志输出。'))
              : null,
            running
              ? h('p', { className: 'pd-side-note' }, '任务在后台执行；切换会话后标题栏仍会显示进度，关闭这个详情不会中断任务。')
              : null,
          ),
          (running || finished)
            ? h('div', { className: 'pd-side-foot' },
                running
                  ? h(React.Fragment, null,
                      h('span', { className: 'pd-side-note' }, '执行中，可最小化'),
                      h('button', { type: 'button', className: 'pd-btn pd-btn-small', onClick: closeDetails }, '最小化'),
                    )
                  : h(React.Fragment, null,
                      h('button', { type: 'button', className: 'pd-btn pd-btn-small', onClick: clearTask }, '清除'),
                      h('button', { type: 'button', className: 'pd-btn pd-btn-small', onClick: closeDetails }, '关闭'),
                    ),
              )
            : quick.phase === 'choose' || quick.phase === 'loading'
              ? h('div', { className: 'pd-side-foot' },
                  h('button', { type: 'button', className: 'pd-btn pd-btn-small', onClick: closeDetails }, '取消'),
                )
              : null,
        ) : null

        const panelNode = panel && createPortal && typeof document !== 'undefined' && document.body
          ? createPortal(panel, document.body)
          : panel

        return h('div', { ref: headerRef, className: 'pd-header-actions' },
          button('commit', CommitIcon, '提交'),
          button('push', PushIcon, '推送'),
          button('deploy', DeployIcon, '部署'),
          badge,
          panelNode,
        )
      }
    }

    function resolveLabel(ctx) {
      try {
        const locale = ctx.get('locale')
        const snapshot = locale?.getLocale?.()
        const active = typeof snapshot === 'string' ? snapshot : snapshot?.active
        if (typeof active === 'string' && active.toLowerCase().startsWith('en')) return 'Push & Deploy'
      } catch {}
      return '推送与部署'
    }

    function isOwnSubject(subject) {
      if (!subject || typeof subject !== 'object') return false
      if (subject.kind === 'bundle') return subject.pkg?.name === PACKAGE_NAME
      if (subject.kind === 'row') {
        return subject.pkg?.name === PACKAGE_NAME || subject.row?.moduleName === PACKAGE_NAME
      }
      return false
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ensureStyles()
        // The configuration lives on the plugin's own detail page in the
        // Plugins panel, rendered only for this bundle (or one of its rows).
        const DetailSection = (props) => {
          if (!isOwnSubject(props?.subject)) return null
          return h('section', { className: 'pd-detail-section' },
            h(PushDeploySection, { embedded: true }),
          )
        }
        ctx.slots.inject('plugins.detail.section', () => ctx.slots.register({
          name: 'plugins.detail.section',
          id: 'push-deploy-config',
          order: 10,
          label: () => resolveLabel(ctx),
        }, DetailSection))
        ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
          name: 'conversation.session.header.actions',
          id: 'push-deploy-actions',
          order: 5,
          label: () => resolveLabel(ctx),
        }, createHeaderActions(ctx)))
      },
    }
  },
})
