fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'manajer@tokoku.com', password: 'password123' })
}).then(res => res.json()).then(console.log).catch(console.error);
