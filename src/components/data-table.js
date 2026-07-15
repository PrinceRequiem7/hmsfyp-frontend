/**
 * DataTable — reusable sortable, searchable, paginated table component.
 * Usage: new DataTable({ container, columns, data, onRowClick, actions })
 */
import { APP_CONFIG } from '../config/app.js';
import { debounce, paginate } from '../utils/helpers.js';

export class DataTable {
  constructor({ container, columns, data = [], onRowClick = null, actions = null, perPage = APP_CONFIG.ITEMS_PER_PAGE }) {
    this.container = typeof container === 'string' ? document.querySelector(container) : container;
    this.columns = columns;
    this.allData = data;
    this.filteredData = [...data];
    this.onRowClick = onRowClick;
    this.actions = actions;
    this.perPage = perPage;
    this.page = 1;
    this.sortKey = null;
    this.sortDir = 'asc';
    this.searchTerm = '';
    if (this.container) this.render();
  }

  setData(data) {
    this.allData = data;
    this.filteredData = [...data];
    this.page = 1;
    this.render();
  }

  sort(key) {
    if (this.sortKey === key) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    else { this.sortKey = key; this.sortDir = 'asc'; }
    this.filteredData.sort((a, b) => {
      const v1 = a[key] ?? ''; const v2 = b[key] ?? '';
      const cmp = String(v1).localeCompare(String(v2), undefined, { numeric: true });
      return this.sortDir === 'asc' ? cmp : -cmp;
    });
    this.page = 1;
    this.renderTable();
  }

  search(term) {
    this.searchTerm = term.toLowerCase();
    this.filteredData = this.allData.filter(row =>
      Object.values(row).some(v => String(v).toLowerCase().includes(this.searchTerm))
    );
    this.page = 1;
    this.renderTable();
  }

  render() {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="filter-bar">
        <div class="search-wrap">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd"/>
          </svg>
          <input type="search" class="search-input" id="dt-search-${this._id()}" placeholder="Search table…" aria-label="Search">
        </div>
        <div class="flex gap-2" id="dt-toolbar-${this._id()}"></div>
      </div>
      <div class="data-table-wrap" id="dt-wrap-${this._id()}"></div>
      <div class="flex items-center justify-between mt-4 text-sm text-slate-500" id="dt-footer-${this._id()}"></div>`;

    document.getElementById(`dt-search-${this._id()}`)
      ?.addEventListener('input', debounce(e => this.search(e.target.value), 250));
    this.renderTable();
  }

  renderTable() {
    const wrap = this.container?.querySelector('.data-table-wrap');
    const footer = this.container?.querySelector(`[id^="dt-footer-"]`);
    if (!wrap) return;
    const { items, total, pages } = paginate(this.filteredData, this.page, this.perPage);

    if (items.length === 0) {
      wrap.innerHTML = `<div class="empty-state"><svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803 7.5 7.5 0 0015.803 15.803z"/></svg><p class="empty-state-title">No results found</p><p class="empty-state-desc">Try adjusting your search or filters.</p></div>`;
      if (footer) footer.innerHTML = '';
      return;
    }

    const sortIcon = (key) => {
      if (this.sortKey !== key) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3.5 h-3.5 opacity-30"><path fill-rule="evenodd" d="M2.24 6.8a.75.75 0 001.06-.04l1.95-2.1v8.59a.75.75 0 001.5 0V4.66l1.95 2.1a.75.75 0 101.1-1.02L6.7 3.13a.75.75 0 00-1.1 0L3.28 5.74a.75.75 0 00-.04 1.06zm10.82 1.4a.75.75 0 00-1.1 0l-2.1 2.26a.75.75 0 101.1 1.02l1.95-2.1v8.59a.75.75 0 001.5 0V9.38l1.95 2.1a.75.75 0 101.1-1.02l-2.1-2.26a.75.75 0 00-.9-.04l-.35.34z" clip-rule="evenodd"/></svg>`;
      return this.sortDir === 'asc'
        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3.5 h-3.5"><path fill-rule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z" clip-rule="evenodd"/></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-3.5 h-3.5"><path fill-rule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clip-rule="evenodd"/></svg>`;
    };

    const thead = this.columns.map(c =>
      c.sortable !== false
        ? `<th class="sortable" data-key="${c.key}" onclick="this.closest('table').dataTable.sort('${c.key}')">${c.label} ${sortIcon(c.key)}</th>`
        : `<th>${c.label}</th>`
    ).join('');

    const tbody = items.map(row => {
      const cells = this.columns.map(c => {
        const val = c.render ? c.render(row[c.key], row) : (row[c.key] ?? '—');
        return `<td>${val}</td>`;
      }).join('');
      const actionsHtml = this.actions ? `<td class="text-right">${this.actions(row)}</td>` : '';
      return `<tr class="${this.onRowClick ? 'cursor-pointer' : ''}" data-id="${row.id}">${cells}${actionsHtml}</tr>`;
    }).join('');

    const actionsHeader = this.actions ? '<th class="text-right">Actions</th>' : '';
    wrap.innerHTML = `<table class="data-table"><thead><tr>${thead}${actionsHeader}</tr></thead><tbody>${tbody}</tbody></table>`;
    wrap.querySelector('table').dataTable = this;

    if (this.onRowClick) {
      wrap.querySelectorAll('tbody tr').forEach(tr => {
        tr.addEventListener('click', () => {
          const row = this.filteredData.find(r => String(r.id) === tr.dataset.id);
          if (row) this.onRowClick(row);
        });
      });
    }

    // Footer
    if (footer) {
      const start = (this.page - 1) * this.perPage + 1;
      const end = Math.min(this.page * this.perPage, total);
      footer.innerHTML = `
        <span>Showing ${start}–${end} of ${total} results</span>
        <div class="pagination">
          <button class="page-btn" ${this.page <= 1 ? 'disabled' : ''} onclick="this.closest('[id]').parentElement.querySelector('table')?.dataTable?.goPage(${this.page - 1})">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4"><path fill-rule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clip-rule="evenodd"/></svg>
          </button>
          ${Array.from({length: Math.min(pages, 5)}, (_, i) => {
            const p = i + 1;
            return `<button class="page-btn ${p === this.page ? 'active' : ''}" onclick="this.closest('[id]').parentElement.querySelector('table')?.dataTable?.goPage(${p})">${p}</button>`;
          }).join('')}
          <button class="page-btn" ${this.page >= pages ? 'disabled' : ''} onclick="this.closest('[id]').parentElement.querySelector('table')?.dataTable?.goPage(${this.page + 1})">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" class="w-4 h-4"><path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clip-rule="evenodd"/></svg>
          </button>
        </div>`;
    }
  }

  goPage(p) {
    const pages = Math.ceil(this.filteredData.length / this.perPage);
    if (p < 1 || p > pages) return;
    this.page = p;
    this.renderTable();
  }

  _id() { return this._uid || (this._uid = Math.random().toString(36).slice(2, 7)); }
}
