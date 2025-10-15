import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Optional: you can create src/index.css if you want global styles
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
