<template>
  <div class="shell">
    <header class="topbar">
      <div class="topbar-inner">
        <RouterLink to="/" class="brand">
          <span class="brand-mark">LFV</span>
          <span class="brand-text">{{ L('Research & Innovation') }}</span>
        </RouterLink>
        <nav class="nav" :aria-label="L('Main')">
          <RouterLink v-for="l in links" :key="l.to" :to="l.to" class="nav-link" :class="{ active: isActive(l.to) }">{{ L(l.label) }}</RouterLink>
        </nav>
        <RouterLink to="/guide" class="nav-link guide-link" :class="{ active: isActive('/guide') }" :title="L('What SESAR, the ATM Master Plan, SDOs, CP1 and CP2 are')">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>
          {{ L('Guide') }}
        </RouterLink>
        <div class="lang" role="group" :aria-label="L('Language')">
          <button :class="{ active: locale === 'en' }" :aria-pressed="locale === 'en'" lang="en" title="English" @click="setLocale('en')">EN</button>
          <button :class="{ active: locale === 'sv' }" :aria-pressed="locale === 'sv'" lang="sv" title="Svenska" @click="setLocale('sv')">SV</button>
        </div>
        <button class="theme-btn" :title="theme === 'dark' ? L('Switch to light mode') : L('Switch to dark mode')" @click="toggleTheme" :aria-label="L('Toggle colour theme')">
          <svg v-if="theme === 'dark'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
        </button>
      </div>
    </header>
    <main>
      <RouterView :key="locale" />
    </main>
    <footer class="footer">
      <div class="page footer-inner">
        <span v-html="L(FOOTER)" />
      </div>
    </footer>
    <VizTooltip />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import VizTooltip from './components/VizTooltip.vue'
import { locale, setLocale, L } from './lib/i18n.js'

const FOOTER = `LFV's participation in SESAR, Horizon and Trafikverket-funded research projects. Facts from
  <a href="https://cordis.europa.eu" target="_blank" rel="noopener">CORDIS</a> and
  <a href="https://fudinfo.trafikverket.se/fudinfoexternwebb/pages/ProjektListaNy.aspx" target="_blank" rel="noopener">Trafikverket's research register</a>; links to the
  <a href="https://www.sesarju.eu/masterplan" target="_blank" rel="noopener">European ATM Master Plan 2025</a> and the CP2 proposal.`

const route = useRoute()
const links = [
  { to: '/', label: 'Projects' },
  { to: '/timeline', label: 'Timeline' },
  { to: '/atm-plan', label: 'ATM Master Plan' },
  { to: '/network', label: 'Network' },
  { to: '/funding', label: 'Funding' },
  { to: '/trl', label: 'TRL' },
  { to: '/partners', label: 'Partners' },
]
const isActive = (to) => (to === '/' ? route.path === '/' || route.path.startsWith('/project') : route.path.startsWith(to))

const theme = ref('light')
function applyTheme(v) {
  theme.value = v
  document.documentElement.setAttribute('data-theme', v)
}
function toggleTheme() {
  const next = theme.value === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  try { localStorage.setItem('theme', next) } catch { /* ignore */ }
}
onMounted(() => {
  let saved = null
  try { saved = localStorage.getItem('theme') } catch { /* ignore */ }
  if (saved) applyTheme(saved)
  else theme.value = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
})
</script>

<style scoped>
.shell { min-height: 100vh; display: flex; flex-direction: column; }
main { flex: 1; }
.topbar {
  position: sticky; top: 0; z-index: 20;
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  backdrop-filter: saturate(160%) blur(8px);
  border-bottom: 1px solid var(--border);
}
.topbar-inner { max-width: 1240px; margin: 0 auto; padding: 10px 20px; display: flex; align-items: center; gap: 24px; }
.brand { display: flex; align-items: center; gap: 10px; color: var(--text); text-decoration: none; flex: none; }
.brand-mark { background: #d9541a; color: #fff; font-weight: 800; font-size: 0.8rem; padding: 4px 7px; border-radius: 6px; letter-spacing: 0.04em; }
.brand-text { font-weight: 650; font-size: 0.95rem; }
.nav { display: flex; gap: 2px; flex: 1; overflow-x: auto; scrollbar-width: none; }
.nav-link { padding: 6px 12px; border-radius: 8px; color: var(--text-2); font-size: 0.9rem; font-weight: 500; white-space: nowrap; text-decoration: none; }
.nav-link:hover { background: var(--surface-2); color: var(--text); text-decoration: none; }
.nav-link.active { color: var(--text); background: var(--surface-2); }
.guide-link { flex: none; display: inline-flex; align-items: center; gap: 6px; }
.lang { flex: none; display: inline-flex; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: var(--surface); }
.lang button { border: none; background: none; padding: 0 9px; height: 32px; cursor: pointer; color: var(--text-2); font-size: 0.78rem; font-weight: 600; letter-spacing: 0.03em; }
.lang button.active { background: var(--accent-soft); color: var(--text); }
.theme-btn { flex: none; border: 1px solid var(--border); background: var(--surface); color: var(--text-2); border-radius: 8px; width: 34px; height: 34px; display: grid; place-items: center; cursor: pointer; }
.theme-btn:hover { color: var(--text); }
.footer { border-top: 1px solid var(--border); margin-top: 32px; }
.footer-inner { padding-top: 18px; padding-bottom: 24px; color: var(--text-3); font-size: 0.8rem; }
@media (max-width: 720px) {
  .brand-text { display: none; }
  .topbar-inner { gap: 10px; padding: 8px 12px; }
}
</style>
