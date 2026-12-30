// Asks OneMap (Singapore Land Authority) for routes and addresses on behalf of the map.
// OneMap wants an access token that lasts three days. It stays here: the public page never sees it.
// The question comes in the body, not in the address, so that nobody's location ends up in the logs.
import { withSupabase } from 'npm:@supabase/server@1'

const API = 'https://www.onemap.gov.sg/api/'
const SITES = ['https://summerjiwon.github.io', 'http://localhost:8123']
const HOUR = 3600e3
const no = (error: string, status: number) => Response.json({ error }, { status })

/** "1.28826,103.83738", if that is in Singapore */
function point(v?: string) {
  if (!/^\d\.\d{2,8},\d{3}\.\d{2,8}$/.test(v ?? '')) return null
  const [lat, lng] = v!.split(',').map(Number)
  return lat > 1.14 && lat < 1.49 && lng > 103.58 && lng < 104.11 ? `${lat.toFixed(6)},${lng.toFixed(6)}` : null
}

/** The only questions a page may ask, as an address at OneMap */
function question(q: Record<string, string>): string | null {
  if (!q || Object.values(q).some(v => typeof v !== 'string')) return null
  const op = q.op, a = point(q.from), b = point(q.to)
  if (op === 'find') {
    const text = (q.text ?? '').trim()
    return text.length > 2 && text.length <= 80 ? `common/elastic/search?searchVal=${encodeURIComponent(text)}&returnGeom=Y&getAddrDetails=Y&pageNum=1` : null
  }
  if (!a || !b) return null
  const route = `public/routingsvc/route?start=${a}&end=${b}`
  if (op === 'walk') return `${route}&routeType=walk`
  const at = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)$/.exec(q.at ?? '')
  return op === 'transit' && at ? `${route}&routeType=pt&date=${at[2]}-${at[3]}-${at[1]}&time=${at[4]}:${at[5]}:00&mode=TRANSIT&maxWalkDistance=1000&numItineraries=3` : null
}

// No single visitor should use up the calls OneMap allows this app.
const seen = new Map<string, number>()
let minute = 0
function tooMany(req: Request) {
  const now = Math.floor(Date.now() / 60e3), who = req.headers.get('x-forwarded-for')?.split(',')[0] ?? ''
  if (now !== minute) { seen.clear(); minute = now }
  seen.set(who, (seen.get(who) ?? 0) + 1)
  return seen.get(who)! > 40
}

export default {
  fetch: withSupabase({ auth: 'publishable' }, async (req, { supabaseAdmin: db }) => {
    const from = req.headers.get('origin')
    if (req.method !== 'POST' || (from && !SITES.includes(from))) return no('not allowed', 403)
    const ask = question(await req.json().catch(() => null))
    if (!ask) return no('bad request', 400)
    if (tooMany(req)) return no('busy', 429)
    const { data, error } = await db.rpc('onemap_take').single<{ token: string | null; expires_at: string | null; tried_at: string | null; calls: number }>()
    if (error) { console.error('No token row:', error.message); return no('token', 503) }
    if (data.calls > 200) return no('busy', 429) // OneMap allows 250 a minute

    // A new token in good time. After a refusal, wait a quarter of an hour before asking again.
    const left = Date.parse(data.expires_at ?? '') - Date.now() || 0, may = !data.tried_at || Date.now() - Date.parse(data.tried_at) > HOUR / 4
    let token = left > 0 ? data.token : null
    const renew = async () => {
      const email = Deno.env.get('ONEMAP_EMAIL'), password = Deno.env.get('ONEMAP_PASSWORD')
      if (!email || !password || !may) return null
      const r = await fetch(API + 'auth/post/getToken', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }), signal: AbortSignal.timeout(10000) }).catch(() => null)
      const d = r?.ok ? await r.json().catch(() => null) : null
      if (!d?.access_token) console.error('OneMap gave no token:', r?.status)
      await db.rpc('onemap_keep', { p_token: d?.access_token ?? null, p_expires: d?.access_token ? new Date(d.expiry_timestamp * 1000).toISOString() : null })
      return d?.access_token ?? null
    }
    if (left < 6 * HOUR) token = await renew() ?? token
    if (!token) return no('token', 503)

    const get = () => fetch(API + ask, { headers: { Authorization: token! }, signal: AbortSignal.timeout(20000) }).catch(() => null)
    let r = await get()
    if (r?.status === 401 && (token = await renew())) r = await get()
    if (r?.status === 404) return no('none', 404)
    if (!r?.ok) { console.error('OneMap answered', r?.status); return no('onemap', 502) }
    return new Response(r.body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
  }),
}
