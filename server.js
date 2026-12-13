const http = require('node:http')
const {logRequest} = require('./modules/logger')
const {handleRequest} = require('./modules/router')


let server = http.createServer((req, res) => {
    logRequest(req, res);
    handleRequest(req, res);

})

const PORT = process.env.PORT || 3000

server.listen(PORT, () => {
    console.log(`Server is working: http://localhost:${PORT}`)
})