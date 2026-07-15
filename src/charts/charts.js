/**
 * Chart utilities — consistent Chart.js wrappers with HMS design system colours.
 */
import Chart from 'chart.js/auto';

const PALETTE = ['#1a5276','#2e86c1','#148f77','#b7950b','#922b21','#6c3483','#117a65','#1f618d'];
const PALETTE_LIGHT = ['#d6eaf8','#d1f2eb','#fdebd0','#f9ebea','#e8daef','#d5f5e3','#d6eaf8','#fdfefe'];

function commonOptions(darkMode = false) {
  const textColor = darkMode ? '#94a3b8' : '#64748b';
  const gridColor = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: textColor, font: { family: 'Inter', size: 12 }, padding: 16, usePointStyle: true, pointStyleWidth: 8 } },
      tooltip: { backgroundColor: darkMode ? '#1e293b' : '#ffffff', titleColor: darkMode ? '#e2e8f0' : '#1e293b', bodyColor: textColor, borderColor: darkMode ? '#334155' : '#e2e8f0', borderWidth: 1, padding: 12, cornerRadius: 10, boxPadding: 4 },
    },
    scales: {
      x: { ticks: { color: textColor, font: { family: 'Inter', size: 11 } }, grid: { color: gridColor, drawBorder: false } },
      y: { ticks: { color: textColor, font: { family: 'Inter', size: 11 } }, grid: { color: gridColor, drawBorder: false } },
    },
  };
}

function isDark() { return document.documentElement.classList.contains('dark'); }

/** Line chart */
export function createLineChart(canvasId, { labels, datasets, title = '' }) {
  const ctx = document.getElementById(canvasId)?.getContext('2d');
  if (!ctx) return null;
  const dark = isDark();
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: datasets.map((d, i) => ({
        label: d.label,
        data: d.data,
        borderColor: PALETTE[i % PALETTE.length],
        backgroundColor: PALETTE_LIGHT[i % PALETTE_LIGHT.length] + '60',
        fill: d.fill ?? true,
        tension: 0.4,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: PALETTE[i % PALETTE.length],
        borderWidth: 2,
        ...d,
      })),
    },
    options: {
      ...commonOptions(dark),
      plugins: { ...commonOptions(dark).plugins, title: title ? { display: true, text: title, color: dark ? '#e2e8f0' : '#1e293b', font: { size: 13, weight: '600', family: 'Inter' }, padding: { bottom: 12 } } : { display: false } },
    },
  });
}

/** Bar chart */
export function createBarChart(canvasId, { labels, datasets, title = '', horizontal = false }) {
  const ctx = document.getElementById(canvasId)?.getContext('2d');
  if (!ctx) return null;
  const dark = isDark();
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: datasets.map((d, i) => ({
        label: d.label,
        data: d.data,
        backgroundColor: d.colors || PALETTE.map(c => c + 'cc'),
        borderColor: d.colors || PALETTE,
        borderWidth: 0,
        borderRadius: 6,
        borderSkipped: false,
        ...d,
      })),
    },
    options: {
      ...commonOptions(dark),
      indexAxis: horizontal ? 'y' : 'x',
      plugins: { ...commonOptions(dark).plugins, legend: { display: datasets.length > 1, ...commonOptions(dark).plugins.legend } },
    },
  });
}

/** Pie / Doughnut chart */
export function createPieChart(canvasId, { labels, data, type = 'pie', title = '' }) {
  const ctx = document.getElementById(canvasId)?.getContext('2d');
  if (!ctx) return null;
  const dark = isDark();
  return new Chart(ctx, {
    type,
    data: {
      labels,
      datasets: [{ data, backgroundColor: PALETTE.map(c => c + 'dd'), borderColor: dark ? '#1e293b' : '#ffffff', borderWidth: 2, hoverOffset: 6 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: type === 'doughnut' ? '65%' : 0,
      plugins: {
        legend: { position: 'bottom', labels: { color: dark ? '#94a3b8' : '#64748b', font: { family: 'Inter', size: 11 }, padding: 12, usePointStyle: true, pointStyleWidth: 8 } },
        tooltip: commonOptions(dark).plugins.tooltip,
        title: title ? { display: true, text: title, color: dark ? '#e2e8f0' : '#1e293b', font: { size: 13, weight: '600', family: 'Inter' } } : { display: false },
      },
    },
  });
}

/** Destroy a chart instance safely */
export function destroyChart(chart) {
  if (chart && chart.destroy) chart.destroy();
}

/** Export chart as PNG download */
export function exportChartPng(canvasId, filename = 'chart.png') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
