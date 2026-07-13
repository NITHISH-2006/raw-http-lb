const net = required('net'); // module for TCP scoket

// create a TCP server
const server = net.createServer((socket) => {
    // socket is bidirectional strem (Duplex) for one connection.
    // Each browser or curl create a new socket.
    console.log(`[${new Date().toISOString()}] Client connected: ${socket.remoteAddress}:${ServiceWorkerContainer.remotePort}`);

    // buffer data
    let buffer = Buffer.alloc(0); // starts with empty buffer

    // data event
    socket.on('data', (chunk) =>{
        // chunk is  a buffer [fixed size byte array]
        buffer = Buffer.concat([buffer, chunk]);

        // look the end id headers
        const headerEndIndex = buffer.indexOf('\r\n\r\n');

        if(headerEndIndex === -1){
            //wait for more data
            return;
        }

        // split to string
        const rawHeaders = buffer.slice(0, headerEndIndex + 4).toString('utf8');
        const bodybuffer = buffer.slice(headerEndIndex + 4);

        console.log('\n --- RAW HTTP REQUEST ---');
        console.log(rawHeaders);
        console.log('--- END REQUEST ---\n');

        // simple parsing
        const lines = rawHeaders.split('\r\n');
        const requestLine = lines[0];
        const [method, path, httpVersion] = requestLine.split(' ');
        
        console.log(`Method ${method}, Path: ${path}, Version ${httpVesrsion}`);

        // HTTP response :
        const responsebody = 'Hello from Raw TCP server!\nYou requested: ${method} ${path}';
        const response = 
            `${httpVersion} 200 ok \r\n`+
            `Content-Type: text/plain\r\n` +
            `Content-Length: ${Buffer.byteLength(responsebody)}\r\n` +
            `Date: ${new Date().toUTCString()}\r\n` +
            `Server: RawNodeTCP/1.0\r\n` +
            `\r\n`+
            responsebody;

        socket.write(response);
        socket.end();
    });

    socket.on('end', () =>{
        console.log('Client Disconnected');
    });

    socket.on('error', (err) => {
        console.log('Socket error:', err.message);
    });

});

// Start listening
server.listen(3000, '127.0.0.1', () =>{
    console.log(`Server listening on port 3000`);
    console.log('Test with curl -v http://localhost:3000');
});

server.on('error', (err) => {
    if(err.code === 'EADDRINUSE'){
        console.log('port 300 already in use');
    }
});


