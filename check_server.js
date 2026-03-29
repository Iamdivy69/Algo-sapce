import http from 'http';

http.get('http://localhost:5173', (res) => {
  console.log('Status Code:', res.statusCode);
  res.on('data', (chunk) => {
    // console.log(chunk.toString());
  });
  res.on('end', () => {
    process.exit(0);
  });
}).on('error', (err) => {
  console.error('Error:', err.message);
  process.exit(1);
});
