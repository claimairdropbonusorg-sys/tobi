import Navbar from '../components/Navbar';
import { useEffect, useState } from 'react';

type Token = {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
};

export default function Home(){
  const [tokens, setTokens] = useState<Token[]>([]);
  const [filter, setFilter] = useState('');
  const [user, setUser] = useState<any>(null);

  useEffect(()=>{
    loadTokens();
    fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user)).catch(()=>{});
  },[])

  async function loadTokens(){
    const res = await fetch('/api/tokens');
    const data = await res.json();
    setTokens(data || []);
  }

  async function logout(){
    await fetch('/api/auth/logout');
    setUser(null);
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="card">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div>
              <h1>Market overview</h1>
              <p className="small">Top tokens from CoinGecko</p>
            </div>
            <div>
              {user ? (
                <div className="small">Signed as {user.email || user.walletAddress} <button className="btn" onClick={logout} style={{marginLeft:10}}>Log out</button></div>
              ) : (
                <div className="small">Not signed in</div>
              )}
            </div>
          </div>
          <div>
            <div style={{marginBottom:8}}>
              <input className="input" placeholder="Search tokens (by name or symbol)" value={filter} onChange={e => setFilter(e.target.value)} />
            </div>
            {tokens.filter(t => {
              const q = filter.trim().toLowerCase();
              if(!q) return true;
              return t.name.toLowerCase().includes(q) || t.symbol.toLowerCase().includes(q);
            }).map(t => (
              <div key={t.id} className="token">
                <img src={t.image} width={32} height={32} alt={t.symbol} />
                <div style={{flex:1}}>
                  <strong>{t.name} <span className="small">({t.symbol.toUpperCase()})</span></strong>
                  <div className="small">${t.current_price.toLocaleString()} • Market cap ${t.market_cap.toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
