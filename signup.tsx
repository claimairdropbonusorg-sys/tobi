import Navbar from '../components/Navbar';
import { useState } from 'react';
import { useRouter } from 'next/router';

export default function SignUp() {
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [loading,setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e:any){
    e.preventDefault();
    setLoading(true);
    try{
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if(!res.ok) throw new Error(data?.error||'Error');
      router.push('/');
    }catch(err:any){
      alert(err.message);
    }finally{setLoading(false)}
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="card">
          <h2>Create account</h2>
          <form onSubmit={handleSubmit} style={{maxWidth:420}}>
            <div style={{marginBottom:8}}>
              <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
            </div>
            <div style={{marginBottom:8}}>
              <input type="password" className="input" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
            </div>
            <div>
              <button className="btn" disabled={loading}>Create account</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
