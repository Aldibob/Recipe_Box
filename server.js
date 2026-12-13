
const http = require('node:http')

/*
let res = fs.readFile('some.txt', 'utf-8', (err, data) => {
    fs.writeFile('some.txt', data +  '\nSome text', (err, data) => {
        console.log('Working')
    })
})

fs.mkdir('text-files', () => {
    fs.writeFile('./text-files/some.txt', 'Hello', () => { })
})
        

fs.unlink('./text-files/some.txt', () => { 
    fs.rmdir('./text-files', () => {})
})
        */

let server = http.createServer((req, res) => {
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'})
    res.end('Hello NODE JS!')
    /*
    if(req.url == '/')
        fs.createReadStream('./public/index.html').pipe(res)
    else if(req.url == '/about')
        fs.createReadStream('./public/about.html').pipe(res)
    else 
        fs.createReadStream('./public/error.html').pipe(res)
    */
})

const PORT = 3000
const HOST = 'localhost'

server.listen(PORT, HOST, () => {
    console.log(`Server is working: http://${HOST}:${PORT}`)
})