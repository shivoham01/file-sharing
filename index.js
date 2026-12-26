import { createServer } from 'node:http';
import fs from 'node:fs';

const folderPath = './uploads'
let fileList;

const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    try {
        if (!fs.existsSync(folderPath)) {
            fs.mkdirSync(folderPath, { recursive: true })
            console.log("Folder created");
        }

        const htmlPage = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
        <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NodeJS || File Sharing</title>
</head>
<body>
    <div style="display: flex; align-items: center; flex-direction: column;">
        <h1>NodeJS File Sharing</h1>
        <input type="file">
    </div>
    <div style="display: flex; align-items: center; flex-direction: column;">
        <h1>Uploaded files:</h1>
        <div>${fileList}</div>
        </div>
        </body>
</html>
`;
        res.end(htmlPage);

    } catch (error) {
        console.error("Error:", error.message)
    }
});

try {
    const files = fs.readdirSync(folderPath)
    console.log(files);

    fileList = files.map(file => {
        return `<li style="font-weight: bold">${file} <a href="/download/${encodeURIComponent(false)}">Download</a></li>`;
    })
    console.log(fileList)

} catch (error) {
    console.error(error.message)
}



// starts a simple http server locally on port 3000
server.listen(3000, '127.0.0.1', () => {
    console.log('Listening on 127.0.0.1:3000');
});
