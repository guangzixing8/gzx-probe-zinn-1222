const http = require('http');
const PORT = process.env.PORT || 8080;
async function probe() {
  const out = { ts: new Date().toISOString(), env: { port: PORT }, host: require('os').hostname() };
  try {
    const r = await fetch('http://ip-api.com/json/?fields=status,country,countryCode,regionName,city,isp,org,as,asname,hosting,proxy,mobile,query');
    out.ipapi = await r.json();
  } catch (e) { out.ipapi_err = String(e); }
  try {
    if (out.ipapi && out.ipapi.query) {
      const r2 = await fetch('https://ip.net.coffee/api/iprisk/' + out.ipapi.query, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      out.iprisk = await r2.json();
    }
  } catch (e) { out.iprisk_err = String(e); }
  try {
    const r3 = await fetch('https://ipinfo.io/json');
    out.ipinfo = await r3.json();
  } catch (e) { out.ipinfo_err = String(e); }
  return out;
}
const server = http.createServer(async (req, res) => {
  if (req.url === '/healthz') { res.writeHead(200, {'content-type':'text/plain'}); res.end('ok'); return; }
  res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
  try { res.end(JSON.stringify(await probe(), null, 1)); } catch (e) { res.end(JSON.stringify({ error: String(e) })); }
});
server.listen(PORT, '0.0.0.0', () => console.log('probe listening on ' + PORT));
