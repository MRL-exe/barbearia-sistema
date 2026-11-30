import { useState, useEffect, useMemo } from 'react'
import {
  Sparkles, Clock, User, Check, X, MessageCircle, Lock,
  Plus, Wallet, Users, Ban, CheckCircle2,
} from 'lucide-react'

/* ---------- Dados e utilitários ---------- */
const SHOP_PHONE = '5571999999999' // troque pelo WhatsApp do estúdio (DDI + DDD + número)
const KEY = 'studio-belle:v1'

const SERVICES = [
  { id: 's1', name: 'Alongamento em Gel', price: 120, min: 120 },
  { id: 's2', name: 'Extensão de Cílios Volume Brasileiro', price: 130, min: 90 },
  { id: 's3', name: 'Design de Sobrancelhas com Henna', price: 45, min: 45 },
  { id: 's4', name: 'Manutenção de Unhas', price: 80, min: 60 },
]
const PROS = [
  { id: 'b1', name: 'Ana Clara' },
  { id: 'b2', name: 'Beatriz' },
]
const TIMES = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00']

const iso = (d) =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
const addDays = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d
}
const longDate = (s) =>
  new Date(s + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
const svc = (id) => SERVICES.find((s) => s.id === id)
const pro = (id) => PROS.find((p) => p.id === id)
const fmtPhone = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 11)
  return d.length > 6
    ? '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7)
    : d.length > 2
    ? '(' + d.slice(0, 2) + ') ' + d.slice(2)
    : d
}

function seed() {
  const t = iso(addDays(0))
  const m = iso(addDays(1))
  const b = (id, date, time, barber, service, name, phone, status = 'agendado') => ({
    id, date, time, barber, service, name, phone, status,
  })
  return [
    b('d1', t, '09:00', 'b1', 's4', 'Camila Rocha', '(71) 98811-2233', 'concluido'),
    b('d2', t, '10:00', 'b2', 's2', 'Fernanda Lima', '(71) 99122-4455'),
    b('d3', t, '14:00', 'b1', 's1', 'Juliana Prado', '(71) 98733-1020'),
    b('d4', t, '15:00', 'b2', 's3', 'Larissa Gomes', '(71) 99645-7788'),
    b('d5', m, '09:00', 'b1', 's2', 'Patrícia Alves', '(71) 98800-1122'),
    b('d6', m, '11:00', 'b2', 's4', 'Renata Dias', '(71) 99900-3344'),
  ]
}

function load() {
  try {
    const r = window.localStorage.getItem(KEY)
    if (r) {
      const v = JSON.parse(r)
      if (Array.isArray(v)) return v
    }
  } catch (e) {
    /* localStorage indisponível: usa dados de demonstração */
  }
  return seed()
}

function save(v) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(v))
  } catch (e) {
    /* ignora */
  }
}

/* ---------- Componentes ---------- */
function Section({ n, title, children }) {
  return (
    <section className="mb-6">
      <h2 className="flex items-center gap-3 mb-3 text-lg font-semibold">
        <span className="grid place-items-center w-7 h-7 rounded-full bg-gradient-to-br from-rose-300 to-amber-200 text-black text-sm font-bold">
          {n}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Client({ bookings, onBook }) {
  const days = useMemo(() => [0, 1, 2, 3, 4].map(addDays), [])
  const [service, setService] = useState(null)
  const [barber, setBarber] = useState(null)
  const [date, setDate] = useState(iso(days[0]))
  const [time, setTime] = useState(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [receipt, setReceipt] = useState(null)

  const taken = (t) =>
    barber &&
    bookings.some((b) => b.date === date && b.time === t && b.barber === barber && b.status !== 'cancelado')
  const ok = service && barber && time && name.trim().length > 1 && phone.replace(/\D/g, '').length >= 10

  const confirm = () => {
    if (!ok || taken(time)) return
    const bk = {
      id: 'b' + Date.now(), date, time, barber, service,
      name: name.trim(), phone, status: 'agendado',
    }
    onBook(bk)
    setReceipt(bk)
  }
  const reset = () => {
    setService(null); setBarber(null); setTime(null)
    setName(''); setPhone(''); setReceipt(null)
  }

  if (receipt) {
    const s = svc(receipt.service)
    const p = pro(receipt.barber)
    const code = receipt.id.slice(-5).toUpperCase()
    const msg =
      '*Comprovante de Agendamento*\nStudio Belle 💅\n\nCliente: ' + receipt.name +
      '\nProcedimento: ' + s.name + ' (R$ ' + s.price + ')' +
      '\nProfissional: ' + p.name +
      '\nData: ' + longDate(receipt.date) +
      '\nHorário: ' + receipt.time +
      '\nCódigo: #' + code
    const rows = [
      ['Cliente', receipt.name],
      ['Procedimento', s.name],
      ['Profissional', p.name],
      ['Data', longDate(receipt.date)],
      ['Horário', receipt.time],
      ['Duração estimada', s.min + ' min'],
    ]
    return (
      <div className="px-4 pt-6 pb-10">
        <div className="text-center mb-5">
          <CheckCircle2 className="mx-auto text-rose-300" size={56} />
          <h2 className="mt-3 text-2xl font-bold">Agendamento confirmado!</h2>
          <p className="text-stone-400 text-sm mt-1">Apresente este comprovante no estúdio.</p>
        </div>
        <div className="rounded-2xl border border-rose-300/40 bg-gradient-to-b from-zinc-900 to-zinc-950 p-5">
          <div className="flex items-center justify-between pb-4 border-b border-dashed border-zinc-700">
            <div className="flex items-center gap-2 font-bold text-rose-300">
              <Sparkles size={20} />
              Studio Belle
            </div>
            <span className="text-xs text-stone-400">#{code}</span>
          </div>
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2.5 text-sm">
              <span className="text-stone-400 shrink-0">{k}</span>
              <span className="font-medium text-right capitalize">{v}</span>
            </div>
          ))}
          <div className="flex justify-between items-center pt-4 mt-1 border-t border-dashed border-zinc-700">
            <span className="text-stone-400">Total</span>
            <span className="text-2xl font-bold text-amber-200">R$ {s.price}</span>
          </div>
        </div>
        <a
          href={'https://wa.me/' + SHOP_PHONE + '?text=' + encodeURIComponent(msg)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex items-center justify-center gap-2 w-full h-14 rounded-xl bg-green-600 active:bg-green-700 font-semibold text-white"
        >
          <MessageCircle size={22} />
          Enviar comprovante no WhatsApp
        </a>
        <button
          onClick={reset}
          className="mt-3 w-full h-14 rounded-xl border border-zinc-700 font-medium active:bg-zinc-800"
        >
          Fazer novo agendamento
        </button>
      </div>
    )
  }

  return (
    <div className="px-4 pt-5 pb-32">
      <div className="mb-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="grid place-items-center w-12 h-12 rounded-xl bg-gradient-to-br from-rose-300 to-amber-200 text-black">
            <Sparkles size={26} />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-tight">Studio Belle</h1>
            <p className="text-xs text-stone-400">Agende em poucos toques</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-3 py-1.5 whitespace-nowrap">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Aberto agora
        </span>
      </div>

      <Section n="1" title="Escolha o procedimento">
        <div className="space-y-2.5">
          {SERVICES.map((s) => (
            <button
              key={s.id}
              onClick={() => setService(s.id)}
              className={
                'w-full min-h-[64px] flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition ' +
                (service === s.id
                  ? 'border-rose-400 bg-rose-400/10'
                  : 'border-zinc-800 bg-zinc-900 active:bg-zinc-800')
              }
            >
              <div className="min-w-0">
                <div className="font-semibold">{s.name}</div>
                <div className="flex items-center gap-1 text-xs text-stone-400 mt-0.5">
                  <Clock size={13} />
                  {s.min} min
                </div>
              </div>
              <div className="text-lg font-bold text-amber-200 shrink-0">R$ {s.price}</div>
            </button>
          ))}
        </div>
      </Section>

      <Section n="2" title="Escolha a profissional">
        <div className="grid grid-cols-2 gap-3">
          {PROS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setBarber(p.id)
                setTime(null)
              }}
              className={
                'flex flex-col items-center gap-2 rounded-xl border py-4 transition ' +
                (barber === p.id
                  ? 'border-rose-400 bg-rose-400/10'
                  : 'border-zinc-800 bg-zinc-900 active:bg-zinc-800')
              }
            >
              <div className="grid place-items-center w-16 h-16 rounded-full bg-zinc-800 border-2 border-zinc-700 text-rose-200">
                <User size={32} />
              </div>
              <span className="font-semibold">{p.name}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section n="3" title="Data e horário">
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
          {days.map((d) => {
            const k = iso(d)
            const sel = k === date
            return (
              <button
                key={k}
                onClick={() => {
                  setDate(k)
                  setTime(null)
                }}
                className={
                  'shrink-0 w-16 h-20 rounded-xl border flex flex-col items-center justify-center transition ' +
                  (sel
                    ? 'border-rose-300 bg-rose-300 text-black'
                    : 'border-zinc-800 bg-zinc-900 active:bg-zinc-800')
                }
              >
                <span className="text-xs uppercase">
                  {d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}
                </span>
                <span className="text-2xl font-bold leading-tight">{d.getDate()}</span>
                <span className="text-[10px] uppercase opacity-70">
                  {d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                </span>
              </button>
            )
          })}
        </div>
        {!barber && (
          <p className="mt-3 text-sm text-stone-400">
            Escolha uma profissional para ver os horários disponíveis.
          </p>
        )}
        <div className="grid grid-cols-3 gap-2.5 mt-3">
          {TIMES.map((t) => {
            const tk = taken(t)
            const sel = time === t
            return (
              <button
                key={t}
                disabled={!barber || tk}
                onClick={() => setTime(t)}
                className={
                  'h-14 rounded-xl border font-semibold flex items-center justify-center gap-1 transition ' +
                  (tk
                    ? 'border-zinc-900 bg-zinc-900/60 text-zinc-600 line-through'
                    : sel
                    ? 'border-rose-300 bg-rose-300 text-black'
                    : 'border-zinc-700 bg-zinc-900 active:bg-zinc-800 disabled:opacity-40')
                }
              >
                {tk && <Lock size={13} />}
                {t}
              </button>
            )
          })}
        </div>
      </Section>

      <Section n="4" title="Seus dados">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome"
          autoComplete="name"
          className="w-full h-14 rounded-xl bg-zinc-900 border border-zinc-800 px-4 text-base outline-none focus:border-rose-400 mb-3"
        />
        <input
          value={phone}
          onChange={(e) => setPhone(fmtPhone(e.target.value))}
          placeholder="WhatsApp (71) 99999-9999"
          inputMode="tel"
          autoComplete="tel"
          className="w-full h-14 rounded-xl bg-zinc-900 border border-zinc-800 px-4 text-base outline-none focus:border-rose-400"
        />
      </Section>

      <div
        className="fixed bottom-0 inset-x-0 z-20 bg-gradient-to-t from-black via-black/95 to-transparent px-4 pt-6"
        style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="max-w-md mx-auto">
          <button
            onClick={confirm}
            disabled={!ok}
            className="w-full h-14 rounded-xl bg-gradient-to-r from-rose-300 via-pink-300 to-amber-200 text-black font-bold text-base disabled:bg-none disabled:bg-zinc-800 disabled:text-zinc-500 active:opacity-90 flex items-center justify-center gap-2"
          >
            <Check size={20} />
            Confirmar Agendamento{service ? ' · R$ ' + svc(service).price : ''}
          </button>
        </div>
      </div>
    </div>
  )
}

function Panel({ bookings, setBookings, onReset }) {
  const today = iso(addDays(0))
  const [sheet, setSheet] = useState(false)
  const [bPro, setBPro] = useState('b1')
  const [bTime, setBTime] = useState('')
  const [bLabel, setBLabel] = useState('Almoço')

  const list = bookings
    .filter((b) => b.date === today && b.status !== 'cancelado')
    .sort((a, b) => a.time.localeCompare(b.time))
  const clients = list.filter((b) => b.service)
  const total = clients.reduce((s, b) => s + svc(b.service).price, 0)
  const free = TIMES.filter(
    (t) => !bookings.some((b) => b.date === today && b.time === t && b.barber === bPro && b.status !== 'cancelado')
  )
  const setStatus = (id, status) =>
    setBookings((bs) => bs.map((b) => (b.id === id ? { ...b, status } : b)))
  const addBlock = () => {
    const t = bTime || free[0]
    if (!t) return
    setBookings((bs) => [
      ...bs,
      {
        id: 'k' + Date.now(), date: today, time: t, barber: bPro,
        service: null, name: bLabel.trim() || 'Bloqueio', phone: '', status: 'bloqueio',
      },
    ])
    setSheet(false)
    setBTime('')
  }

  return (
    <div className="px-4 pt-5 pb-28">
      <h1 className="text-xl font-bold">Painel do Estúdio</h1>
      <p className="text-sm text-stone-400 capitalize mb-5">{longDate(today)}</p>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="rounded-xl border border-rose-300/40 bg-rose-400/10 p-4">
          <Wallet className="text-rose-300 mb-2" size={22} />
          <div className="text-2xl font-bold text-amber-200">R$ {total}</div>
          <div className="text-xs text-stone-400">Faturamento previsto</div>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <Users className="text-stone-300 mb-2" size={22} />
          <div className="text-2xl font-bold">{clients.length}</div>
          <div className="text-xs text-stone-400">Clientes agendadas</div>
        </div>
      </div>

      <h2 className="font-semibold mb-3">Agenda de hoje</h2>
      {list.length === 0 && (
        <p className="text-stone-400 text-sm py-8 text-center">Nenhum agendamento para hoje.</p>
      )}
      <div className="space-y-3">
        {list.map((b) => {
          const s = b.service ? svc(b.service) : null
          const done = b.status === 'concluido'
          const blk = b.status === 'bloqueio'
          return (
            <div
              key={b.id}
              className={
                'rounded-xl border p-4 ' +
                (blk
                  ? 'border-zinc-800 bg-zinc-900/50'
                  : done
                  ? 'border-emerald-500/30 bg-emerald-500/5'
                  : 'border-zinc-800 bg-zinc-900')
              }
            >
              <div className="flex items-start gap-3">
                <div
                  className={
                    'px-3 py-2 rounded-lg font-bold text-lg ' +
                    (blk ? 'bg-zinc-800 text-stone-400' : 'bg-rose-300 text-black')
                  }
                >
                  {b.time}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold truncate flex items-center gap-1.5">
                    {blk && <Ban size={15} className="text-stone-400" />}
                    {b.name}
                  </div>
                  <div className="text-sm text-stone-400">
                    {s ? s.name + ' · R$ ' + s.price : 'Horário bloqueado'}
                  </div>
                  <div className="text-xs text-stone-500 mt-0.5">
                    Com {pro(b.barber).name}
                    {done && <span className="ml-2 text-emerald-400 font-medium">Concluído</span>}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3">
                {blk ? (
                  <button
                    onClick={() => setStatus(b.id, 'cancelado')}
                    className="col-span-2 h-12 rounded-lg border border-zinc-700 text-sm font-medium active:bg-zinc-800"
                  >
                    Liberar horário
                  </button>
                ) : done ? (
                  <button
                    onClick={() => setStatus(b.id, 'agendado')}
                    className="col-span-2 h-12 rounded-lg border border-zinc-700 text-sm font-medium active:bg-zinc-800"
                  >
                    Reabrir
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => setStatus(b.id, 'concluido')}
                      className="h-12 rounded-lg bg-emerald-600 active:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                    >
                      <Check size={18} />
                      Concluir
                    </button>
                    <button
                      onClick={() => setStatus(b.id, 'cancelado')}
                      className="h-12 rounded-lg border border-red-500/50 text-red-400 active:bg-red-500/10 text-sm font-semibold flex items-center justify-center gap-1.5"
                    >
                      <X size={18} />
                      Cancelar
                    </button>
                  </>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <button onClick={onReset} className="mt-8 w-full text-xs text-stone-500 underline py-3">
        Restaurar dados de demonstração
      </button>

      <div
        className="fixed bottom-0 inset-x-0 z-20 bg-gradient-to-t from-black via-black/95 to-transparent px-4 pt-6"
        style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="max-w-md mx-auto">
          <button
            onClick={() => setSheet(true)}
            className="w-full h-14 rounded-xl bg-gradient-to-r from-rose-300 via-pink-300 to-amber-200 text-black font-bold flex items-center justify-center gap-2 active:opacity-90"
          >
            <Plus size={20} />
            Bloquear horário
          </button>
        </div>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-40 bg-black/70 flex items-end" onClick={() => setSheet(false)}>
          <div
            className="w-full max-w-md mx-auto bg-zinc-900 border-t border-zinc-700 rounded-t-2xl p-5"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg">Bloquear horário (hoje)</h3>
              <button onClick={() => setSheet(false)} className="p-2 -mr-2">
                <X size={22} />
              </button>
            </div>
            <label className="text-xs text-stone-400">Profissional</label>
            <div className="grid grid-cols-2 gap-2 mt-1 mb-4">
              {PROS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setBPro(p.id)
                    setBTime('')
                  }}
                  className={
                    'h-12 rounded-lg border font-medium ' +
                    (bPro === p.id ? 'border-rose-400 bg-rose-400/10' : 'border-zinc-700')
                  }
                >
                  {p.name}
                </button>
              ))}
            </div>
            <label className="text-xs text-stone-400">Horário</label>
            {free.length === 0 ? (
              <p className="text-sm text-stone-400 mt-1 mb-4">Sem horários livres para esta profissional.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2 mt-1 mb-4">
                {free.map((t) => (
                  <button
                    key={t}
                    onClick={() => setBTime(t)}
                    className={
                      'h-12 rounded-lg border font-semibold ' +
                      ((bTime || free[0]) === t
                        ? 'border-rose-300 bg-rose-300 text-black'
                        : 'border-zinc-700')
                    }
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
            <label className="text-xs text-stone-400">Motivo</label>
            <input
              value={bLabel}
              onChange={(e) => setBLabel(e.target.value)}
              className="w-full h-12 mt-1 mb-5 rounded-lg bg-zinc-950 border border-zinc-700 px-4 outline-none focus:border-rose-400"
            />
            <button
              onClick={addBlock}
              disabled={!free.length}
              className="w-full h-14 rounded-xl bg-gradient-to-r from-rose-300 via-pink-300 to-amber-200 text-black font-bold disabled:bg-none disabled:bg-zinc-800 disabled:text-zinc-500"
            >
              Confirmar bloqueio
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [view, setView] = useState('client')
  const [bookings, setBookings] = useState(load)
  useEffect(() => {
    save(bookings)
  }, [bookings])

  const tabs = [
    ['client', 'Visão da Cliente'],
    ['panel', 'Painel do Estúdio'],
  ]

  return (
    <div className="max-w-md mx-auto min-h-screen">
      <header
        className="sticky z-20 flex justify-end px-4 py-2 bg-[#0b0b0c]/95 backdrop-blur border-b border-zinc-900"
        style={{ top: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="flex rounded-full bg-zinc-900 border border-zinc-800 p-0.5 text-[11px]">
          {tabs.map(([k, l]) => (
            <button
              key={k}
              onClick={() => setView(k)}
              className={
                'px-3 h-8 rounded-full font-medium ' +
                (view === k ? 'bg-rose-300 text-black' : 'text-stone-400')
              }
            >
              {l}
            </button>
          ))}
        </div>
      </header>
      {view === 'client' ? (
        <Client bookings={bookings} onBook={(b) => setBookings((bs) => [...bs, b])} />
      ) : (
        <Panel bookings={bookings} setBookings={setBookings} onReset={() => setBookings(seed())} />
      )}
    </div>
  )
}
      )}
    </div>
  )
}
