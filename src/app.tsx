import { useMemo, useState } from 'preact/hooks'
import {
  AlertTriangle,
  CheckCircle2,
  Clipboard,
  FileJson,
  Globe2,
  Languages,
  Layers3,
  Search,
  Upload,
} from 'lucide-preact'

type LocaleId = 'en' | 'es' | 'de'
type IssueKind = 'missing' | 'stale'
type IssueKindFilter = IssueKind | 'all'

type Issue = {
  locale: LocaleId
  key: string
  kind: IssueKind
}

const localeLabels: Record<LocaleId, string> = {
  en: 'English',
  es: 'Spanish',
  de: 'German',
}

const initialLocales: Record<LocaleId, string> = {
  en: JSON.stringify({
    nav: { dashboard: 'Dashboard', billing: 'Billing', settings: 'Settings' },
    actions: { save: 'Save changes', cancel: 'Cancel', export: 'Export report' },
    billing: { title: 'Invoices', empty: 'No invoices yet', overdue: 'Overdue' },
  }, null, 2),
  es: JSON.stringify({
    nav: { dashboard: 'Panel', billing: 'Facturacion' },
    actions: { save: 'Guardar cambios', cancel: 'Cancelar', export: 'Exportar informe' },
    billing: { title: 'Facturas', overdue: 'Vencida' },
  }, null, 2),
  de: JSON.stringify({
    nav: { dashboard: 'Dashboard', billing: 'Abrechnung', settings: 'Einstellungen', legacy: 'Alt' },
    actions: { save: 'Anderungen speichern', cancel: 'Abbrechen' },
    billing: { title: 'Rechnungen', empty: 'Noch keine Rechnungen' },
  }, null, 2),
}

const flatten = (value: unknown, prefix = ''): Record<string, string> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return prefix ? { [prefix]: String(value ?? '') } : {}
  }

  return Object.entries(value as Record<string, unknown>).reduce<Record<string, string>>((acc, [key, item]) => ({
    ...acc,
    ...flatten(item, prefix ? `${prefix}.${key}` : key),
  }), {})
}

const parseLocale = (source: string) => {
  try {
    return { keys: flatten(JSON.parse(source)), error: '' }
  } catch (error) {
    return { keys: {} as Record<string, string>, error: error instanceof Error ? error.message : 'Invalid locale JSON' }
  }
}

const setNested = (target: Record<string, unknown>, path: string, value: string) => {
  const parts = path.split('.')
  let cursor = target
  parts.slice(0, -1).forEach((part) => {
    cursor[part] = cursor[part] && typeof cursor[part] === 'object' ? cursor[part] : {}
    cursor = cursor[part] as Record<string, unknown>
  })
  cursor[parts[parts.length - 1]] = value
}

export function App() {
  const [locales, setLocales] = useState(initialLocales)
  const [activeLocale, setActiveLocale] = useState<LocaleId>('es')
  const [query, setQuery] = useState('')
  const [issueFilter, setIssueFilter] = useState<IssueKindFilter>('all')
  const parsed = useMemo(() => ({
    en: parseLocale(locales.en),
    es: parseLocale(locales.es),
    de: parseLocale(locales.de),
  }), [locales])
  const baseKeys = Object.keys(parsed.en.keys)
  const issues = (['es', 'de'] as LocaleId[]).flatMap((locale) => {
    const localeKeys = Object.keys(parsed[locale].keys)
    const missing = baseKeys.filter((key) => !localeKeys.includes(key)).map((key): Issue => ({ locale, key, kind: 'missing' }))
    const stale = localeKeys.filter((key) => !baseKeys.includes(key)).map((key): Issue => ({ locale, key, kind: 'stale' }))
    return [...missing, ...stale]
  })
  const visibleIssues = issues.filter((issue) => {
    const matchesKind = issueFilter === 'all' || issue.kind === issueFilter
    const matchesQuery = `${issue.locale} ${issue.kind} ${issue.key}`.toLowerCase().includes(query.toLowerCase())

    return matchesKind && matchesQuery
  })
  const coverage = (locale: LocaleId) => {
    const missing = issues.filter((issue) => issue.locale === locale && issue.kind === 'missing').length
    return Math.round(((baseKeys.length - missing) / Math.max(baseKeys.length, 1)) * 100)
  }
  const selectedParsed = parsed[activeLocale]

  const setLocaleText = (locale: LocaleId, value: string) => {
    setLocales((current) => ({ ...current, [locale]: value }))
  }

  const loadSamples = async () => {
    const [en, es, de] = await Promise.all([
      fetch('/sample-en.json').then((response) => response.text()),
      fetch('/sample-es.json').then((response) => response.text()),
      fetch('/sample-de.json').then((response) => response.text()),
    ])
    setLocales({ en, es, de })
    setActiveLocale('es')
  }

  const loadLocaleFile = async (file: File | null) => {
    if (!file) {
      return
    }

    setLocaleText(activeLocale, await file.text())
  }

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify({
        baseKeys: baseKeys.length,
        coverage: { es: coverage('es'), de: coverage('de') },
        issues,
      }, null, 2))
    } catch {
      // Clipboard can be blocked in preview sandboxes.
    }
  }

  const copyMissingStub = async () => {
    const stub: Record<string, unknown> = {}
    issues
      .filter((issue) => issue.locale === activeLocale && issue.kind === 'missing')
      .forEach((issue) => setNested(stub, issue.key, ''))

    try {
      await navigator.clipboard.writeText(JSON.stringify(stub, null, 2))
    } catch {
      // Clipboard can be blocked in preview sandboxes.
    }
  }

  return (
    <main class="min-h-screen bg-[#f5f7fb] text-slate-950">
      <section class="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <header class="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-700 text-white">
              <Languages size={24} />
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">Localization QA workspace</p>
              <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Preact I18n Coverage Dashboard</h1>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button class="inline-flex items-center gap-2 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-100" type="button" onClick={loadSamples}>
              <FileJson size={16} />
              Load samples
            </button>
            <label class="inline-flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Upload size={16} />
              Import active
              <input class="sr-only" type="file" accept=".json,application/json" onChange={(event) => void loadLocaleFile(event.currentTarget.files?.[0] ?? null)} />
            </label>
            <button class="rounded-md bg-slate-950 p-2 text-white hover:bg-slate-800" type="button" onClick={copyReport} aria-label="Copy i18n report">
              <Clipboard size={17} />
            </button>
          </div>
        </header>

        <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Base keys', value: baseKeys.length.toString(), icon: Layers3, color: 'text-slate-700' },
            { label: 'Spanish coverage', value: `${coverage('es')}%`, icon: Globe2, color: 'text-sky-700' },
            { label: 'German coverage', value: `${coverage('de')}%`, icon: Globe2, color: 'text-indigo-700' },
            { label: 'Open issues', value: issues.length.toString(), icon: AlertTriangle, color: 'text-amber-700' },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div class={`mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-slate-100 ${item.color}`}>
                  <Icon size={18} />
                </div>
                <p class="text-sm text-slate-500">{item.label}</p>
                <p class="mt-1 text-3xl font-semibold tracking-tight">{item.value}</p>
              </div>
            )
          })}
        </section>

        <section class="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)_360px]">
          <aside class="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div class="border-b border-slate-200 p-4 text-sm font-semibold text-slate-950">Locales</div>
            <div class="space-y-2 p-3">
              {(['en', 'es', 'de'] as LocaleId[]).map((locale) => (
                <button class={`w-full rounded-md border p-3 text-left ${activeLocale === locale ? 'border-sky-300 bg-sky-50' : 'border-slate-200 hover:bg-slate-50'}`} type="button" onClick={() => setActiveLocale(locale)}>
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-semibold text-slate-950">{localeLabels[locale]}</span>
                    <span class="font-mono text-xs text-slate-500">{locale}</span>
                  </div>
                  <div class="mt-3 h-2 rounded-full bg-slate-100">
                    <div class="h-full rounded-full bg-sky-600" style={{ width: `${locale === 'en' ? 100 : coverage(locale)}%` }} />
                  </div>
                </button>
              ))}
            </div>
            <div class="border-t border-slate-200 p-4">
              <label class="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-slate-600">
                <Search size={16} />
                <input class="w-full border-0 bg-transparent outline-none" value={query} onInput={(event) => setQuery(event.currentTarget.value)} placeholder="Search issues" />
              </label>
              <div class="mt-3 grid grid-cols-3 gap-2">
                {(['all', 'missing', 'stale'] as IssueKindFilter[]).map((item) => (
                  <button class={`rounded-md border px-2 py-1.5 text-xs font-bold uppercase ${issueFilter === item ? 'border-sky-300 bg-sky-50 text-sky-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`} type="button" onClick={() => setIssueFilter(item)}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <section class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div class="flex items-center justify-between border-b border-slate-200 p-4">
              <div class="flex items-center gap-2 text-sm font-semibold text-slate-950">
                <FileJson size={16} />
                {activeLocale}.json
              </div>
              <span class={`rounded-md px-2 py-1 text-xs font-semibold ${selectedParsed.error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{selectedParsed.error ? 'Invalid' : 'Valid'}</span>
            </div>
            {selectedParsed.error ? <p class="border-b border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{selectedParsed.error}</p> : null}
            <textarea class="thin-scrollbar h-[620px] w-full border-0 bg-slate-950 p-4 font-mono text-sm leading-6 text-sky-50 outline-none" value={locales[activeLocale]} onInput={(event) => setLocaleText(activeLocale, event.currentTarget.value)} />
          </section>

          <aside class="grid gap-4">
            <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="flex items-center gap-2 border-b border-slate-200 p-4 text-sm font-semibold text-slate-950">
                <CheckCircle2 size={16} />
                Coverage details
              </div>
              <div class="space-y-3 p-4">
                {(['es', 'de'] as LocaleId[]).map((locale) => (
                  <div class="rounded-md border border-slate-200 p-3">
                    <div class="flex items-center justify-between">
                      <span class="font-semibold text-slate-950">{localeLabels[locale]}</span>
                      <span class="font-semibold text-sky-700">{coverage(locale)}%</span>
                    </div>
                    <p class="mt-1 text-xs text-slate-500">{issues.filter((issue) => issue.locale === locale).length} issues</p>
                  </div>
                ))}
              </div>
            </div>

            <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="flex items-center justify-between gap-2 border-b border-slate-200 p-4">
                <span class="text-sm font-semibold text-slate-950">Issue queue</span>
                <button class="rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50" type="button" onClick={copyMissingStub}>
                  Copy stub
                </button>
              </div>
              <div class="thin-scrollbar max-h-[420px] space-y-2 overflow-auto p-4">
                {visibleIssues.length === 0 ? (
                  <div class="rounded-md bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">No matching i18n issues.</div>
                ) : null}
                {visibleIssues.map((issue) => (
                  <div class={`rounded-md p-3 ${issue.kind === 'missing' ? 'bg-amber-50' : 'bg-slate-50'}`}>
                    <div class="mb-1 flex items-center justify-between gap-2">
                      <span class="font-mono text-xs font-semibold text-slate-950">{issue.key}</span>
                      <span class="rounded bg-white px-2 py-0.5 text-xs font-semibold text-slate-600">{issue.locale}</span>
                    </div>
                    <p class={`text-xs font-semibold ${issue.kind === 'missing' ? 'text-amber-700' : 'text-slate-600'}`}>{issue.kind}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </section>
    </main>
  )
}
