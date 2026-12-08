(() => {
  const FACTION_PALETTE = [
    '#9b2c2c', // 朱红
    '#1d4ed8', // 群青
    '#047857', // 松绿
    '#7c3aed', // 紫棠
    '#b45309', // 赭石
    '#0f766e'  // 青碧
  ];

  const state = {
    data: null,
    mode: 'bipartite', // 'bipartite' | 'cooccurrence'
    yearMin: 0,
    yearMax: 9999,
    dataMinYear: 0,
    dataMaxYear: 9999,
    activeFactions: new Set(),
    allFactions: [],
    factionColorMap: {},
    selectedId: null,
    highlightedPathNodes: new Set(),
    highlightedPathEdges: new Set(),
    fuse: null,
    chart: null
  };

  const els = {
    datasetTitle: document.getElementById('dataset-title'),
    datasetStats: document.getElementById('dataset-stats'),
    searchInput: document.getElementById('search-input'),
    searchResults: document.getElementById('search-results'),
    modeButtons: document.querySelectorAll('.seg-btn'),
    togglePathBtn: document.getElementById('toggle-path-finder'),
    pathBar: document.getElementById('path-finder-bar'),
    pathStart: document.getElementById('path-start'),
    pathEnd: document.getElementById('path-end'),
    runPathBtn: document.getElementById('run-path-btn'),
    clearPathBtn: document.getElementById('clear-path-btn'),
    pathResultText: document.getElementById('path-result-text'),
    fileImport: document.getElementById('file-import'),
    emptyState: document.getElementById('empty-state'),
    yearMinInput: document.getElementById('year-min-input'),
    yearMaxInput: document.getElementById('year-max-input'),
    defaultTimeBtn: document.getElementById('default-time-btn'),
    fullTimeBtn: document.getElementById('full-time-btn'),
    timeWindowBadge: document.getElementById('time-window-badge'),
    rangeAxis: document.getElementById('range-axis'),
    rangeWindow: document.getElementById('range-window'),
    handleMin: document.getElementById('handle-min'),
    handleMax: document.getElementById('handle-max'),
    rangeDots: document.getElementById('range-dots'),
    rangeTicks: document.getElementById('range-ticks'),
    factionFilters: document.getElementById('faction-filters'),
    graphContainer: document.getElementById('graph-container'),
    timelineCount: document.getElementById('timeline-count'),
    timelineTrack: document.getElementById('timeline-track'),
    detailPanel: document.getElementById('detail-panel')
  };

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initChart() {
    if (!window.echarts) {
      els.graphContainer.innerHTML =
        '<div style="padding:24px;color:#9b2c2c;">ECharts 未能从 jsDelivr CDN 加载，请检查网络连接。</div>';
      return;
    }
    state.chart = window.echarts.init(els.graphContainer);
    state.chart.on('click', (params) => {
      if (params.dataType === 'edge') {
        renderEdgeDetail(params.data);
        return;
      }
      const node = params.data;
      if (!node) return;
      if (node.nodeKind === 'person') {
        const pid = node.personId || node.id;
        state.selectedId = pid;
        renderPersonDetail(pid);
        renderTimeline();
      } else if (node.nodeKind === 'event') {
        state.selectedId = node.id;
        renderEventDetail(node.id);
        renderTimeline();
      }
    });
    window.addEventListener('resize', () => {
      if (state.chart) state.chart.resize();
    });
  }

  function applyDataset(rawData) {
    if (!rawData || !rawData.persons || !rawData.events) {
      alert('JSON 格式不符合规范：必须包含 persons 和 events 对象。');
      return;
    }
    if (els.emptyState) {
      els.emptyState.classList.add('hidden');
    }
    state.data = {
      meta: rawData.meta || { title: '未命名史料图谱' },
      persons: rawData.persons,
      events: rawData.events,
      relations: rawData.relations || {},
      conflicts: rawData.conflicts || []
    };
    state.selectedId = null;
    clearPathHighlight();

    // 统计与时间范围
    const persons = Object.values(state.data.persons);
    const events = Object.values(state.data.events);
    els.datasetTitle.textContent = state.data.meta.title || '史料人物事件图谱';
    els.datasetStats.textContent = `${persons.length} 位人物 · ${events.length} 件史事`;

    const years = events
      .map((e) => (e.time && typeof e.time.year === 'number' ? e.time.year : null))
      .filter((y) => y !== null);
    const minY = state.data.meta.time_range?.min_year ?? (years.length ? Math.min(...years) : 0);
    const maxY = state.data.meta.time_range?.max_year ?? (years.length ? Math.max(...years) : 2026);
    state.dataMinYear = minY;
    state.dataMaxYear = maxY;
    const [initMin, initMax] = getDefaultTimeWindow(minY, maxY);
    state.yearMin = initMin;
    state.yearMax = initMax;
    syncTimeControls();

    // 阵营提取与配色
    const factions = Array.from(new Set(persons.map((p) => p.faction || '其他')));
    state.allFactions = factions;
    state.activeFactions = new Set(factions);
    state.factionColorMap = {};
    factions.forEach((f, idx) => {
      state.factionColorMap[f] = FACTION_PALETTE[idx % FACTION_PALETTE.length];
    });
    renderFactionFilters();

    // 初始化搜索索引与路径选择器
    buildSearchIndex();
    populatePathSelectors();
    renderAll();
    resetDetailPanel();
  }

  function getDefaultTimeWindow(minY, maxY) {
    if (maxY <= minY) return [minY, maxY];
    const span = Math.max(10, Math.round((maxY - minY) * 0.45));
    return [minY, Math.min(maxY, minY + span)];
  }

  function isFullTimeRange() {
    return state.yearMin <= state.dataMinYear && state.yearMax >= state.dataMaxYear;
  }

  function syncTimeControls() {
    els.yearMinInput.value = state.yearMin;
    els.yearMaxInput.value = state.yearMax;
    const full = isFullTimeRange();
    els.timeWindowBadge.textContent = full
      ? '全部时间（完整关系）'
      : `当前时间窗：${state.yearMin}–${state.yearMax} 年`;
    els.timeWindowBadge.classList.toggle('full', full);
    renderRangeAxis();
  }

  function renderFactionFilters() {
    els.factionFilters.innerHTML = '';
    const label = document.createElement('span');
    label.className = 'filter-label';
    label.textContent = '阵营/分类：';
    els.factionFilters.appendChild(label);

    state.allFactions.forEach((faction) => {
      const btn = document.createElement('button');
      btn.className = `faction-chip ${state.activeFactions.has(faction) ? 'active' : ''}`;
      btn.textContent = faction;
      btn.style.borderLeft = `4px solid ${state.factionColorMap[faction]}`;
      btn.addEventListener('click', () => {
        if (state.activeFactions.has(faction)) {
          if (state.activeFactions.size > 1) {
            state.activeFactions.delete(faction);
          }
        } else {
          state.activeFactions.add(faction);
        }
        renderFactionFilters();
        renderAll();
      });
      els.factionFilters.appendChild(btn);
    });
  }

  function buildSearchIndex() {
    if (!window.Fuse) return;
    const docs = [];
    Object.values(state.data.persons).forEach((p) => {
      docs.push({
        kind: 'person',
        id: p.id,
        title: p.name,
        aliases: (p.aliases || []).join(' '),
        sub: `${p.faction || '未分类'} · ${(p.aliases || []).slice(0, 3).join(' / ')}`,
        extra: p.summary || ''
      });
    });
    Object.values(state.data.events).forEach((e) => {
      docs.push({
        kind: 'event',
        id: e.id,
        title: e.title,
        aliases: e.location || '',
        sub: `${e.time?.raw || ''} · ${e.location || ''}`,
        extra: e.summary || ''
      });
    });
    state.fuse = new window.Fuse(docs, {
      keys: ['title', 'aliases', 'extra'],
      threshold: 0.35,
      includeScore: true
    });
  }

  function populatePathSelectors() {
    const persons = Object.values(state.data.persons);
    const optionsHtml = persons
      .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}（${escapeHtml(p.faction || '')}）</option>`)
      .join('');
    els.pathStart.innerHTML = optionsHtml;
    els.pathEnd.innerHTML = optionsHtml;
    if (persons.length >= 2) {
      els.pathStart.selectedIndex = 0;
      els.pathEnd.selectedIndex = persons.length - 1;
    }
  }

  function getFilteredData() {
    const factionPersons = Object.values(state.data.persons).filter((p) =>
      state.activeFactions.has(p.faction || '其他')
    );
    const factionPersonIds = new Set(factionPersons.map((p) => p.id));

    const events = Object.values(state.data.events)
      .filter((e) => {
        const y = e.time?.year;
        const inTime = typeof y !== 'number' || (y >= state.yearMin && y <= state.yearMax);
        if (!inTime) return false;
        return (e.participants || []).some((pt) => factionPersonIds.has(pt.person_id));
      })
      .sort((a, b) => (a.time?.sort_key ?? a.time?.year ?? 0) - (b.time?.sort_key ?? b.time?.year ?? 0));

    // 默认时间窗下仅显示当前时间窗内活跃的人物与关系，不展示全部时间下的完整关系
    let persons = factionPersons;
    if (!isFullTimeRange()) {
      const activeInWindow = new Set();
      events.forEach((e) => {
        (e.participants || []).forEach((pt) => {
          if (factionPersonIds.has(pt.person_id)) {
            activeInWindow.add(pt.person_id);
          }
        });
      });
      persons = factionPersons.filter((p) => activeInWindow.has(p.id));
    }
    const visiblePersonIds = new Set(persons.map((p) => p.id));

    return { persons, visiblePersonIds, events };
  }

  function renderRangeAxis() {
    if (!state.data || !els.rangeAxis) return;
    const minY = state.dataMinYear;
    const maxY = state.dataMaxYear;
    const span = Math.max(1, maxY - minY);
    const leftPct = ((state.yearMin - minY) / span) * 100;
    const rightPct = ((state.yearMax - minY) / span) * 100;

    els.rangeWindow.style.left = `${Math.max(0, Math.min(100, leftPct))}%`;
    els.rangeWindow.style.width = `${Math.max(2, Math.min(100 - leftPct, rightPct - leftPct))}%`;

    // 渲染事件刻度点
    els.rangeDots.innerHTML = '';
    Object.values(state.data.events).forEach((e) => {
      const y = e.time?.year;
      if (typeof y !== 'number') return;
      const pct = ((y - minY) / span) * 100;
      const inRange = y >= state.yearMin && y <= state.yearMax;
      const dot = document.createElement('div');
      dot.className = `range-dot ${inRange ? 'in-range' : ''} ${state.selectedId === e.id ? 'selected' : ''}`;
      dot.style.left = `${pct}%`;
      dot.title = `${e.time?.raw || y} · ${e.title}`;
      dot.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (!inRange) {
          state.yearMin = Math.min(state.yearMin, y);
          state.yearMax = Math.max(state.yearMax, y);
          syncTimeControls();
          renderAll();
        }
        state.selectedId = e.id;
        renderEventDetail(e.id);
        renderTimeline();
        renderRangeAxis();
        focusNodeInChart(e.id);
      });
      els.rangeDots.appendChild(dot);
    });

    // 渲染年份刻度标签
    els.rangeTicks.innerHTML = '';
    const tickCount = 5;
    for (let i = 0; i < tickCount; i++) {
      const pct = (i / (tickCount - 1)) * 100;
      const yearVal = Math.round(minY + (span * i) / (tickCount - 1));
      const tick = document.createElement('span');
      tick.className = 'range-tick';
      tick.style.left = `${pct}%`;
      tick.textContent = `${yearVal}年`;
      els.rangeTicks.appendChild(tick);
    }
  }

  function renderAll() {
    renderGraph();
    renderTimeline();
    renderRangeAxis();
  }

  function detectMonarchForFaction(factionPersons) {
    const relations = Object.values(state.data.relations || {});
    let bestPerson = null;
    let bestScore = 0;

    factionPersons.forEach((p) => {
      let score = 0;
      const text = [
        ...(p.attributes?.titles || []),
        ...(p.aliases || []),
        p.summary || ''
      ].join(' ');
      if (/皇帝|大帝/.test(text)) score += 12;
      else if (/王|太祖|先主|主公/.test(text)) score += 8;

      relations.forEach((r) => {
        if (r.source === p.id && /君臣|主/.test(r.label || '')) score += 2;
      });

      if (score > bestScore) {
        bestScore = score;
        bestPerson = p;
      }
    });

    return bestScore > 0 ? bestPerson : null;
  }

  function renderMindMap(persons) {
    const relations = Object.values(state.data.relations || {});
    const kinshipRegex = /父|母|子|女|兄|弟|妹|姐|宗|亲|妻|夫|配|族|叔|伯|侄|甥/;

    const byFaction = new Map();
    persons.forEach((p) => {
      const f = p.faction || '其他';
      if (!byFaction.has(f)) byFaction.set(f, []);
      byFaction.get(f).push(p);
    });

    const factionChildren = [];
    byFaction.forEach((factionPersons, faction) => {
      const color = state.factionColorMap[faction] || '#9b2c2c';
      const monarch = detectMonarchForFaction(factionPersons);

      const makePersonNode = (p, relLabel) => ({
        name: relLabel ? `${p.name}（${relLabel}）` : p.name,
        nodeKind: 'person',
        personId: p.id,
        relationLabel: relLabel || '',
        itemStyle: { color, borderColor: '#fff', borderWidth: 1.5 },
        label: { fontSize: 12, fontWeight: 500, color: '#1f2937' }
      });

      if (!monarch) {
        factionChildren.push({
          name: `${faction}（${factionPersons.length}人）`,
          itemStyle: { color, borderColor: color },
          label: { fontSize: 13, fontWeight: 700, color },
          children: factionPersons.map((p) => makePersonNode(p, ''))
        });
        return;
      }

      const kinshipNodes = [];
      const retainerNodes = [];
      const otherNodes = [];

      factionPersons.forEach((p) => {
        if (p.id === monarch.id) return;
        const rel = relations.find(
          (r) =>
            (r.source === monarch.id && r.target === p.id) ||
            (r.target === monarch.id && r.source === p.id)
        );
        if (rel && kinshipRegex.test(rel.label || '')) {
          kinshipNodes.push(makePersonNode(p, rel.label));
        } else if (rel) {
          retainerNodes.push(makePersonNode(p, rel.label));
        } else {
          otherNodes.push(makePersonNode(p, '同属'));
        }
      });

      const monarchChildren = [];
      if (kinshipNodes.length) {
        monarchChildren.push({
          name: `血缘 / 宗亲（${kinshipNodes.length}）`,
          itemStyle: { color: '#b45309', borderColor: '#b45309' },
          label: { fontSize: 12, fontWeight: 600, color: '#92400e' },
          children: kinshipNodes
        });
      }
      if (retainerNodes.length) {
        monarchChildren.push({
          name: `臣属 / 辅佐（${retainerNodes.length}）`,
          itemStyle: { color: '#1d4ed8', borderColor: '#1d4ed8' },
          label: { fontSize: 12, fontWeight: 600, color: '#1e40af' },
          children: retainerNodes
        });
      }
      if (otherNodes.length) {
        monarchChildren.push({
          name: `其他所属（${otherNodes.length}）`,
          itemStyle: { color: '#6b7280', borderColor: '#6b7280' },
          label: { fontSize: 12, fontWeight: 600, color: '#4b5563' },
          children: otherNodes
        });
      }

      factionChildren.push({
        name: `${faction}（主：${monarch.name}）`,
        itemStyle: { color, borderColor: color },
        label: { fontSize: 13, fontWeight: 700, color },
        children: [
          {
            name: `${monarch.name}（君主）`,
            nodeKind: 'person',
            personId: monarch.id,
            itemStyle: { color, borderColor: '#f59e0b', borderWidth: 2 },
            label: { fontSize: 13, fontWeight: 700, color },
            children: monarchChildren
          }
        ]
      });
    });

    const treeData = {
      name: state.data.meta?.title || '君国人物谱系',
      itemStyle: { color: '#1f2937', borderColor: '#1f2937' },
      label: { fontSize: 14, fontWeight: 700, color: '#1f2937' },
      children: factionChildren
    };

    state.chart.setOption(
      {
        tooltip: {
          trigger: 'item',
          triggerOn: 'mousemove',
          formatter: (params) => {
            const d = params.data;
            if (d?.nodeKind === 'person') {
              const p = state.data.persons[d.personId];
              if (!p) return escapeHtml(d.name);
              return `<strong>${escapeHtml(p.name)}</strong>（${escapeHtml(p.faction || '')}）${
                d.relationLabel ? `<br/>与君主关系：${escapeHtml(d.relationLabel)}` : ''
              }<br/>别名：${escapeHtml((p.aliases || []).join('、') || '无')}`;
            }
            return `<strong>${escapeHtml(d?.name || '')}</strong>`;
          }
        },
        series: [
          {
            type: 'tree',
            data: [treeData],
            top: '6%',
            left: '10%',
            bottom: '6%',
            right: '18%',
            layout: 'orthogonal',
            orient: 'LR',
            roam: true,
            symbol: 'circle',
            symbolSize: 10,
            initialTreeDepth: 4,
            expandAndCollapse: true,
            lineStyle: {
              color: '#cbd5e1',
              width: 1.5,
              curveness: 0.45
            },
            label: {
              position: 'left',
              verticalAlign: 'middle',
              align: 'right'
            },
            leaves: {
              label: {
                position: 'right',
                verticalAlign: 'middle',
                align: 'left'
              }
            },
            emphasis: {
              focus: 'descendant'
            },
            animationDuration: 350,
            animationDurationUpdate: 450
          }
        ]
      },
      true
    );
  }

  function renderGraph() {
    if (!state.chart || !state.data) return;
    const { persons, visiblePersonIds, events } = getFilteredData();
    if (state.mode === 'mindmap') {
      renderMindMap(persons);
      return;
    }
    const hasPath = state.highlightedPathNodes.size > 0;

    const nodes = [];
    const links = [];

    if (state.mode === 'bipartite') {
      persons.forEach((p) => {
        const isHighlighted = !hasPath || state.highlightedPathNodes.has(p.id);
        nodes.push({
          id: p.id,
          name: p.name,
          nodeKind: 'person',
          symbol: 'circle',
          symbolSize: 38,
          itemStyle: {
            color: state.factionColorMap[p.faction || '其他'] || '#9b2c2c',
            opacity: isHighlighted ? 1 : 0.2,
            borderColor: state.highlightedPathNodes.has(p.id) ? '#f59e0b' : '#ffffff',
            borderWidth: state.highlightedPathNodes.has(p.id) ? 3 : 2
          },
          label: { show: true, position: 'bottom', fontSize: 12, fontWeight: 600 }
        });
      });

      events.forEach((e) => {
        const isHighlighted = !hasPath || state.highlightedPathNodes.has(e.id);
        nodes.push({
          id: e.id,
          name: e.title,
          nodeKind: 'event',
          symbol: 'diamond',
          symbolSize: 28,
          itemStyle: {
            color: '#d97706',
            opacity: isHighlighted ? 1 : 0.2,
            borderColor: state.highlightedPathNodes.has(e.id) ? '#9b2c2c' : '#ffffff',
            borderWidth: state.highlightedPathNodes.has(e.id) ? 3 : 1.5
          },
          label: { show: true, position: 'top', fontSize: 11, color: '#78350f' }
        });

        (e.participants || []).forEach((pt) => {
          if (!visiblePersonIds.has(pt.person_id)) return;
          const edgeKey1 = `${pt.person_id}--${e.id}`;
          const edgeKey2 = `${e.id}--${pt.person_id}`;
          const edgeHighlighted =
            !hasPath ||
            state.highlightedPathEdges.has(edgeKey1) ||
            state.highlightedPathEdges.has(edgeKey2);

          links.push({
            source: pt.person_id,
            target: e.id,
            edgeKind: 'participation',
            role: pt.role,
            eventId: e.id,
            personId: pt.person_id,
            lineStyle: {
              color: edgeHighlighted && hasPath ? '#9b2c2c' : '#cbd5e1',
              width: edgeHighlighted && hasPath ? 3 : 1.5,
              opacity: edgeHighlighted ? 0.9 : 0.15
            }
          });
        });
      });
    } else {
      // 人物共现关系网：按阵营排序采用环形和弦布局，避免力导向交叉成一团
      const pairMap = new Map();
      const degreeMap = new Map();
      events.forEach((e) => {
        const pts = (e.participants || [])
          .map((pt) => pt.person_id)
          .filter((id) => visiblePersonIds.has(id));
        pts.forEach((id) => degreeMap.set(id, (degreeMap.get(id) || 0) + 1));
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const [a, b] = [pts[i], pts[j]].sort();
            const key = `${a}__${b}`;
            if (!pairMap.has(key)) {
              pairMap.set(key, { source: a, target: b, eventIds: [], staticLabels: [] });
            }
            pairMap.get(key).eventIds.push(e.id);
          }
        }
      });

      Object.values(state.data.relations || {}).forEach((rel) => {
        if (!visiblePersonIds.has(rel.source) || !visiblePersonIds.has(rel.target)) return;
        const [a, b] = [rel.source, rel.target].sort();
        const key = `${a}__${b}`;
        if (!pairMap.has(key)) {
          pairMap.set(key, { source: a, target: b, eventIds: [], staticLabels: [] });
        }
        pairMap.get(key).staticLabels.push(rel);
      });

      const sortedPersons = [...persons].sort((a, b) =>
        (a.faction || '其他').localeCompare(b.faction || '其他', 'zh-CN')
      );

      sortedPersons.forEach((p) => {
        const isHighlighted = !hasPath || state.highlightedPathNodes.has(p.id);
        const deg = degreeMap.get(p.id) || 0;
        nodes.push({
          id: p.id,
          name: p.name,
          nodeKind: 'person',
          symbol: 'circle',
          symbolSize: Math.min(26 + deg * 4, 48),
          itemStyle: {
            color: state.factionColorMap[p.faction || '其他'] || '#9b2c2c',
            opacity: isHighlighted ? 1 : 0.2,
            borderColor: '#ffffff',
            borderWidth: 2
          },
          label: {
            show: true,
            position: 'right',
            fontSize: 12,
            fontWeight: 600,
            color: '#1f2937'
          }
        });
      });

      pairMap.forEach((item) => {
        const weight = item.eventIds.length;
        const hasStatic = item.staticLabels.length > 0;
        links.push({
          source: item.source,
          target: item.target,
          edgeKind: 'cooccurrence',
          eventIds: item.eventIds,
          staticRelations: item.staticLabels,
          lineStyle: {
            width: Math.min(1.2 + weight * 1.1, 6),
            color: hasStatic ? '#9b2c2c' : weight > 1 ? '#b45309' : '#94a3b8',
            type: weight > 0 ? 'solid' : 'dashed',
            opacity: hasStatic || weight > 1 ? 0.58 : 0.32,
            curveness: 0.25
          }
        });
      });
    }

    const isCooccurrence = state.mode === 'cooccurrence';

    state.chart.setOption(
      {
        tooltip: {
          trigger: 'item',
          formatter: (params) => {
            if (params.dataType === 'node') {
              if (params.data.nodeKind === 'person') {
                const p = state.data.persons[params.data.id];
                return `<strong>${escapeHtml(p.name)}</strong>（${escapeHtml(p.faction || '')}）<br/>别名：${escapeHtml((p.aliases || []).join('、') || '无')}`;
              }
              const e = state.data.events[params.data.id];
              return `<strong>${escapeHtml(e.title)}</strong><br/>时间：${escapeHtml(e.time?.raw || '')}<br/>地点：${escapeHtml(e.location || '')}`;
            }
            if (params.dataType === 'edge') {
              if (params.data.edgeKind === 'participation') {
                const p = state.data.persons[params.data.personId];
                const e = state.data.events[params.data.eventId];
                return `${escapeHtml(p?.name)} → ${escapeHtml(e?.title)}<br/>角色：${escapeHtml(params.data.role || '参与者')}`;
              }
              const p1 = state.data.persons[params.data.source];
              const p2 = state.data.persons[params.data.target];
              const relText = (params.data.staticRelations || []).map((r) => r.label).join(' / ');
              const cnt = params.data.eventIds?.length || 0;
              return `<strong>${escapeHtml(p1?.name)} ⇄ ${escapeHtml(p2?.name)}</strong>${
                relText ? `<br/>关系：${escapeHtml(relText)}` : ''
              }<br/>共同参与 ${cnt} 件史事（点击查看详情）`;
            }
            return '';
          }
        },
        series: [
          {
            type: 'graph',
            layout: isCooccurrence ? 'circular' : 'force',
            circular: isCooccurrence ? { rotateLabel: true } : undefined,
            roam: true,
            draggable: !isCooccurrence,
            force: isCooccurrence
              ? undefined
              : {
                  repulsion: 520,
                  edgeLength: [80, 150],
                  gravity: 0.08
                },
            lineStyle: isCooccurrence ? undefined : { curveness: 0.12 },
            emphasis: {
              focus: 'adjacency',
              lineStyle: { width: 4, opacity: 0.95 }
            },
            data: nodes,
            links: links
          }
        ]
      },
      true
    );
  }

  function renderTimeline() {
    const { events } = getFilteredData();
    els.timelineCount.textContent = `${events.length} 件史事`;
    els.timelineTrack.innerHTML = '';

    if (events.length === 0) {
      els.timelineTrack.innerHTML =
        '<div style="color:#6b7280;font-size:12px;padding:12px;">当前时间区间或阵营条件下暂无事件。</div>';
      return;
    }

    events.forEach((e) => {
      const card = document.createElement('div');
      card.className = `timeline-card ${state.selectedId === e.id ? 'selected' : ''}`;
      const participantNames = (e.participants || [])
        .map((pt) => state.data.persons[pt.person_id]?.name)
        .filter(Boolean)
        .slice(0, 4)
        .join('、');
      card.innerHTML = `
        <div>
          <div class="timeline-year">${escapeHtml(e.time?.raw || e.time?.year || '时间不详')}</div>
          <div class="timeline-title" title="${escapeHtml(e.title)}">${escapeHtml(e.title)}</div>
        </div>
        <div class="timeline-meta">${escapeHtml(e.location || '')} · ${escapeHtml(participantNames)}</div>
      `;
      card.addEventListener('click', () => {
        state.selectedId = e.id;
        renderEventDetail(e.id);
        renderTimeline();
        focusNodeInChart(e.id);
      });
      els.timelineTrack.appendChild(card);
    });
  }

  function focusNodeInChart(nodeId) {
    if (!state.chart) return;
    state.chart.dispatchAction({ type: 'downplay', seriesIndex: 0 });
    state.chart.dispatchAction({ type: 'highlight', seriesIndex: 0, name: state.data.persons[nodeId]?.name || state.data.events[nodeId]?.title });
  }

  function resetDetailPanel() {
    els.detailPanel.innerHTML = `
      <div class="detail-empty">
        <div class="empty-icon">📜</div>
        <h3>点击图谱节点或时间轴事件</h3>
        <p>此处将展示人物生平、别名消歧记录、事件参与者角色、史料原文引证（Citations）及文献异同（Conflicts）。</p>
      </div>
    `;
  }

  function renderPersonDetail(personId) {
    const p = state.data.persons[personId];
    if (!p) return;

    const personEvents = Object.values(state.data.events)
      .filter((e) => (e.participants || []).some((pt) => pt.person_id === personId))
      .sort((a, b) => (a.time?.sort_key ?? a.time?.year ?? 0) - (b.time?.sort_key ?? b.time?.year ?? 0));

    const personRelations = Object.values(state.data.relations || {}).filter(
      (r) => r.source === personId || r.target === personId
    );

    const aliasesHtml = (p.aliases || []).map((a) => `<span class="tag">${escapeHtml(a)}</span>`).join('') || '<span class="tag">无</span>';
    const titlesHtml = (p.attributes?.titles || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join('');

    const eventsHtml = personEvents
      .map((e) => {
        const pt = e.participants.find((item) => item.person_id === personId);
        return `
          <div class="list-card" data-jump-event="${escapeHtml(e.id)}">
            <div class="list-card-title">${escapeHtml(e.title)}</div>
            <div class="list-card-sub">${escapeHtml(e.time?.raw || '')} · 角色：${escapeHtml(pt?.role || '参与')}</div>
          </div>
        `;
      })
      .join('');

    const relationsHtml = personRelations
      .map((r) => {
        const otherId = r.source === personId ? r.target : r.source;
        const other = state.data.persons[otherId];
        return `
          <div class="list-card" data-jump-person="${escapeHtml(otherId)}">
            <div class="list-card-title">${escapeHtml(other?.name || otherId)}（${escapeHtml(r.label)}）</div>
            <div class="list-card-sub">${escapeHtml(r.citation || '')}</div>
          </div>
        `;
      })
      .join('');

    els.detailPanel.innerHTML = `
      <div class="detail-section">
        <span class="badge badge-person">人物节点</span>
        <h2 class="detail-title" style="margin-top:6px;">${escapeHtml(p.name)}</h2>
        <div class="detail-subtitle">
          ${escapeHtml(p.era || p.faction || '')} · 生卒：${escapeHtml(p.birth_year ?? '?')} — ${escapeHtml(p.death_year ?? '?')}
          ${p.attributes?.origin ? ` · 籍贯：${escapeHtml(p.attributes.origin)}` : ''}
        </div>
        <p style="font-size:13px;">${escapeHtml(p.summary || '')}</p>
      </div>

      <div class="detail-section">
        <div class="section-label">别名 / 字号 / 谥号（消歧索引）</div>
        <div class="tag-list">${aliasesHtml}</div>
        ${titlesHtml ? `<div class="section-label" style="margin-top:10px;">历任官职 / 爵位</div><div class="tag-list">${titlesHtml}</div>` : ''}
      </div>

      <div class="detail-section">
        <div class="section-label">参与史事（${personEvents.length}）</div>
        <div class="clickable-list">${eventsHtml || '<div class="list-card-sub">暂无记录</div>'}</div>
      </div>

      ${relationsHtml ? `
        <div class="detail-section">
          <div class="section-label">静态关系（${personRelations.length}）</div>
          <div class="clickable-list">${relationsHtml}</div>
        </div>
      ` : ''}
    `;

    bindDetailJumpHandlers();
  }

  function renderEventDetail(eventId) {
    const e = state.data.events[eventId];
    if (!e) return;

    const participantsHtml = (e.participants || [])
      .map((pt) => {
        const p = state.data.persons[pt.person_id];
        return `
          <div class="list-card" data-jump-person="${escapeHtml(pt.person_id)}">
            <div class="list-card-title">${escapeHtml(p?.name || pt.person_id)} · <span style="color:var(--accent);">${escapeHtml(pt.role || '参与者')}</span></div>
            <div class="list-card-sub">史料原称：${escapeHtml(pt.alias_used || p?.name || '')}</div>
          </div>
        `;
      })
      .join('');

    const citationsHtml = (e.citations || [])
      .map(
        (c) => `
        <div class="citation-box">
          <div class="citation-source">${escapeHtml(c.source || '未知出处')} ${c.confidence ? `（可信度：${escapeHtml(c.confidence)}）` : ''}</div>
          <div class="citation-quote">“${escapeHtml(c.quote || '')}”</div>
        </div>
      `
      )
      .join('');

    const conflicts = (state.data.conflicts || []).filter((cf) => cf.target_id === eventId);
    const conflictsHtml = conflicts
      .map(
        (cf) => `
        <div class="conflict-box">
          <div class="conflict-title">存疑字段：${escapeHtml(cf.field)}</div>
          ${(cf.claims || [])
            .map((cl) => `<div class="conflict-claim">• <strong>${escapeHtml(cl.source)}</strong>：${escapeHtml(cl.claim)}</div>`)
            .join('')}
          ${cf.note ? `<div class="list-card-sub" style="margin-top:4px;">按语：${escapeHtml(cf.note)}</div>` : ''}
        </div>
      `
      )
      .join('');

    els.detailPanel.innerHTML = `
      <div class="detail-section">
        <span class="badge badge-event">历史事件</span>
        <h2 class="detail-title" style="margin-top:6px;">${escapeHtml(e.title)}</h2>
        <div class="detail-subtitle">
          时间：${escapeHtml(e.time?.raw || e.time?.year || '')}<br/>
          地点：${escapeHtml(e.location || '未详')}
        </div>
        <p style="font-size:13px;">${escapeHtml(e.summary || '')}</p>
      </div>

      <div class="detail-section">
        <div class="section-label">涉事人物与角色（${(e.participants || []).length}）</div>
        <div class="clickable-list">${participantsHtml}</div>
      </div>

      <div class="detail-section">
        <div class="section-label">史料溯源（Citations）</div>
        ${citationsHtml || '<div class="list-card-sub">暂无原文引证</div>'}
      </div>

      ${conflictsHtml ? `
        <div class="detail-section">
          <div class="section-label">史料异同 / 存疑（Conflicts）</div>
          ${conflictsHtml}
        </div>
      ` : ''}
    `;

    bindDetailJumpHandlers();
  }

  function renderEdgeDetail(edge) {
    if (edge.edgeKind === 'participation') {
      renderEventDetail(edge.eventId);
      return;
    }
    const p1 = state.data.persons[edge.source];
    const p2 = state.data.persons[edge.target];
    const sharedEventsHtml = (edge.eventIds || [])
      .map((eid) => {
        const e = state.data.events[eid];
        return `
          <div class="list-card" data-jump-event="${escapeHtml(eid)}">
            <div class="list-card-title">${escapeHtml(e?.title || eid)}</div>
            <div class="list-card-sub">${escapeHtml(e?.time?.raw || '')} · ${escapeHtml(e?.location || '')}</div>
          </div>
        `;
      })
      .join('');

    const staticHtml = (edge.staticRelations || [])
      .map(
        (r) => `
        <div class="citation-box">
          <div class="citation-source">静态关系：${escapeHtml(r.label)}</div>
          <div class="citation-quote">${escapeHtml(r.citation || '')}</div>
        </div>
      `
      )
      .join('');

    els.detailPanel.innerHTML = `
      <div class="detail-section">
        <span class="badge badge-person">人物关联</span>
        <h2 class="detail-title" style="margin-top:6px;">${escapeHtml(p1?.name)} ⇄ ${escapeHtml(p2?.name)}</h2>
        <div class="detail-subtitle">共在 ${(edge.eventIds || []).length} 件史事中产生交集</div>
      </div>
      ${staticHtml ? `<div class="detail-section"><div class="section-label">背景关系</div>${staticHtml}</div>` : ''}
      <div class="detail-section">
        <div class="section-label">共同参与的史事</div>
        <div class="clickable-list">${sharedEventsHtml || '<div class="list-card-sub">暂无共同事件</div>'}</div>
      </div>
    `;
    bindDetailJumpHandlers();
  }

  function bindDetailJumpHandlers() {
    els.detailPanel.querySelectorAll('[data-jump-person]').forEach((el) => {
      el.addEventListener('click', () => {
        const pid = el.getAttribute('data-jump-person');
        state.selectedId = pid;
        renderPersonDetail(pid);
        focusNodeInChart(pid);
      });
    });
    els.detailPanel.querySelectorAll('[data-jump-event]').forEach((el) => {
      el.addEventListener('click', () => {
        const eid = el.getAttribute('data-jump-event');
        state.selectedId = eid;
        renderEventDetail(eid);
        renderTimeline();
        focusNodeInChart(eid);
      });
    });
  }

  // BFS 查找两个人通过事件串联的最短路径
  function findShortestPath(startPersonId, endPersonId) {
    if (startPersonId === endPersonId) {
      return [startPersonId];
    }
    const adj = new Map();
    const addEdge = (u, v) => {
      if (!adj.has(u)) adj.set(u, []);
      adj.get(u).push(v);
    };
    Object.values(state.data.events).forEach((e) => {
      (e.participants || []).forEach((pt) => {
        addEdge(pt.person_id, e.id);
        addEdge(e.id, pt.person_id);
      });
    });

    const queue = [[startPersonId]];
    const visited = new Set([startPersonId]);
    while (queue.length > 0) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      const neighbors = adj.get(curr) || [];
      for (const nxt of neighbors) {
        if (visited.has(nxt)) continue;
        const nextPath = [...path, nxt];
        if (nxt === endPersonId) return nextPath;
        visited.add(nxt);
        queue.push(nextPath);
      }
    }
    return null;
  }

  function clearPathHighlight() {
    state.highlightedPathNodes.clear();
    state.highlightedPathEdges.clear();
    els.pathResultText.textContent = '';
  }

  function bindEvents() {
    // 视图模式切换
    els.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        els.modeButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.mode = btn.dataset.mode;
        renderGraph();
      });
    });

    // 路径查找栏开关
    els.togglePathBtn.addEventListener('click', () => {
      els.pathBar.classList.toggle('hidden');
    });

    els.runPathBtn.addEventListener('click', () => {
      const startId = els.pathStart.value;
      const endId = els.pathEnd.value;
      const path = findShortestPath(startId, endId);
      clearPathHighlight();
      if (!path) {
        els.pathResultText.textContent = '未找到串联路径（两者暂无共同事件链）。';
        renderGraph();
        return;
      }
      for (let i = 0; i < path.length; i++) {
        state.highlightedPathNodes.add(path[i]);
        if (i < path.length - 1) {
          state.highlightedPathEdges.add(`${path[i]}--${path[i + 1]}`);
        }
      }
      const readable = path
        .map((id) => state.data.persons[id]?.name || `【${state.data.events[id]?.title || id}】`)
        .join(' → ');
      els.pathResultText.textContent = `串联路径：${readable}`;
      // 路径高亮在人物-事件图模式下最直观
      if (state.mode !== 'bipartite') {
        state.mode = 'bipartite';
        els.modeButtons.forEach((b) => b.classList.toggle('active', b.dataset.mode === 'bipartite'));
      }
      renderGraph();
    });

    els.clearPathBtn.addEventListener('click', () => {
      clearPathHighlight();
      renderGraph();
    });

    // 搜索框
    els.searchInput.addEventListener('input', () => {
      const q = els.searchInput.value.trim();
      if (!q || !state.fuse) {
        els.searchResults.classList.add('hidden');
        return;
      }
      const hits = state.fuse.search(q).slice(0, 8);
      if (hits.length === 0) {
        els.searchResults.innerHTML = '<div class="search-item"><span class="search-item-sub">无匹配结果</span></div>';
      } else {
        els.searchResults.innerHTML = hits
          .map(({ item }) => `
            <div class="search-item" data-kind="${escapeHtml(item.kind)}" data-id="${escapeHtml(item.id)}">
              <div>
                <div class="search-item-main">${escapeHtml(item.title)}</div>
                <div class="search-item-sub">${escapeHtml(item.sub)}</div>
              </div>
              <span class="badge ${item.kind === 'person' ? 'badge-person' : 'badge-event'}">
                ${item.kind === 'person' ? '人物' : '事件'}
              </span>
            </div>
          `)
          .join('');
      }
      els.searchResults.classList.remove('hidden');

      els.searchResults.querySelectorAll('.search-item[data-id]').forEach((el) => {
        el.addEventListener('click', () => {
          const kind = el.getAttribute('data-kind');
          const id = el.getAttribute('data-id');
          state.selectedId = id;
          els.searchResults.classList.add('hidden');
          // 若搜索目标不在当前时间窗内，自动扩展时间窗以使其在图谱中可见
          if (kind === 'event') {
            const y = state.data.events[id]?.time?.year;
            if (typeof y === 'number' && (y < state.yearMin || y > state.yearMax)) {
              state.yearMin = Math.min(state.yearMin, y);
              state.yearMax = Math.max(state.yearMax, y);
              syncTimeControls();
              renderAll();
            }
            renderEventDetail(id);
          } else {
            const { visiblePersonIds } = getFilteredData();
            if (!visiblePersonIds.has(id)) {
              const pEvents = (state.data.persons[id]?.event_ids || [])
                .map((eid) => state.data.events[eid]?.time?.year)
                .filter((y) => typeof y === 'number');
              if (pEvents.length) {
                state.yearMin = Math.min(state.yearMin, Math.min(...pEvents));
                state.yearMax = Math.max(state.yearMax, Math.max(...pEvents));
              } else {
                state.yearMin = state.dataMinYear;
                state.yearMax = state.dataMaxYear;
              }
              syncTimeControls();
              renderAll();
            }
            renderPersonDetail(id);
          }
          renderTimeline();
          focusNodeInChart(id);
        });
      });
    });

    document.addEventListener('click', (e) => {
      if (!els.searchInput.contains(e.target) && !els.searchResults.contains(e.target)) {
        els.searchResults.classList.add('hidden');
      }
    });

    // 时间过滤联动
    const updateTimeFromInputs = () => {
      const minV = Math.max(state.dataMinYear, Number(els.yearMinInput.value));
      const maxV = Math.min(state.dataMaxYear, Number(els.yearMaxInput.value));
      state.yearMin = Math.min(minV, maxV);
      state.yearMax = Math.max(minV, maxV);
      syncTimeControls();
      renderAll();
    };
    els.yearMinInput.addEventListener('change', updateTimeFromInputs);
    els.yearMaxInput.addEventListener('change', updateTimeFromInputs);

    els.defaultTimeBtn.addEventListener('click', () => {
      const [initMin, initMax] = getDefaultTimeWindow(state.dataMinYear, state.dataMaxYear);
      state.yearMin = initMin;
      state.yearMax = initMax;
      syncTimeControls();
      renderAll();
    });

    els.fullTimeBtn.addEventListener('click', () => {
      state.yearMin = state.dataMinYear;
      state.yearMax = state.dataMaxYear;
      syncTimeControls();
      renderAll();
    });

    // 时间区间时间轴拖拽交互
    let dragMode = null; // 'min' | 'max' | 'move'
    let dragStartX = 0;
    let dragInitMin = 0;
    let dragInitMax = 0;

    const startDrag = (mode, e) => {
      e.preventDefault();
      e.stopPropagation();
      dragMode = mode;
      dragStartX = e.clientX;
      dragInitMin = state.yearMin;
      dragInitMax = state.yearMax;
      document.addEventListener('pointermove', onDragMove);
      document.addEventListener('pointerup', onDragEnd);
    };

    const onDragMove = (e) => {
      if (!dragMode || !els.rangeAxis) return;
      const rect = els.rangeAxis.getBoundingClientRect();
      if (rect.width <= 0) return;
      const totalSpan = Math.max(1, state.dataMaxYear - state.dataMinYear);
      const deltaYears = Math.round(((e.clientX - dragStartX) / rect.width) * totalSpan);

      if (dragMode === 'min') {
        state.yearMin = Math.max(state.dataMinYear, Math.min(dragInitMax - 1, dragInitMin + deltaYears));
      } else if (dragMode === 'max') {
        state.yearMax = Math.min(state.dataMaxYear, Math.max(dragInitMin + 1, dragInitMax + deltaYears));
      } else if (dragMode === 'move') {
        const winSpan = dragInitMax - dragInitMin;
        let nextMin = dragInitMin + deltaYears;
        if (nextMin < state.dataMinYear) nextMin = state.dataMinYear;
        if (nextMin + winSpan > state.dataMaxYear) nextMin = state.dataMaxYear - winSpan;
        state.yearMin = nextMin;
        state.yearMax = nextMin + winSpan;
      }
      syncTimeControls();
      renderAll();
    };

    const onDragEnd = () => {
      dragMode = null;
      document.removeEventListener('pointermove', onDragMove);
      document.removeEventListener('pointerup', onDragEnd);
    };

    els.handleMin.addEventListener('pointerdown', (e) => startDrag('min', e));
    els.handleMax.addEventListener('pointerdown', (e) => startDrag('max', e));
    els.rangeWindow.addEventListener('pointerdown', (e) => {
      if (e.target === els.handleMin || e.target === els.handleMax) return;
      startDrag('move', e);
    });

    // 导入 JSON
    els.fileImport.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          applyDataset(parsed);
        } catch (err) {
          alert('JSON 解析失败：' + err.message);
        }
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });

    // 加载内置示例数据
    const loadSampleData = async () => {
      try {
        const resp = await fetch('./data/sample-data.json');
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const json = await resp.json();
        applyDataset(json);
      } catch (err) {
        alert('加载示例数据失败（若使用 file:// 直接打开，请改用本地 HTTP 服务器或 Vercel 部署）：' + err.message);
      }
    };
    document.getElementById('load-sample-btn')?.addEventListener('click', loadSampleData);
    document.getElementById('empty-load-sample-btn')?.addEventListener('click', loadSampleData);
  }

  initChart();
  bindEvents();
})();
