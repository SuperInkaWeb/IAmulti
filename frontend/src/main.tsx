import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Auth0Provider } from '@auth0/auth0-react'
import './index.css'
import App from './App.tsx'

const domain = (import.meta.env.VITE_AUTH0_DOMAIN || '').trim()
const clientId = (import.meta.env.VITE_AUTH0_CLIENT_ID || '').trim()
const audience = (import.meta.env.VITE_AUTH0_AUDIENCE || '').trim()
const redirectUri = (import.meta.env.VITE_AUTH0_CALLBACK_URL || window.location.origin).trim()

const bad = (v: string) => !v || v === 'undefined' || v === 'null' || v.includes('your-tenant') || v.includes('your_client_id') || v.includes('your-api-identifier')
const missing = bad(domain) || bad(clientId) || bad(audience)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {missing ? (
      <div style={{minHeight:'100vh',display:'grid',placeItems:'center',background:'#09090B',color:'#FAFAFA',fontFamily:'Inter,sans-serif',padding:24}}>
        <div style={{maxWidth:620,background:'#111114',border:'1px solid #27272A',borderRadius:14,padding:24}}>
          <h2 style={{margin:'0 0 8px'}}>Falta configurar el frontend (.env)</h2>
          <p style={{margin:0,color:'#A1A1AA',lineHeight:1.7}}>Edita <code>frontend/.env</code> y reinicia Vite (<code>Ctrl+C</code> y <code>npm run dev</code>).</p>
          <pre style={{marginTop:14,background:'#0b0b0d',padding:12,borderRadius:10,border:'1px solid #27272A',color:'#A1A1AA',whiteSpace:'pre-wrap'}}>VITE_AUTH0_DOMAIN={domain || '(vacío)'}{"\n"}VITE_AUTH0_CLIENT_ID={clientId ? '(set)' : '(vacío)'}{"\n"}VITE_AUTH0_AUDIENCE={audience || '(vacío)'}{"\n"}VITE_API_URL={import.meta.env.VITE_API_URL || '(vacío)'}</pre>
        </div>
      </div>
    ) : (
      <Auth0Provider
        domain={domain}
        clientId={clientId}
        authorizationParams={{ redirect_uri: redirectUri, audience }}
        cacheLocation="localstorage"
      >
        <App />
      </Auth0Provider>
    )}
  </StrictMode>,
)
