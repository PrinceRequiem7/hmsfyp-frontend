/**
 * App shell — renders the main sidebar + topbar + content shell.
 * Called once on app init; page content is updated by the router.
 */
import { renderSidebar } from '../components/sidebar.js';
import { renderTopbar } from '../components/topbar.js';

export function renderAppShell() {
  document.body.innerHTML = `
    <!-- Toast container (always present) -->
    <div class="toast-container" aria-live="polite" aria-atomic="true"></div>

    <!-- Sidebar -->
    <aside id="sidebar" class="sidebar" aria-label="Sidebar navigation"></aside>

    <!-- Mobile overlay -->
    <div id="sidebar-overlay" class="fixed inset-0 z-30 bg-black/40 hidden lg:hidden" onclick="document.getElementById('sidebar').classList.toggle('-translate-x-full'); this.classList.add('hidden');"></div>

    <!-- Topbar -->
    <header id="topbar" class="topbar" role="banner"></header>

    <!-- Main content -->
    <main id="main-content" class="main-content" aria-label="Main content">
      <div id="app-content" class="animate-fade-in"></div>
    </main>`;

  renderSidebar();
  renderTopbar();
}

export function setPageContent(html, breadcrumbs = []) {
  const content = document.getElementById('app-content');
  if (content) {
    content.innerHTML = html;
    content.className = 'animate-fade-in';
  }
  renderTopbar(breadcrumbs);
}

export function showPageLoader() {
  const content = document.getElementById('app-content');
  if (content) content.innerHTML = `
    <div class="page-container">
      <div class="flex items-center justify-center py-32">
        <div class="text-center">
          <div class="spinner spinner-lg text-brand mx-auto mb-4"></div>
          <p class="text-sm text-slate-400">Loading…</p>
        </div>
      </div>
    </div>`;
}
