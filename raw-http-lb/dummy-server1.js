const http = require('http');
http.createServer((req, res) =>{
    res.writeHead(200, {'content-type': 'text/plain'});
    res.end('Hello from Dummy Server 1\n');
}).listen(3001);
console.log('Backend 1 on 3001');