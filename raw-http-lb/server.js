// const { stat } = require('fs');
const net = require('net'); // module for TCP scoket

const UPSTREAMS = [3001, 3002];  // Your dummy servers
let currentIndex = 0;

// create a TCP server
const server = net.createServer((clientSocket) => {
    // socket is bidirectional strem (Duplex) for one connection.
    // Each browser or curl create a new socket.
    console.log(`[${new Date().toISOString()}] Client connected`);
    

    // buffer data
    let buffer = Buffer.alloc(0); // starts with empty buffer

    // data event
    clientSocket.on('data', (chunk) =>{
        // chunk is  a buffer [fixed size byte array]
        buffer = Buffer.concat([buffer, chunk]);

        // look the end id headers
        const headerEndIndex = buffer.indexOf('\r\n\r\n');

        if(headerEndIndex === -1){
            //wait for more data
            return;
        }

        // // split to string
        // const rawHeaders = buffer.slice(0, headerEndIndex + 4).toString('utf8');
        // const bodyBuffer = buffer.slice(headerEndIndex + 4);

        const rawRequest = buffer.slice(0, headerEndIndex + 4); // Full request bytes to forward
        const request = parseHttpRequest(rawRequest.toString('utf8'), buffer.slice(headerEndIndex + 4));

        // Round-Robin
        const upstreamPort = UPSTREAMS[currentIndex];
        currentIndex = (currentIndex + 1) % UPSTREAMS.length;
        console.log(`Routing to backend: ${upstreamPort}`);

        // console.log('\n --- RAW HTTP REQUEST ---');
        // console.log(rawHeaders);
        // console.log('--- END REQUEST ---\n');

        // // simple parsing
        // const lines = rawHeaders.split('\r\n');
        // const requestLine = lines[0];
        // const [method, path, httpVersion] = requestLine.split(' ');
        
        // console.log(`Parsed → Method: ${method}, Path: ${path}, Version: ${httpVersion}`);
        

        // Connect to chosen backend
        const backendSocket = net.createConnection({ port: upstreamPort }, () => {
        backendSocket.write(rawRequest);   // Forward original request
    });

        backendSocket.on('data', (backendData) => {
        clientSocket.write(backendData);   // Send backend response back to client
    });

        backendSocket.on('end', () => {
        clientSocket.end();
    });

        backendSocket.on('error', (err) => {
        console.error('Backend error:', err.message);
        clientSocket.write('HTTP/1.1 502 Bad Gateway\r\n\r\nBackend unavailable');
        clientSocket.end();
    });
  });




//         // Full parser:
//         const request = parserHttpRequest(rawHeaders, bodyBuffer);
//         console.log('Parsed Request:',{
//             method: request.method,
//             path: request.path,
//             headers: Object.keys(request.headers) + ' headers'
//         });
        
//         // Simple routing
//         let responseBody = '404 Not Found';
//     let status = '404 Not Found';
//     let contentType = 'text/plain';

//     if (request.path === '/' || request.path === '/index') {
//       status = '200 OK';
//       responseBody = `<h1>Welcome to Raw TCP HTTP Server</h1><p>Method: ${request.method} ${request.path}</p>`;
//       contentType = 'text/html';
//     } else if (request.path === '/api/hello') {
//       status = '200 OK';
//       responseBody = JSON.stringify({ 
//         message: 'Hello from API', 
//         timestamp: new Date().toISOString() 
//       });
//       contentType = 'application/json';
//     } else if (request.path.startsWith('/echo')) {
//       status = '200 OK';
//       responseBody = `Echo: ${request.method} ${request.path}`;
//     }

//         // HTTP response :
//         // const responsebody = 'Hello from Raw TCP server!\nYou requested: ${method} ${path}';
        
//         const response = 
//             `${request.httpVersion} ${status}\r\n`+
//             `Content-Type: ${contentType}\r\n` +
//             `Content-Length: ${Buffer.byteLength(responsebody)}\r\n` +
//             `Date: ${new Date().toUTCString()}\r\n` +
//             `Server: RawNodeTCP/1.0\r\n` +
//             `Connection: keep-alive\r\n` +
//             `\r\n`+
//             responseBody;

//         socket.write(response);
//         // socket.end();
//     });

    clientSocket.on('end', () =>{
        console.log('Client Disconnected');
    });

    clientSocket.on('error', (err) => {
        console.log('Socket error:', err.message);
    });

});


function parseHttpRequest(rawHeaders) {
  const lines = rawHeaders.split('\r\n');
  const [method, path] = (lines[0] || '').split(' ');
  return { method: method || 'GET', path: path || '/' };
}


// function parserHttpRequest(rawHeaders, bodyBuffer){
//     const lines = rawHeaders.split('\r\n');
//     const requestLine = lines[0] || '';
//     const [method, path, httpVersion] = requestLine.split(' ');

//     const headers = {};
//     for(let i = 1 ; i < lines.length ;i++){
//         const line = lines[i];
//         if(line === '')break;
//         const colonIndex = line.indexOf(': ');
//         if(colonIndex > -1){
//             const key = line.slice(0, colonIndex).toLowerCase();
//             const value = line.slice(colonIndex + 2);
//             headers[key] = value;
//         }
//     }

//     // return {
//     //     method: method || 'GET',
//     //     path: path || '/',
//     //     httpVersion: httpVersion || 'HTTP/1.1',
//     //     headers,
//     //     body: bodyBuffer.toString('utf8'),
//     //     raw: rawHeaders
//     // };
// }

// Start listening
server.listen(3000, '127.0.0.1', () =>{
    console.log(`Raw TCP Server with Parser running on http://localhost:3000'`);
    console.log('Upstreams:', UPSTREAMS);
});

server.on('error', (err) => {
    if(err.code === 'EADDRINUSE'){
        console.log('port 3000 already in use');
        
    }
});
