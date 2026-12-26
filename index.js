
import { createServer } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const folderPath = './uploads';

if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
}

const server = createServer((req, res) => {

    // FILE UPLOAD
    if (req.method === 'POST' && req.url === '/upload') {

        let data = [];

        req.on('data', chunk => data.push(chunk));

        req.on('end', () => {
            const buffer = Buffer.concat(data);
            const boundary = req.headers['content-type'].split('boundary=')[1];

            const start = buffer.indexOf('\r\n\r\n') + 4;
            const end = buffer.indexOf(Buffer.from('\r\n--' + boundary), start);

            if (start < 4 || end === -1) {
                res.end('Invalid file upload');
                return;
            }

            const headers = buffer.subarray(0, start).toString('latin1');
            const match = headers.match(/filename="([^"]+)"/);

            if (!match || !match[1]) {
                res.end('No file selected');
                return;
            }

            const filename = path.basename(match[1].replace(/\\/g, '/'));
            const safeName = Date.now() + '-' + filename;

            fs.writeFileSync(
                path.join(folderPath, safeName),
                buffer.subarray(start, end)
            );

            res.writeHead(303, { Location: '/' });
            res.end();
        });

        return;
    }

    // FILE DOWNLOAD
    if (req.method === 'GET' && req.url.startsWith('/download/')) {

        const filename = path.basename(decodeURIComponent(req.url.split('/download/')[1]));
        const filePath = path.join(folderPath, filename);

        if (!fs.existsSync(filePath)) {
            res.writeHead(404);
            return res.end('File not found');
        }

        res.writeHead(200, {
            'Content-Type': 'application/octet-stream',
            'Content-Disposition': attachment; filename*=UTF-8''${encodeURIComponent(filename)}
        });

        fs.createReadStream(filePath).pipe(res);
        return;
    }

    // REMOVE FILE
    if (req.method === 'POST' && req.url === '/delete') {

        let data = '';

        req.on('data', chunk => data += chunk);

        req.on('end', () => {

            const filename = path.basename(
                new URLSearchParams(data).get('filename') || ''
            );

            const filePath = path.join(folderPath, filename);

            if (filename && fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

            res.writeHead(303, { Location: '/' });
            res.end();
        });

        return;
    }

    // SHOW HTML PAGE
    if (req.method === 'GET' && req.url === '/') {

        const files = fs.readdirSync(folderPath);

        const escapeHTML = str => str.replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]);

        const fileList = files.map(file => `
            <li>
                ${escapeHTML(file)}

                <a href="/download/${encodeURIComponent(file)}">
                    Download
                </a>

                <form action="/delete" method="POST" style="display:inline">
                    <input type="hidden" name="filename" value="${escapeHTML(file)}">
                    <button type="submit">Remove</button>
                </form>
            </li>
        `).join('');

        const htmlPage = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>NodeJS File Sharing</title>
        </head>
        <body>
            <div style="display:flex; align-items:center; flex-direction:column;">

                <h1>NodeJS File Sharing</h1>

                <form action="/upload" method="POST" enctype="multipart/form-data">
                    <input type="file" name="myfile" required>
                    <button type="submit">Upload File</button>
                </form>

                <h1>Uploaded Files:</h1>

                <ul>${fileList || 'No files uploaded yet'}</ul>

            </div>
        </body>
        </html>
        `;

        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(htmlPage);
        return;
    }

    res.writeHead(404);
    res.end('Page Not Found');

});

// START SERVER
server.listen(3000, '127.0.0.1', () => {
    console.log('Listening on http://127.0.0.1:3000');
});
