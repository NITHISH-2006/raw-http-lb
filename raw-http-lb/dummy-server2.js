const http = require('http');
http.createServer((req, res) =>{
    res.writeHead(200, {'content-type': 'text/plain'});
    res.end('Hello from Dummy Server 2\n');
}).listen(3002);
console.log('Backend 2 on 3002');