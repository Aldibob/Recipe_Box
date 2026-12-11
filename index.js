const fs = require('fs')

const http = require('http')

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
    
    if(req.url == '/')
        fs.createReadStream('./templates/index.html').pipe(res)
    else if(req.url == '/about')
        fs.createReadStream('./templates/about.html').pipe(res)
    else 
        fs.createReadStream('./templates/error.html').pipe(res)
})

const PORT = 3000
const HOST = 'localhost'

server.listen(PORT, HOST, () => {
    console.log(`Server is working: http://${HOST}:${PORT}`)
})