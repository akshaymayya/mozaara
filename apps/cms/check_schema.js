fetch('https://mozaara-cms.vercel.app/api/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: 'query { __schema { types { name } } }' })
})
.then(res => res.json())
.then(data => {
  console.log(data);
})
.catch(console.error);
