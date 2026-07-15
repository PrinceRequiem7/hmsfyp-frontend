/**
 * Lightweight hash-based SPA router.
 * Routes map to page module functions that render into #app-content.
 * No dependency on external libraries.
 */

const routes = {};
let currentRoute = null;

export const Router = {
  /**
   * Register a route.
   * @param {string} path - e.g. '/dashboard', '/patients/:id'
   * @param {Function} handler - async function(params) called to render the page
   */
  register(path, handler) {
    routes[path] = handler;
  },

  /** Navigate to a path programmatically */
  navigate(path) {
    window.location.hash = path;
  },

  /** Get current route path from hash */
  current() {
    return window.location.hash.slice(1) || '/';
  },

  /** Match a path against registered routes, extracting :param values */
  match(path) {
    for (const [pattern, handler] of Object.entries(routes)) {
      const paramNames = [];
      const regexStr = pattern.replace(/:([^/]+)/g, (_, name) => { paramNames.push(name); return '([^/]+)'; });
      const regex = new RegExp(`^${regexStr}$`);
      const match = path.match(regex);
      if (match) {
        const params = {};
        paramNames.forEach((name, i) => { params[name] = decodeURIComponent(match[i + 1]); });
        return { handler, params };
      }
    }
    return null;
  },

  /** Handle a route change */
  async dispatch(path) {
    // Strip query string for matching
    const [cleanPath, queryStr] = path.split('?');
    const query = Object.fromEntries(new URLSearchParams(queryStr || ''));
    const matched = Router.match(cleanPath);
    currentRoute = cleanPath;
    if (matched) {
      await matched.handler({ ...matched.params, query });
    } else {
      await Router.notFound();
    }
  },

  /** 404 fallback */
  async notFound() {
    const content = document.getElementById('app-content');
    if (content) {
      content.innerHTML = `
        <div class="page-container">
          <div class="empty-state py-32">
            <svg class="empty-state-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <h2 class="empty-state-title text-xl">Page Not Found</h2>
            <p class="empty-state-desc mb-6">The page you're looking for doesn't exist or you don't have access.</p>
            <button onclick="Router.navigate('/dashboard')" class="btn-primary">Go to Dashboard</button>
          </div>
        </div>`;
    }
  },

  /** Start the router — listen for hashchange events */
  start() {
    window.addEventListener('hashchange', () => Router.dispatch(Router.current()));
    Router.dispatch(Router.current());
  },
};

// Make navigate accessible globally from inline onclick attributes
window.Router = Router;
