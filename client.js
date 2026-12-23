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
    const STORAGE_KEY = 'dsh-push-deploy:workspace'
    const STYLE_ID = 'dsh-push-deploy-style'
    const ACTION_LABELS = {
      commit: '提交',
      push: '推送',
    }
    const BUSY_LABELS = {
      commit: '正在提交…',
      push: '正在推送…',
    }
    const TASK_BADGE_LABELS = {
      commit: { running: '提交中', done: '提交完成', error: '提交失败' },
      push: { running: '推送中', done: '推送完成', error: '推送失败' },
    }

    const CSS = `
.pd-root { display:flex; flex-direction:column; gap:0; width:100%; max-width:1120px; padding-top:4px; color:var(--dsw-alias-label-primary); font-size:14px; line-height:22px; }
.pd-root > .pd-alert { margin-bottom:8px; }
.pd-group { display:flex; flex-direction:column; min-width:0; }
.pd-group + .pd-group { margin-top:22px; padding-top:12px; border-top:1px solid var(--dsw-alias-border-l1); }
.pd-group-title { margin:0 0 4px; font-size:14px; font-weight:600; line-height:22px; }
.pd-item { display:flex; align-items:flex-start; justify-content:space-between; gap:18px; padding:16px 0; border-bottom:1px solid var(--dsw-alias-border-l1); min-width:0; }
.pd-item:last-child { border-bottom:0; }
.pd-item-text { display:flex; flex-direction:column; gap:3px; flex:0 1 40%; min-width:0; }
.pd-item-label { font-size:14px; line-height:22px; }
.pd-item-hint { font-size:12px; line-height:18px; color:var(--dsw-alias-label-secondary); overflow-wrap:anywhere; }
.pd-item-control { display:flex; align-items:center; justify-content:flex-end; gap:8px; flex:1 1 60%; min-width:0; flex-wrap:wrap; }
.pd-item-control > .pd-input, .pd-item-control > .pd-select, .pd-item-control > .pd-field { flex:1 1 200px; min-width:0; }
.pd-item-control > .pd-btn { flex:none; }
.pd-item-block { flex-direction:column; gap:8px; }
.pd-item-block .pd-item-text { flex:none; }
.pd-item-block .pd-item-control { width:100%; flex:none; justify-content:flex-start; }
.pd-item-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.pd-subgroup-title { margin:16px 0 0; font-size:12px; font-weight:600; line-height:18px; color:var(--dsw-alias-label-secondary); }
.pd-subgroup-title + .pd-item { padding-top:10px; }
.pd-cred-detail { margin:2px 0 0; padding:0; border:0; background:transparent; color:var(--dsw-alias-label-secondary); font-size:11px; line-height:18px; overflow-wrap:anywhere; }
.pd-sync-panel { display:flex; flex-direction:column; gap:8px; width:100%; flex:1 1 100%; margin-top:8px; padding-top:10px; border-top:1px dashed var(--dsw-alias-border-l1); }
.pd-sync-head { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.pd-sync-title { font-size:12px; font-weight:600; line-height:18px; color:var(--dsw-alias-label-primary); }
.pd-sync-list { display:flex; flex-direction:column; gap:2px; max-height:220px; overflow:auto; }
.pd-sync-item { display:flex; align-items:center; gap:8px; min-width:0; padding:5px 0; font-size:12px; line-height:18px; cursor:pointer; }
.pd-sync-item input { width:15px; height:15px; margin:0; flex:none; accent-color:var(--dsw-alias-brand-primary); }
.pd-sync-name { flex:0 0 auto; max-width:45%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.pd-sync-path { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--dsw-alias-label-secondary); font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:10px; }
.pd-sync-actions { display:flex; justify-content:flex-end; gap:8px; flex-wrap:wrap; }
.pd-item-control > .pd-row { width:100%; }
.pd-item-control > .pd-alert, .pd-item-control > .pd-note { flex:1 1 100%; }
.pd-statusline { display:flex; flex-wrap:wrap; gap:6px; margin-top:0; padding:2px 0 12px; font-size:12px; line-height:18px; color:var(--dsw-alias-label-secondary); }
.pd-status-warn { color:var(--dsw-alias-state-warn-primary); }
.pd-footer { position:sticky; bottom:0; z-index:6; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-top:8px; padding:14px 0; border-top:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); }
.pd-footer-state { display:flex; align-items:center; gap:8px; min-width:0; font-size:12px; color:var(--dsw-alias-label-secondary); }
.pd-footer-dirty { color:var(--dsw-alias-state-warn-primary); font-weight:500; }
.pd-footer-actions { display:flex; align-items:center; gap:8px; }
.pd-switch { display:inline-flex; align-items:center; gap:8px; font-size:13px; line-height:20px; color:var(--dsw-alias-label-primary); cursor:pointer; }
.pd-switch input { width:16px; height:16px; margin:0; flex:none; accent-color:var(--dsw-alias-brand-primary); }
.pd-switch:has(input:disabled) { opacity:.6; cursor:not-allowed; }
.pd-switch-stack { display:flex; flex-direction:column; align-items:flex-start; gap:6px; }
.pd-row { display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0; }
.pd-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; min-width:0; width:100%; }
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
.pd-select { max-width:100%; }
.pd-grow { flex:1 1 auto; min-width:0; width:auto; }
.pd-mono { font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; }
.pd-btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; height:30px; padding:0 12px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; cursor:pointer; transition:border-color .15s ease, opacity .15s ease; white-space:nowrap; }
.pd-btn:hover:not(:disabled) { border-color:var(--dsw-alias-border-l2); }
.pd-btn:disabled { opacity:.5; cursor:not-allowed; }
.pd-btn.pd-btn-small { height:26px; padding:0 9px; font-size:11px; }
.pd-btn-primary { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-label-primary); font-weight:600; }
.pd-btn-primary:hover:not(:disabled) { border-color:var(--dsw-alias-brand-primary); opacity:.88; }
.pd-btn-danger { border-color:var(--dsw-alias-state-error-primary); color:var(--dsw-alias-state-error-primary); }
.pd-btn-danger:hover:not(:disabled) { border-color:var(--dsw-alias-state-error-primary); opacity:.85; }
.pd-btn:focus-visible, .pd-input:focus-visible, .pd-side-btn:focus-visible, .pd-task-badge:focus-visible, .pd-side-ws:focus-visible, .pd-switch input:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
.pd-badge { display:inline-flex; align-items:center; padding:2px 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:999px; font-size:11px; color:var(--dsw-alias-label-secondary); white-space:nowrap; }
.pd-badge-ok { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); }
.pd-badge-warn { color:var(--dsw-alias-state-warn-primary); border-color:var(--dsw-alias-state-warn-primary); }
.pd-badge-idle { color:var(--dsw-alias-state-idle-primary); border-color:var(--dsw-alias-state-idle-primary); }
.pd-alert { padding:8px 12px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; font-size:12px; overflow-wrap:anywhere; }
.pd-alert-error { color:var(--dsw-alias-state-error-primary); border-color:var(--dsw-alias-state-error-primary); background:var(--dsw-alias-bg-layer-1); }
.pd-alert-ok { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); background:var(--dsw-alias-bg-layer-1); }
.pd-alert-warn { color:var(--dsw-alias-state-warn-primary); border-color:var(--dsw-alias-state-warn-primary); background:var(--dsw-alias-bg-layer-1); }
.pd-note { margin:0; font-size:11px; color:var(--dsw-alias-label-secondary); }
.pd-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; padding:26px 16px; border:1px dashed var(--dsw-alias-border-l1); border-radius:10px; color:var(--dsw-alias-label-secondary); font-size:12px; text-align:center; }
.pd-spinner { width:14px; height:14px; flex:none; border-radius:50%; border:2px solid var(--dsw-alias-border-l2); border-top-color:var(--dsw-alias-brand-primary); animation:pd-spin .8s linear infinite; }
@keyframes pd-spin { to { transform:rotate(360deg); } }
.pd-header-actions { display:flex; align-items:center; gap:8px; position:relative; flex:none; }
.pd-side-btn { display:inline-flex; align-items:center; justify-content:center; gap:5px; height:26px; padding:0 9px; border:0; border-radius:8px; background:var(--dsh-claude-chip, var(--dsw-alias-bg-layer-2)); color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; font-weight:500; line-height:1; white-space:nowrap; cursor:pointer; transition:background-color .15s ease, color .15s ease; }
.pd-side-btn:hover:not(:disabled) { background:var(--dsw-alias-interactive-bg-hover, var(--dsh-claude-chip, var(--dsw-alias-bg-layer-1))); }
.pd-side-btn:disabled { opacity:.45; cursor:not-allowed; }
.pd-side-btn.pd-side-active { background:var(--dsw-alias-interactive-bg-hover, var(--dsh-claude-chip, var(--dsw-alias-bg-layer-2))); color:var(--dsw-alias-brand-primary); }
.pd-side-btn-label { white-space:nowrap; }
.pd-task-badge { display:inline-flex !important; visibility:visible !important; opacity:1 !important; align-items:center !important; justify-content:center !important; width:26px !important; height:26px !important; padding:0 !important; border:0 !important; border-radius:999px !important; background:transparent !important; color:var(--dsw-alias-label-secondary); font:inherit; cursor:pointer; flex:none; transition:background-color .15s ease; }
.pd-task-badge:hover { background:var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-bg-layer-2)) !important; }
.pd-task-running { color:var(--dsw-alias-state-warn-primary); border-color:var(--dsw-alias-state-warn-primary); }
.pd-task-done { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); }
.pd-task-error { color:var(--dsw-alias-state-error-primary); border-color:var(--dsw-alias-state-error-primary); }
.pd-task-pop.pd-task-running, .pd-task-pop.pd-task-done, .pd-task-pop.pd-task-error { color:var(--dsw-alias-label-primary); }
.pd-task-dot { display:inline-block; width:8px; height:8px; flex:none; border-radius:50%; background:currentColor; }
.pd-task-badge.pd-task-running .pd-task-dot, .pd-task-pop.pd-task-running .pd-task-dot { background:var(--dsw-alias-state-warn-primary) !important; }
.pd-task-badge.pd-task-done .pd-task-dot, .pd-task-pop.pd-task-done .pd-task-dot { background:var(--dsw-alias-state-success-primary) !important; }
.pd-task-badge.pd-task-error .pd-task-dot, .pd-task-pop.pd-task-error .pd-task-dot { background:var(--dsw-alias-state-error-primary) !important; }
.pd-task-running .pd-task-dot { animation:pd-task-pulse 1.2s ease-in-out infinite; }
@keyframes pd-task-pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:.35; transform:scale(.75); } }
.pd-task-pop { display:flex; flex-direction:column; overflow:hidden; border:1px solid var(--dsw-alias-border-l1); border-radius:var(--dsw-radius-lg, 10px); background:var(--dsw-specific-menu, var(--dsw-alias-bg-layer-1)); color:var(--dsw-alias-label-primary); box-shadow:var(--dsw-elevation-prominent, 0 14px 38px rgba(0,0,0,.28)); backdrop-filter:var(--dsw-menu-backdrop-filter, none); -webkit-backdrop-filter:var(--dsw-menu-backdrop-filter, none); }
.pd-task-heading { display:flex; align-items:center; gap:7px; min-width:0; }
.pd-task-headright { display:flex; align-items:center; gap:7px; flex:none; }
.pd-side-head { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 12px; border-bottom:1px solid var(--dsw-alias-border-l1); background:transparent; }
.pd-side-title { font-size:13px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.pd-side-close { padding:0 4px; border:0; border-radius:4px; background:transparent; color:var(--dsw-alias-label-secondary); font-size:18px; line-height:22px; cursor:pointer; }
.pd-side-close:hover { background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.pd-side-body { display:flex; flex-direction:column; flex:1 1 auto; gap:8px; padding:10px 12px; overflow:auto; min-height:0; }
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
.pd-side-log { margin:0; max-height:240px; overflow:auto; padding:8px 9px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-markdown-code-block, var(--dsw-alias-bg-base)); color:var(--dsw-alias-label-primary); font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:11px; font-weight:400; line-height:1.5; white-space:pre-wrap; overflow-wrap:anywhere; }
.pd-side-foot { display:flex; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:8px; padding:8px 12px; border-top:1px solid var(--dsw-alias-border-l1); background:transparent; }
@media (max-width:720px) { .pd-side-btn-label { display:none; } .pd-side-btn { width:26px; padding:0; } }
@media (max-width:600px) { .pd-grid { grid-template-columns:1fr; } }
@media (max-width:560px) { .pd-item { flex-direction:column; gap:8px; } .pd-item-text { flex:none; } .pd-item-control { width:100%; flex:none; justify-content:flex-start; } .pd-footer-actions { width:100%; justify-content:flex-end; } }
@media (prefers-reduced-motion:reduce) { .pd-task-running .pd-task-dot, .pd-spinner { animation:none; } }
`

    function ensureStyles() {
      if (typeof document === 'undefined') return
      let style = document.getElementById(STYLE_ID)
      if (!style) {
        style = document.createElement('style')
        style.id = STYLE_ID
        document.head.appendChild(style)
      }
      if (style.textContent !== CSS) style.textContent = CSS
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
      if (!data || typeof data !== 'object') throw new Error('接口响应格式无效')
      if (!response.ok) {
        const error = new Error(data.error || `HTTP ${response.status}`)
        error.status = response.status
        throw error
      }
      if (data.ok === false && !Array.isArray(data.steps) && !Array.isArray(data.results) && !Array.isArray(data.workspaces)) {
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

      return { errors, count: Object.keys(errors).length }
    }

    function validateRemoteUrl(value) {
      const url = String(value || '').trim()
      if (!url) return ''
      if (url.length > 2000) return '链接过长'
      if (url.startsWith('-') || /[\s\u0000-\u001f]/.test(url)) return '链接不能包含空白字符，且不能以 - 开头'
      return ''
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

    function Badge({ kind, children }) {
      return h('span', { className: 'pd-badge pd-badge-' + kind }, children)
    }

    function SettingRow(props) {
      return h('div', { className: 'pd-item' + (props.block ? ' pd-item-block' : '') },
        h('div', { className: 'pd-item-text' },
          h('span', { className: 'pd-item-label' }, props.label),
          props.hint ? h('span', { className: 'pd-item-hint' }, props.hint) : null,
        ),
        h('div', { className: 'pd-item-control' }, props.children),
      )
    }

    function Switch(props) {
      return h('label', { className: 'pd-switch' },
        h('input', {
          type: 'checkbox',
          checked: Boolean(props.checked),
          disabled: Boolean(props.disabled),
          onChange: (event) => props.onChange(event.target.checked),
        }),
        h('span', null, props.children),
      )
    }

    function StatusLine(props) {
      if (props.loading) return h('div', { className: 'pd-statusline' }, '正在读取仓库状态…')
      if (props.error) return h('div', { className: 'pd-statusline pd-status-warn' }, '状态读取失败：' + props.error)
      const status = props.status
      if (!status) return null
      const parts = []
      if (status.detached) parts.push('detached HEAD')
      else if (status.branch) parts.push(status.branch)
      if (status.upstream) parts.push('追踪 ' + status.upstream)
      else parts.push('未设置 upstream')
      if (status.upstream) parts.push('↑' + (status.ahead || 0) + ' ↓' + (status.behind || 0))
      parts.push(status.dirty > 0 ? status.dirty + ' 个改动' : '工作区干净')
      return h('div', { className: 'pd-statusline' }, parts.join(' · '))
    }

    function GitRows(props) {
      const draft = props.draft
      const disabled = props.disabled
      const branchInfo = props.branchInfo
      const commitAi = props.commitAi
      const remoteItems = Array.isArray(props.remotes) ? props.remotes : []
      const remoteNames = []
      for (const item of remoteItems) {
        if (item && item.name && remoteNames.indexOf(item.name) < 0) remoteNames.push(item.name)
      }
      if (draft.remote && remoteNames.indexOf(draft.remote) < 0) remoteNames.push(draft.remote)
      const branchNames = []
      for (const name of branchInfo.branches) {
        if (name && branchNames.indexOf(name) < 0) branchNames.push(name)
      }
      if (draft.branch && branchNames.indexOf(draft.branch) < 0) branchNames.push(draft.branch)
      const currentRemoteListed = remoteItems.some((item) => item.name === draft.remote)
      const branchHint = branchInfo.loading
        ? '正在读取本地分支…'
        : branchInfo.error
          ? '读取失败：' + branchInfo.error
          : '留空使用当前分支'
      const remoteHint = props.remotesLoading
        ? '正在读取远程仓库…'
        : props.remotesError
          ? '读取失败：' + props.remotesError
          : remoteItems.length === 0
            ? '没有远程仓库；填写链接创建 ' + (draft.remote || 'origin')
            : '来自 git remote'
      const linkHint = props.remotesLoading
        ? '正在读取远程仓库…'
        : draft.remote && !currentRemoteListed
          ? '保存时用此链接创建'
          : '保存时写入 fetch/push 地址；留空不修改'
      const commitBaseHint = commitAi.loading
        ? '正在生成…'
        : commitAi.model
          ? '已用 ' + commitAi.model + ' 生成'
          : commitAi.error
            ? '生成失败：' + commitAi.error
            : props.legacyMessage
              ? '旧版占位文案，推送时会重新生成'
              : '留空由 AI 生成'
      const commitHint = String(draft.commitMessage || '').length > 500
        ? commitBaseHint + '（超过 500 字符会截断）'
        : commitBaseHint
      const remoteTest = props.remoteTest || { busy: false, error: '', notice: '' }
      const remoteExists = remoteItems.some((item) => item.name === draft.remote)
      const canTest = Boolean(String(props.remoteUrl || '').trim() || (draft.remote && remoteExists))
      return h(React.Fragment, null,
        h(SettingRow, {
          label: '远程仓库',
          hint: props.errors.remote ? h('span', { className: 'pd-field-error' }, props.errors.remote) : remoteHint,
        },
          h('select', {
            className: 'pd-input pd-select',
            'aria-label': '远程仓库',
            value: draft.remote || '',
            disabled: disabled || props.remotesLoading,
            'aria-invalid': props.errors.remote ? 'true' : undefined,
            onChange: (event) => props.onRemoteChange(event.target.value),
          },
            draft.remote ? null : h('option', { value: '' }, '选择远程仓库'),
            remoteNames.length === 0 ? h('option', { value: '' }, '（未配置远程仓库）') : null,
            remoteNames.map((name) => h('option', { key: name, value: name },
              name === draft.remote && !currentRemoteListed ? name + '（未配置）' : name,
            )),
          ),
        ),
        h(SettingRow, {
          block: true,
          label: '远程仓库链接',
          hint: props.remoteUrlError ? h('span', { className: 'pd-field-error' }, props.remoteUrlError) : linkHint,
        },
          h('div', { className: 'pd-row' },
            h(TextInput, {
              value: props.remoteUrl,
              disabled,
              className: 'pd-mono pd-grow',
              'aria-label': '远程仓库链接',
              placeholder: 'git@github.com:user/repo.git',
              spellCheck: false,
              onBlur: () => props.onRemoteUrlBlur(),
              onChange: (value) => props.onRemoteUrlChange(value),
              'aria-invalid': props.remoteUrlError ? 'true' : undefined,
            }),
            h('button', {
              type: 'button',
              className: 'pd-btn pd-btn-small',
              disabled: disabled || remoteTest.busy || !canTest,
              title: '用 git ls-remote 测试连接',
              onClick: () => props.onTestRemote(),
            }, remoteTest.busy ? '测试中…' : '测试连接'),
          ),
          remoteTest.error ? h('div', { className: 'pd-alert pd-alert-error', role: 'alert' }, remoteTest.error) : null,
          remoteTest.notice ? h('div', { className: 'pd-alert pd-alert-ok', role: 'status' }, remoteTest.notice) : null,
        ),
        h(SettingRow, {
          label: '分支',
          hint: props.errors.branch ? h('span', { className: 'pd-field-error' }, props.errors.branch) : branchHint,
        },
          h('select', {
            className: 'pd-input pd-select',
            'aria-label': '分支',
            value: draft.branch || '',
            disabled: disabled || branchInfo.loading,
            'aria-invalid': props.errors.branch ? 'true' : undefined,
            onChange: (event) => props.onUpdate('branch', event.target.value),
          },
            h('option', { value: '' }, branchInfo.current ? '当前分支（' + branchInfo.current + '）' : '当前分支（自动）'),
            branchNames.map((name) => h('option', { key: name, value: name },
              name === branchInfo.current ? name + '（当前）' : name,
            )),
          ),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-small',
            disabled: disabled || branchInfo.loading,
            onClick: () => props.onRefreshBranches(),
          }, branchInfo.loading ? '读取中…' : '刷新'),
        ),
        h('div', { className: 'pd-subgroup-title' }, '提交与推送'),
        h(SettingRow, { block: true, label: '提交信息', hint: commitHint },
          h('div', { className: 'pd-row' },
            h(TextInput, {
              value: draft.commitMessage,
              disabled,
              className: 'pd-grow',
              'aria-label': '提交信息',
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
        h(SettingRow, { label: '提交范围', hint: '全部 / 已跟踪 / 仅暂存' },
          h('select', {
            className: 'pd-input pd-select',
            'aria-label': '提交范围',
            value: draft.commitScope || 'all',
            disabled,
            onChange: (event) => props.onUpdate('commitScope', event.target.value),
          },
            h('option', { value: 'all' }, '全部改动'),
            h('option', { value: 'tracked' }, '已跟踪文件'),
            h('option', { value: 'staged' }, '仅已暂存'),
          ),
        ),
        h(SettingRow, { label: '提交选项', hint: '提交信息末尾添加 Signed-off-by' },
          h(Switch, {
            checked: draft.signOff === true,
            disabled,
            onChange: (value) => props.onUpdate('signOff', value),
          }, '添加 Signed-off-by'),
        ),
        h(SettingRow, { label: '推送选项', hint: '仅对本插件的推送生效' },
          h('div', { className: 'pd-switch-stack' },
            h(Switch, {
              checked: draft.pushFollowTags === true,
              disabled,
              onChange: (value) => props.onUpdate('pushFollowTags', value),
            }, '跟随标签（--follow-tags）'),
            h(Switch, {
              checked: draft.pushSetUpstream === true,
              disabled,
              onChange: (value) => props.onUpdate('pushSetUpstream', value),
            }, '首次推送设置 upstream（-u）'),
          ),
        ),
      )
    }

    function CredentialsRows(props) {
      const data = props.data
      const configured = data && data.configured === true
      const git = !data || data.git !== false
      const working = props.loading || Boolean(props.busy)
      const compact = git && configured && !props.editing
      const messages = h(React.Fragment, null,
        props.error ? h('div', { className: 'pd-alert pd-alert-error', role: 'alert' }, props.error) : null,
        props.notice ? h('div', { className: 'pd-alert pd-alert-' + props.notice.kind, role: 'status' }, props.notice.text) : null,
      )
      if (!git) {
        return h(React.Fragment, null,
          h(SettingRow, { label: 'HTTPS 凭据', hint: '当前工作区不是 Git 仓库，无法配置 HTTPS 凭据' },
            h(Badge, { kind: 'idle' }, '不可用'),
          ),
          data && data.remoteError ? h('p', { className: 'pd-note' }, '远程读取提示：' + data.remoteError) : null,
          messages,
        )
      }
      const detailLine = data && data.credentialFile
        ? h('p', { className: 'pd-note pd-cred-detail' }, '凭据文件：.git/.git-credentials')
        : null
      const syncTargets = Array.isArray(props.syncTargets) ? props.syncTargets : []
      const syncIds = Array.isArray(props.syncIds) ? props.syncIds : []
      const syncPanel = props.syncOpen ? h('div', { className: 'pd-sync-panel' },
        h('div', { className: 'pd-sync-head' },
          h('span', { className: 'pd-sync-title' }, '同步到指定工作区'),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-small',
            disabled: working,
            onClick: () => props.onCloseSync(),
          }, '关闭'),
        ),
        syncTargets.length === 0
          ? h('p', { className: 'pd-note' }, '没有可同步的 Git 工作区。')
          : h('div', { className: 'pd-sync-list' },
              syncTargets.map((item) => h('label', { key: item.id, className: 'pd-sync-item' },
                h('input', {
                  type: 'checkbox',
                  checked: syncIds.indexOf(item.id) >= 0,
                  disabled: working,
                  onChange: () => props.onToggleSync(item.id),
                }),
                h('span', { className: 'pd-sync-name', title: item.title || item.path }, item.title || item.path),
                h('span', { className: 'pd-sync-path', title: item.path }, item.path),
              )),
            ),
        h('div', { className: 'pd-sync-actions' },
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-small',
            disabled: working || syncTargets.length === 0,
            onClick: () => props.onSelectAllSync(),
          }, '全选'),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-small',
            disabled: working || syncIds.length === 0,
            onClick: () => props.onClearSync(),
          }, '清空'),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-primary',
            disabled: working || syncIds.length === 0,
            onClick: () => props.onSync(),
          }, working ? '同步中…' : '同步 ' + syncIds.length + ' 个'),
        ),
      ) : null
      if (compact) {
        return h(React.Fragment, null,
          h(SettingRow, {
            block: true,
            label: 'HTTPS 凭据',
            hint: '已保存 ' + ((data && data.username) || props.username || '凭据') + ' · ' + ((data && data.httpsHost) || 'HTTPS'),
          },
            h(Badge, { kind: 'ok' }, '已配置'),
            h('button', {
              type: 'button',
              className: 'pd-btn pd-btn-small',
              disabled: working,
              onClick: () => props.onTest(),
            }, props.busy === '/git-credentials/test' ? '测试中…' : '测试连接'),
            h('button', {
              type: 'button',
              className: 'pd-btn pd-btn-small',
              disabled: working || syncTargets.length === 0 || !String(props.username || '').trim(),
              title: '选择要同步凭据的工作区',
              onClick: () => props.onOpenSync(),
            }, '同步到指定工作区'),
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
          detailLine,
          syncPanel,
          messages,
        )
      }
      return h(React.Fragment, null,
        h(SettingRow, {
          block: true,
          label: 'HTTPS 凭据',
          hint: configured
            ? '留空 Token 可沿用已保存凭据'
            : 'Token 只写入 .git/.git-credentials（600）',
        },
          h('div', { className: 'pd-grid' },
            h(Field, { label: 'Git 用户名', hint: '代码托管平台的登录名' },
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
          h('div', { className: 'pd-item-actions' },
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
              disabled: props.disabled || working || !String(props.username || '').trim() || (!props.token && !configured) || syncTargets.length === 0,
              title: '选择要保存凭据的工作区',
              onClick: () => props.onOpenSync(),
            }, '保存到指定工作区'),
            configured ? h('button', {
              type: 'button',
              className: 'pd-btn',
              disabled: working,
              onClick: () => props.onCancel(),
            }, '取消') : null,
          ),
          detailLine,
          syncPanel,
          data && data.remoteError ? h('p', { className: 'pd-note' }, '远程读取提示：' + data.remoteError) : null,
          props.loading && !data ? h('p', { className: 'pd-note' }, '正在读取凭据状态…') : null,
          messages,
        ),
      )
    }

    function GlobalModelRow(props) {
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
      return h(SettingRow, {
        block: true,
        label: 'AI 提交模型',
        hint: '全局生效，所有工作区共用；用于生成提交信息',
      },
        h('div', { className: 'pd-grid' },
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
        ),
        h('div', { className: 'pd-item-actions' },
          h(Badge, { kind: badgeKind }, badgeText),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-primary',
            disabled: props.loading || props.busy || !props.dirty || !value.provider || !value.model,
            onClick: () => props.onSave(),
          }, props.busy ? '保存中…' : '保存模型'),
        ),
        unavailable
          ? h('p', { className: 'pd-note pd-status-warn' }, '已保存的模型当前不在服务商列表中，推送生成时可能失败。')
          : null,
        catalog.length === 0 && !props.loading
          ? h('p', { className: 'pd-note' }, value.provider && value.model
              ? '未能读取可用模型列表；已保存的模型保持不变。'
              : '当前环境没有可用模型；配置好模型服务后再回来选择。')
          : h('p', { className: 'pd-note' }, props.dirty
              ? '有未保存的修改。'
              : (value.provider && value.model ? '生成提交信息时使用此模型。' : '未指定时，提交会使用默认文案。')),
        props.error ? h('div', { className: 'pd-alert pd-alert-error', role: 'alert' }, props.error) : null,
        props.notice ? h('div', { className: 'pd-alert pd-alert-ok', role: 'status' }, props.notice) : null,
      )
    }

    function SaveFooter(props) {
      return h('div', { className: 'pd-footer' },
        h('div', { className: 'pd-footer-state' },
          props.busy === 'save'
            ? '正在保存工作区配置…'
            : props.dirty
              ? h('span', { className: 'pd-footer-dirty' }, '工作区配置有未保存的修改')
              : '工作区配置已保存',
        ),
        h('div', { className: 'pd-footer-actions' },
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

    function GitIdentityRow(props) {
      const value = props.value || { name: '', email: '' }
      const name = String(value.name || '')
      const email = String(value.email || '')
      const configured = Boolean(name.trim() && email.trim())
      const disabled = props.loading || props.busy
      return h(SettingRow, {
        block: true,
        label: 'Git 提交身份',
        hint: '写入全局 git 配置（~/.gitconfig），所有仓库默认使用',
      },
        h('div', { className: 'pd-grid' },
          h(Field, { label: '用户名' },
            h(TextInput, {
              value: name,
              disabled,
              placeholder: 'Your Name',
              autoComplete: 'name',
              onChange: (value) => props.onChange('name', value),
            }),
          ),
          h(Field, { label: '邮箱' },
            h(TextInput, {
              value: email,
              disabled,
              placeholder: 'you@example.com',
              autoComplete: 'email',
              spellCheck: false,
              onChange: (value) => props.onChange('email', value),
            }),
          ),
        ),
        h('div', { className: 'pd-item-actions' },
          h(Badge, { kind: configured ? 'ok' : 'idle' }, configured ? '已配置' : '未配置'),
          h('button', {
            type: 'button',
            className: 'pd-btn pd-btn-primary',
            disabled: disabled || !props.dirty || !name.trim() || !email.trim(),
            onClick: () => props.onSave(),
          }, props.busy ? '保存中…' : '保存身份'),
        ),
        h('p', { className: 'pd-note' }, '对应 git config --global user.name / user.email；仓库本地配置会覆盖全局。'),
        props.error ? h('div', { className: 'pd-alert pd-alert-error', role: 'alert' }, props.error) : null,
        props.notice ? h('div', { className: 'pd-alert pd-alert-ok', role: 'status' }, props.notice) : null,
      )
    }

    function PushSettingsSection() {
      ensureStyles()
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
      const [branchInfo, setBranchInfo] = useState({ branches: [], current: '', loading: false, error: '' })
      const [remotes, setRemotes] = useState({ loading: false, error: '', items: [] })
      const [remoteUrl, setRemoteUrl] = useState('')
      const [repoStatus, setRepoStatus] = useState({ loading: false, error: '', status: null })
      const [remoteTest, setRemoteTest] = useState({ busy: false, error: '', notice: '' })
      const [commitAi, setCommitAi] = useState({ loading: false, error: '', model: '' })
      const [gitCred, setGitCred] = useState({ loading: false, error: '', data: null, busy: '' })
      const [credUsername, setCredUsername] = useState('')
      const [credToken, setCredToken] = useState('')
      const [credEditing, setCredEditing] = useState(false)
      const [credConfirmClear, setCredConfirmClear] = useState(false)
      const [credSyncOpen, setCredSyncOpen] = useState(false)
      const [credSyncIds, setCredSyncIds] = useState([])
      const [credNotice, setCredNotice] = useState(null)
      const [globalModel, setGlobalModel] = useState({ provider: '', model: '', reasoningEffort: '' })
      const [savedGlobalModel, setSavedGlobalModel] = useState({ provider: '', model: '', reasoningEffort: '' })
      const [modelCatalog, setModelCatalog] = useState([])
      const [modelLoading, setModelLoading] = useState(false)
      const [modelBusy, setModelBusy] = useState(false)
      const [modelError, setModelError] = useState('')
      const [modelNotice, setModelNotice] = useState(null)
      const [gitIdentity, setGitIdentity] = useState({ name: '', email: '' })
      const [savedGitIdentity, setSavedGitIdentity] = useState({ name: '', email: '' })
      const [identityLoading, setIdentityLoading] = useState(false)
      const [identityBusy, setIdentityBusy] = useState(false)
      const [identityError, setIdentityError] = useState('')
      const [identityNotice, setIdentityNotice] = useState(null)
      const branchRequestRef = useRef(0)
      const remotesRequestRef = useRef(0)
      const statusRequestRef = useRef(0)
      const remoteTestRequestRef = useRef(0)
      const gitCredRequestRef = useRef(0)
      const commitRequestRef = useRef(0)
      const draftRef = useRef(null)
      const rootRef = useRef(null)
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
            config: { ...current },
            remoteUrl: String(remoteUrl || '').trim(),
          })
          const next = { ...data.config }
          applyDraft(next)
          setSavedDraft(next)
          setWorkspaces((previous) => previous.map((item) => (
            item.id === selectedId ? { ...item, config: { ...data.config } } : item
          )))
          if (Array.isArray(data.remotes)) {
            setRemotes({ loading: false, error: '', items: data.remotes })
            const savedRemote = data.remotes.find((item) => item.name === next.remote)
            setRemoteUrl(savedRemote ? (savedRemote.pushUrl || savedRemote.url || '') : '')
          }
          setDirty(false)
          if (!options.quiet) setNotice({ kind: 'ok', text: '设置已保存。' })
          return next
        } catch (caught) {
          setError(caught.message)
          throw caught
        }
      }, [selectedId, applyDraft, remoteUrl])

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
        setCredSyncOpen(false)
        setCredSyncIds([])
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

      const loadGitIdentity = useCallback(async () => {
        setIdentityLoading(true)
        setIdentityError('')
        try {
          const data = await request('GET', '/git-identity')
          const identity = data && data.identity ? data.identity : {}
          const value = {
            name: typeof identity.name === 'string' ? identity.name : '',
            email: typeof identity.email === 'string' ? identity.email : '',
          }
          setGitIdentity(value)
          setSavedGitIdentity(value)
        } catch (caught) {
          setIdentityError(caught.message)
        } finally {
          setIdentityLoading(false)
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

      const loadRemotes = useCallback(async (workspaceId) => {
        const token = remotesRequestRef.current + 1
        remotesRequestRef.current = token
        if (!workspaceId) {
          setRemotes({ loading: false, error: '', items: [] })
          setRemoteUrl('')
          return
        }
        setRemotes((previous) => ({ ...previous, loading: true, error: '' }))
        try {
          const data = await request('GET', '/remotes?workspaceId=' + encodeURIComponent(workspaceId))
          if (remotesRequestRef.current !== token) return
          const items = Array.isArray(data.remotes) ? data.remotes : []
          setRemotes({ loading: false, error: '', items })
          const current = draftRef.current && draftRef.current.remote ? draftRef.current.remote : ''
          const found = items.find((item) => item.name === current)
          setRemoteUrl(found ? (found.pushUrl || found.url || '') : '')
        } catch (caught) {
          if (remotesRequestRef.current !== token) return
          setRemotes({ loading: false, error: caught.message, items: [] })
        }
      }, [])

      const loadStatus = useCallback(async (workspaceId) => {
        const token = statusRequestRef.current + 1
        statusRequestRef.current = token
        if (!workspaceId) {
          setRepoStatus({ loading: false, error: '', status: null })
          return
        }
        setRepoStatus((previous) => ({ ...previous, loading: true, error: '' }))
        try {
          const data = await request('GET', '/status?workspaceId=' + encodeURIComponent(workspaceId))
          if (statusRequestRef.current !== token) return
          setRepoStatus({
            loading: false,
            error: '',
            status: data && data.status && typeof data.status === 'object' ? data.status : null,
          })
        } catch (caught) {
          if (statusRequestRef.current !== token) return
          setRepoStatus({ loading: false, error: caught.message, status: null })
        }
      }, [])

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
          const next = workspace ? { ...workspace.config } : null
          applyDraft(next)
          setSavedDraft(next)
          setTouched({})
          setShowAllErrors(false)
          commitRequestRef.current += 1
          setCommitAi({ loading: false, error: '', model: '' })
          setCredEditing(false)
          setCredConfirmClear(false)
          setCredNotice(null)
          setRemotes({ loading: false, error: '', items: [] })
          setRemoteUrl('')
          setRepoStatus({ loading: false, error: '', status: null })
          remoteTestRequestRef.current += 1
          setRemoteTest({ busy: false, error: '', notice: '' })
          setDirty(false)
          setNotice(null)
          if (id) saveSelectedId(id)
          void loadBranches(id)
          void loadGitCred(id)
          void loadRemotes(id)
          void loadStatus(id)
        } catch (caught) {
          setError(caught.message)
          setNotice(null)
        } finally {
          setLoading(false)
        }
      }, [applyDraft, loadBranches, loadGitCred, loadRemotes, loadStatus])

      useEffect(() => {
        void loadGlobalModel()
        void loadGitIdentity()
        void load()
      }, [load, loadGlobalModel, loadGitIdentity])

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

      const updateIdentity = useCallback((key, value) => {
        setGitIdentity((previous) => ({ ...previous, [key]: value }))
        setIdentityError('')
        setIdentityNotice(null)
      }, [])

      const saveGitIdentity = useCallback(async () => {
        const name = String(gitIdentity.name || '').trim()
        const email = String(gitIdentity.email || '').trim()
        if (!name) {
          setIdentityError('请填写 Git 用户名。')
          return
        }
        if (!email || !/^[^\s@]+@[^\s@]+$/.test(email)) {
          setIdentityError('Git 邮箱格式无效。')
          return
        }
        setIdentityBusy(true)
        setIdentityError('')
        setIdentityNotice(null)
        try {
          const data = await request('POST', '/git-identity', { name, email })
          const identity = data && data.identity ? data.identity : { name, email }
          const value = {
            name: typeof identity.name === 'string' ? identity.name : name,
            email: typeof identity.email === 'string' ? identity.email : email,
          }
          setGitIdentity(value)
          setSavedGitIdentity(value)
          setIdentityNotice('Git 提交身份已保存到全局配置。')
        } catch (caught) {
          setIdentityError(caught.message)
        } finally {
          setIdentityBusy(false)
        }
      }, [gitIdentity])

      const markTouched = useCallback((key) => {
        setTouched((previous) => (previous[key] ? previous : { ...previous, [key]: true }))
      }, [])

      const updateRemoteUrl = useCallback((value) => {
        remoteTestRequestRef.current += 1
        setRemoteTest({ busy: false, error: '', notice: '' })
        setRemoteUrl(value)
        setDirty(true)
        setNotice(null)
      }, [])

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
        if (!selectedId) return null
        setCredNotice(null)
        setGitCred((previous) => ({ ...previous, error: '', busy: subpath }))
        try {
          const data = await request('POST', subpath, { workspaceId: selectedId, ...extra })
          const results = Array.isArray(data.workspaces) ? data.workspaces : []
          const failed = results.filter((item) => !item.ok)
          const done = results.filter((item) => item.ok && !item.skipped).length
          const scoped = Array.isArray(extra.workspaceIds)
          let text = '操作完成。'
          let kind = 'ok'
          if (subpath.endsWith('/save')) {
            if (failed.length > 0) {
              kind = 'error'
              text = '已保存 ' + done + ' 个 Git 仓库，' + failed.length + ' 个失败：' + failed.map((item) => item.title + '：' + item.error).join('；')
            } else {
              text = scoped
                ? '已保存到 ' + done + ' 个指定工作区。'
                : extra.all
                  ? '已保存 ' + done + ' 个 Git 仓库的凭据。'
                  : 'HTTPS 凭据已保存。'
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
          if (failed.length === 0) {
            await loadGitCred(selectedId)
          }
          if ((subpath.endsWith('/save') || subpath.endsWith('/clear')) && failed.length === 0) {
            setCredToken('')
            setCredEditing(false)
            setCredConfirmClear(false)
          }
          setGitCred((previous) => ({ ...previous, busy: '' }))
          setCredNotice({ kind, text })
          return data
        } catch (caught) {
          if (typeof window !== 'undefined') window.clearTimeout(clearTimerRef.current)
          setCredConfirmClear(false)
          setGitCred((previous) => ({ ...previous, busy: '', error: caught.message }))
          return null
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

      const openCredSync = useCallback(() => {
        setCredSyncIds([])
        setCredSyncOpen(true)
      }, [])

      const closeCredSync = useCallback(() => {
        setCredSyncOpen(false)
      }, [])

      const toggleCredSync = useCallback((id) => {
        setCredSyncIds((previous) => (
          previous.indexOf(id) >= 0 ? previous.filter((item) => item !== id) : [...previous, id]
        ))
      }, [])

      const selectAllCredSync = useCallback(() => {
        setCredSyncIds(workspaces.filter((item) => item.git !== false).map((item) => item.id))
      }, [workspaces])

      const clearCredSync = useCallback(() => {
        setCredSyncIds([])
      }, [])

      const syncCredentials = useCallback(async () => {
        if (!selectedId || credSyncIds.length === 0) return
        const data = await gitCredAction('/git-credentials/save', {
          username: credUsername.trim(),
          token: credToken,
          workspaceIds: credSyncIds,
        })
        if (!data) return
        const results = Array.isArray(data.workspaces) ? data.workspaces : []
        if (results.every((item) => item.ok)) {
          setCredSyncOpen(false)
          setCredSyncIds([])
        }
      }, [selectedId, credSyncIds, credUsername, credToken, gitCredAction])

      const testRemote = useCallback(async () => {
        if (!selectedId) return
        const token = remoteTestRequestRef.current + 1
        remoteTestRequestRef.current = token
        setRemoteTest({ busy: true, error: '', notice: '' })
        try {
          const data = await request('POST', '/test-remote', {
            workspaceId: selectedId,
            remote: draftRef.current ? draftRef.current.remote : '',
            url: String(remoteUrl || '').trim(),
          })
          if (remoteTestRequestRef.current !== token) return
          const count = Number.isInteger(data && data.count) ? data.count : 0
          setRemoteTest({ busy: false, error: '', notice: '连接成功：找到 ' + count + ' 个分支。' })
        } catch (caught) {
          if (remoteTestRequestRef.current !== token) return
          setRemoteTest({ busy: false, error: caught.message, notice: '' })
        }
      }, [selectedId, remoteUrl])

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
        const next = workspace ? { ...workspace.config } : null
        applyDraft(next)
        setSavedDraft(next)
        setTouched({})
        setShowAllErrors(false)
        commitRequestRef.current += 1
        setCommitAi({ loading: false, error: '', model: '' })
        setCredEditing(false)
        setCredConfirmClear(false)
        setCredNotice(null)
        setRemotes({ loading: false, error: '', items: [] })
        setRemoteUrl('')
        setRepoStatus({ loading: false, error: '', status: null })
        remoteTestRequestRef.current += 1
        setRemoteTest({ busy: false, error: '', notice: '' })
        setDirty(false)
        setError('')
        setNotice(autoSaved ? { kind: 'ok', text: '已保存当前工作区的修改。' } : null)
        saveSelectedId(id)
        void loadBranches(id)
        void loadGitCred(id)
        void loadRemotes(id)
        void loadStatus(id)
      }, [selectedId, dirty, workspaces, applyDraft, saveDraft, loadBranches, loadGitCred, loadRemotes, loadStatus])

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
        applyDraft({ ...savedDraft })
        const restoredRemote = remotes.items.find((item) => item.name === savedDraft.remote)
        setRemoteUrl(restoredRemote ? (restoredRemote.pushUrl || restoredRemote.url || '') : '')
        remoteTestRequestRef.current += 1
        setRemoteTest({ busy: false, error: '', notice: '' })
        setTouched({})
        setShowAllErrors(false)
        setDirty(false)
        setError('')
        setNotice({ kind: 'ok', text: '已恢复到上次保存的配置。' })
      }, [savedDraft, remotes.items, applyDraft])

      const onSave = useCallback(async () => {
        if (!draftRef.current) return
        const result = validateDraft(draftRef.current)
        const remoteUrlError = validateRemoteUrl(remoteUrl)
        const errorCount = result.count + (remoteUrlError ? 1 : 0)
        if (errorCount > 0) {
          setShowAllErrors(true)
          setNotice({ kind: 'error', text: '请先修正 ' + errorCount + ' 处配置后再保存。' })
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
          void loadGitCred(selectedId)
          void loadStatus(selectedId)
        } catch {} finally {
          setBusy(null)
        }
      }, [saveDraft, remoteUrl, selectedId, loadGitCred, loadStatus])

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
      const syncTargets = workspaces.filter((item) => item.git !== false)
      const selectedWorkspace = workspaces.find((item) => item.id === selectedId) || null
      const disabled = busy !== null || loading
      const validation = validateDraft(draft)
      const fieldErrors = {}
      if (draft) {
        Object.keys(validation.errors).forEach((key) => {
          if (showAllErrors || touched[key]) fieldErrors[key] = validation.errors[key]
        })
      }
      const remoteUrlError = validateRemoteUrl(remoteUrl)
      if (remoteUrlError && (showAllErrors || touched.remoteUrl)) fieldErrors.remoteUrl = remoteUrlError
      const legacyMessage = Boolean(draft && isAutoCommitMessage(draft.commitMessage))
      const modelDirty = globalModel.provider !== savedGlobalModel.provider
        || globalModel.model !== savedGlobalModel.model
        || globalModel.reasoningEffort !== savedGlobalModel.reasoningEffort
      const identityDirty = gitIdentity.name !== savedGitIdentity.name
        || gitIdentity.email !== savedGitIdentity.email

      return h('div', { ref: rootRef, className: 'pd-root' },
        error ? h('div', { className: 'pd-alert pd-alert-error', role: 'alert' }, error) : null,
        notice ? h('div', {
          className: 'pd-alert pd-alert-' + notice.kind,
          role: notice.kind === 'error' ? 'alert' : 'status',
        }, notice.text) : null,
        h('section', { className: 'pd-group' },
          h('h2', { className: 'pd-group-title' }, '工作区配置'),
          h(SettingRow, {
            label: '工作区',
            hint: selectedWorkspace ? h('span', { className: 'pd-mono' }, selectedWorkspace.path) : '选择要配置的工作区',
          },
            h('select', {
              className: 'pd-input pd-select',
              'aria-label': '选择工作区',
              value: selectedId,
              disabled: disabled || selectableWorkspaces.length === 0,
              title: selectedWorkspace ? selectedWorkspace.path : '选择工作区',
              onChange: (event) => selectWorkspace(event.target.value),
            },
              loading
                ? h('option', { value: '' }, '正在加载工作区…')
                : selectableWorkspaces.length === 0
                  ? h('option', { value: '' }, '没有可用的 Git 工作区')
                  : selectableWorkspaces.map((item) => h('option', { key: item.id, value: item.id }, item.title + ' — ' + item.path)),
            ),
            h('button', {
              type: 'button',
              className: 'pd-btn pd-btn-small',
              disabled,
              onClick: onRefresh,
            }, '刷新'),
          ),
          draft ? h(StatusLine, {
            loading: repoStatus.loading,
            error: repoStatus.error,
            status: repoStatus.status,
          }) : null,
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
                  h(GitRows, {
                    draft,
                    disabled,
                    branchInfo,
                    commitAi,
                    legacyMessage,
                    workspaceId: selectedId,
                    errors: fieldErrors,
                    remotes: remotes.items,
                    remotesLoading: remotes.loading,
                    remotesError: remotes.error,
                    remoteUrl,
                    remoteUrlError: fieldErrors.remoteUrl || '',
                    remoteTest,
                    onUpdate: update,
                    onBlur: markTouched,
                    onRemoteChange: (name) => {
                      const item = remotes.items.find((entry) => entry.name === name)
                      update('remote', name)
                      updateRemoteUrl(item ? (item.pushUrl || item.url || '') : '')
                    },
                    onRemoteUrlChange: updateRemoteUrl,
                    onRemoteUrlBlur: () => markTouched('remoteUrl'),
                    onRefreshBranches: () => loadBranches(selectedId),
                    onGenerateMessage: () => generateCommitMessage(selectedId),
                    onClearMessage: () => update('commitMessage', ''),
                    onTestRemote: () => { void testRemote() },
                  }),
                  h('div', { className: 'pd-subgroup-title' }, '凭据'),
                  h(CredentialsRows, {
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
                    syncOpen: credSyncOpen,
                    syncIds: credSyncIds,
                    syncTargets,
                    onUsername: setCredUsername,
                    onToken: setCredToken,
                    onSave: () => gitCredAction('/git-credentials/save', { username: credUsername.trim(), token: credToken }),
                    onTest: () => gitCredAction('/git-credentials/test'),
                    onEdit: () => setCredEditing(true),
                    onCancel: () => {
                      setCredEditing(false)
                      setCredToken('')
                    },
                    onRequestClear: requestClearCredential,
                    onClear: clearGitCredential,
                    onOpenSync: openCredSync,
                    onCloseSync: closeCredSync,
                    onToggleSync: toggleCredSync,
                    onSelectAllSync: selectAllCredSync,
                    onClearSync: clearCredSync,
                    onSync: () => { void syncCredentials() },
                  }),
                  h(SaveFooter, {
                    dirty,
                    busy,
                    disabled: !selectedId || loading || busy !== null,
                    onSave,
                    onRestore,
                  }),
                ) : null,
        ),
        h('section', { className: 'pd-group' },
          h('h2', { className: 'pd-group-title' }, '全局设置'),
          h(GitIdentityRow, {
            value: gitIdentity,
            loading: identityLoading,
            busy: identityBusy,
            dirty: identityDirty,
            error: identityError,
            notice: identityNotice,
            onChange: updateIdentity,
            onSave: () => { void saveGitIdentity() },
          }),
          h(GlobalModelRow, {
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

    function canRunAction(action, item) {
      const config = item?.config || {}
      if (action === 'commit') return true
      return Boolean(config.remote)
    }

    function workspaceTargetText(action, item) {
      const config = item?.config || {}
      if (action === 'commit') return '提交到本地仓库（不推送）'
      return (config.remote || 'origin') + (config.branch ? ' / ' + config.branch : ' / 当前分支')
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
      runId: 0,
    }
    // Task and panel state is keyed by workspace so separate workspaces can
    // run concurrently and only their own header shows the completion dot.
    const quickActionStates = new Map()
    const quickOpenTokens = new Map()
    const quickActionListeners = new Set()
    let quickRunSeq = 0

    function quickActionKey(workspaceId) {
      return String(workspaceId || '')
    }

    function getQuickActionState(workspaceId) {
      return quickActionStates.get(quickActionKey(workspaceId)) || QUICK_ACTION_INITIAL
    }

    function setQuickActionState(workspaceId, patch) {
      const key = quickActionKey(workspaceId)
      const previous = quickActionStates.get(key) || QUICK_ACTION_INITIAL
      const next = typeof patch === 'function' ? patch(previous) : patch
      quickActionStates.set(key, { ...previous, ...next })
      for (const listener of quickActionListeners) {
        try { listener() } catch {}
      }
    }

    function bumpQuickOpenToken(workspaceId) {
      const key = quickActionKey(workspaceId)
      const token = (quickOpenTokens.get(key) || 0) + 1
      quickOpenTokens.set(key, token)
      return token
    }

    function quickOpenTokenFor(workspaceId) {
      return quickOpenTokens.get(quickActionKey(workspaceId)) || 0
    }

    function subscribeQuickAction(listener) {
      quickActionListeners.add(listener)
      return () => quickActionListeners.delete(listener)
    }

    function useQuickActionState(workspaceId) {
      const [, setVersion] = useState(0)
      useEffect(() => subscribeQuickAction(() => setVersion((value) => value + 1)), [])
      return getQuickActionState(workspaceId)
    }

    async function startQuickRun(nextAction, item, list) {
      if (!item) return
      const key = quickActionKey(item.id)
      if (getQuickActionState(key).busy) return
      const startedAt = Date.now()
      const runId = ++quickRunSeq
      setQuickActionState(key, {
        action: nextAction,
        phase: 'running',
        workspaces: Array.isArray(list) ? list : [],
        targetId: key,
        log: `${BUSY_LABELS[nextAction] || '正在执行…'}\n`,
        message: '',
        error: '',
        busy: true,
        startedAt,
        runId,
      })
      try {
        const data = await request('POST', '/run', {
          workspaceId: item.id,
          action: nextAction,
        })
        if (getQuickActionState(key).runId !== runId) return
        const ok = data.ok !== false
        setQuickActionState(key, {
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
        if (getQuickActionState(key).runId !== runId) return
        setQuickActionState(key, {
          phase: 'error',
          error: caught?.message || String(caught),
          busy: false,
        })
      }
    }

    async function openQuickPanel(nextAction, sessionId, items, viewingWorkspaceId) {
      const workspaceId = quickActionKey(
        viewingWorkspaceId || activeWorkspaceId(sessionId, Array.isArray(items) ? items : []),
      )
      if (!workspaceId || getQuickActionState(workspaceId).busy) return
      const token = bumpQuickOpenToken(workspaceId)
      setQuickActionState(workspaceId, {
        action: nextAction,
        phase: 'loading',
        workspaces: [],
        targetId: '',
        log: '',
        message: '',
        error: '',
        busy: false,
        startedAt: 0,
        runId: 0,
      })
      try {
        const data = await request('GET', '/state')
        if (quickOpenTokenFor(workspaceId) !== token) return
        const all = Array.isArray(data.workspaces) ? data.workspaces : []
        const list = all.filter((item) => item.git !== false)
        setQuickActionState(workspaceId, { workspaces: list })
        const active = list.find((item) => String(item.id) === workspaceId)
        const activeButNotGit = !active && all.some((item) => String(item.id) === workspaceId)
        if (active && canRunAction(nextAction, active)) {
          if (quickOpenTokenFor(workspaceId) !== token) return
          await startQuickRun(nextAction, active, list)
          return
        }
        if (activeButNotGit) {
          setQuickActionState(workspaceId, {
            phase: 'choose',
            message: '当前工作区不是 Git 仓库，无法使用提交/推送快捷操作。',
          })
        } else if (active) {
          setQuickActionState(workspaceId, {
            phase: 'choose',
            targetId: active.id,
            message: '该工作区还没有可用的远程仓库配置。',
          })
        } else {
          setQuickActionState(workspaceId, {
            phase: 'choose',
            message: '当前没有打开的工作区。请选择一个工作区开始。',
          })
        }
      } catch (caught) {
        if (quickOpenTokenFor(workspaceId) !== token) return
        setQuickActionState(workspaceId, {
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
        const currentWorkspaceId = activeWorkspaceId(sessionId, items)
        const [gitWorkspace, setGitWorkspace] = useState({ id: '', state: 'checking' })
        const showButtons = gitWorkspace.state === 'git' && gitWorkspace.id === currentWorkspaceId
        const quick = useQuickActionState(currentWorkspaceId)
        const [detailsOpen, setDetailsOpen] = useState(false)
        const [panelPos, setPanelPos] = useState({ top: 56, left: 16, width: 360, maxHeight: 520 })
        const [now, setNow] = useState(Date.now())
        const badgeRef = useRef(null)
        const panelRef = useRef(null)
        const logRef = useRef(null)
        const headerRef = useRef(null)
        const lastWorkspaceRef = useRef(currentWorkspaceId)

        const positionPanel = () => {
          const header = headerRef.current
          const badge = badgeRef.current
          const headerRect = header ? header.getBoundingClientRect() : null
          const badgeRect = badge ? badge.getBoundingClientRect() : null
          // Prefer the visible actions container: the badge may be hidden by a
          // custom theme, and a hidden badge measures 0x0, which would wrongly
          // clamp the panel to the left edge.
          const useBadge = !headerRect || (headerRect.width === 0 && headerRect.height === 0)
          const anchor = useBadge ? (badge || header) : (header || badge)
          if (!anchor || typeof window === 'undefined') {
            if (typeof window !== 'undefined') {
              const fallbackWidth = Math.max(280, Math.min(380, window.innerWidth - 24))
              setPanelPos({
                top: 80,
                left: Math.max(12, window.innerWidth - fallbackWidth - 12),
                width: fallbackWidth,
                maxHeight: Math.max(180, Math.min(520, window.innerHeight - 96)),
              })
            }
            return
          }
          const rect = anchor.getBoundingClientRect()
          const width = Math.max(280, Math.min(380, window.innerWidth - 24))
          let left = Math.round(rect.right - width)
          left = Math.max(12, Math.min(left, window.innerWidth - width - 12))

          // Anchor below the host session header, not just the action buttons:
          // the newer DSH header includes a tab row below the actions, and a
          // popup opening at the buttons would cover those tabs.
          let headerBottom = 0
          let node = anchor
          while (node && node !== document.body) {
            const className = typeof node.className === 'string' ? node.className : ''
            const classes = className.split(/\s+/)
            const claudePart = typeof node.getAttribute === 'function'
              ? (node.getAttribute('data-dsh-claude-part') || '')
              : ''
            if (
              classes.some((name) => name === 'header' || /_header$/.test(name))
              || claudePart.split(/\s+/).indexOf('conversation-header') >= 0
            ) {
              headerBottom = node.getBoundingClientRect().bottom
              break
            }
            node = node.parentElement
          }
          const top = Math.round(Math.max(rect.bottom, headerBottom) + 8)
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
          let cancelled = false
          if (!currentWorkspaceId) {
            setGitWorkspace({ id: '', state: 'not-git' })
            return () => { cancelled = true }
          }
          setGitWorkspace({ id: currentWorkspaceId, state: 'checking' })
          // /remotes only succeeds inside a Git work tree; use it as a light
          // availability probe instead of loading every workspace's config.
          request('GET', `/remotes?workspaceId=${encodeURIComponent(currentWorkspaceId)}`)
            .then(() => {
              if (!cancelled) setGitWorkspace({ id: currentWorkspaceId, state: 'git' })
            })
            .catch((error) => {
              if (cancelled) return
              const status = Number(error && error.status)
              // 400 = not a Git repository, 404 = workspace removed. Keep the
              // actions reachable for transient network/server failures.
              setGitWorkspace({
                id: currentWorkspaceId,
                state: status === 400 || status === 404 ? 'not-git' : 'git',
              })
            })
          return () => { cancelled = true }
        }, [currentWorkspaceId])

        useEffect(() => {
          if (!showButtons) setDetailsOpen(false)
        }, [showButtons])

        useEffect(() => {
          const previous = lastWorkspaceRef.current
          lastWorkspaceRef.current = currentWorkspaceId
          if (!previous || previous === currentWorkspaceId) return
          const previousState = getQuickActionState(previous)
          if (previousState.phase === 'loading' || previousState.phase === 'choose') {
            if (previousState.phase === 'loading') bumpQuickOpenToken(previous)
            setQuickActionState(previous, { ...QUICK_ACTION_INITIAL })
          }
          setDetailsOpen(false)
        }, [currentWorkspaceId])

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
          if (getQuickActionState(currentWorkspaceId).phase === 'loading') {
            bumpQuickOpenToken(currentWorkspaceId)
          }
          setDetailsOpen(false)
        }

        const clearTask = () => {
          bumpQuickOpenToken(currentWorkspaceId)
          setDetailsOpen(false)
          setQuickActionState(currentWorkspaceId, { ...QUICK_ACTION_INITIAL })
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
          if (getQuickActionState(currentWorkspaceId).busy) {
            openDetails()
            return
          }
          openDetails()
          void openQuickPanel(action, sessionId, itemsRef.current, currentWorkspaceId)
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
        const hasTask = running || finished
        const badgeLabels = TASK_BADGE_LABELS[quick.action] || {
          running: '任务中',
          done: '任务完成',
          error: '任务失败',
        }
        const elapsed = quick.busy && quick.startedAt
          ? Math.max(0, Math.floor((now - quick.startedAt) / 1000))
          : 0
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
                    const targetBusy = getQuickActionState(item.id).busy
                    const enabled = !quick.busy && !targetBusy && canRunAction(quick.action, item)
                    return h('button', {
                      key: item.id,
                      type: 'button',
                      className: 'pd-side-ws',
                      disabled: !enabled,
                      title: enabled
                        ? `对 ${item.title} 执行${ACTION_LABELS[quick.action] || '操作'}`
                        : targetBusy
                          ? '该工作区正在执行其他任务'
                          : '请先在设置页完成配置',
                      onClick: () => {
                        if (!enabled) return
                        if (String(item.id) !== String(currentWorkspaceId)) {
                          bumpQuickOpenToken(currentWorkspaceId)
                          setQuickActionState(currentWorkspaceId, { ...QUICK_ACTION_INITIAL })
                          setDetailsOpen(false)
                        }
                        void startQuickRun(quick.action, item, quick.workspaces)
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
          'aria-haspopup': 'dialog',
          onClick: () => {
            if (detailsOpen) {
              setDetailsOpen(false)
            } else {
              openDetails()
            }
          },
        },
          h('span', { className: 'pd-task-dot' }),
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
            zIndex: 1400,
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
              ? h('div', { className: 'pd-side-log', ref: logRef, role: 'log' }, quick.log || (running ? '正在执行…' : '没有日志输出。'))
              : null,
            running
              ? h('p', { className: 'pd-side-note' }, '任务在后台独立执行；关闭这个详情不会中断，切换回本工作区仍可查看进度。')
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

        if (!showButtons) return null

        return h('div', { ref: headerRef, className: 'pd-header-actions' },
          button('commit', CommitIcon, '提交'),
          button('push', PushIcon, '推送'),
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
        if (typeof active === 'string' && active.toLowerCase().startsWith('en')) return 'Git Push'
      } catch {}
      return 'Git 推送'
    }

    function SettingsNavIcon(props) {
      const size = props && props.size ? props.size : 16
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true',
      },
        h('path', {
          d: 'M8 10.5V2.5M4.8 5.7 8 2.5l3.2 3.2M2.8 13h10.4',
          stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ensureStyles()
        // The configuration lives in the global Settings dialog.
        const SettingsSection = () => h(PushSettingsSection)
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section',
          id: 'push-deploy',
          order: 26,
          label: () => resolveLabel(ctx),
        }, SettingsSection))
        ctx.slots.inject('settings.section.icon', () => ctx.slots.register({
          name: 'settings.section.icon',
          id: 'push-deploy',
          order: 26,
          label: () => resolveLabel(ctx),
        }, SettingsNavIcon))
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
