import express from 'express';
import multer from 'multer';
import fs from 'node:fs';

const app = express();
const port = process.env.PORT || 3000;

// multer
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads")
    },
    filename: function (req, file, cb) {
        cb(null, file.originalname)
    }
})
const upload = multer({ storage });

// Get
app.get("/", (req, res) => {
    const files = fs.readdirSync('./uploads');
    try {
        res.send(`
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>NodeJS || File Sharing</title>
                <style>
                    button{
                        cursor: pointer;
                    }
                </style>
            </head>
            <body>
                <h1>NodeJS File Sharing</h1>
                <form action="/uploads" method="POST" enctype="multipart/form-data">
                    <input type="file" name="myFile" required>
                    <button>Submit</button>
                </form>
                <h1>Uploaded Files:</h1>
                <div style="display: flex">
                <ul style="padding-top: -10px;">
                    ${files.map(file => {
                    return (`
                        <div style="padding: 5px">
                            <li>${file}</li>
                            <div>
                            <a href='/download/${file}'>
                                <button>Download</button>
                            </a>
                            <a href='/delete/${file}'>
                                <button>Delete</button>
                            </a>
                            </div>
                        </div>
                `)}).join("")}
                </ul>
            </body>
            </html>
`)
} catch (error) {
        console.error("Error:", error)
    }
})

app.post("/uploads", upload.single("myFile"), (req, res) => {
    res.send(`
        <h1>Files Uploaded Successfully..</h1>
        <script>
        setTimeout(() =>{
            window.location.href = "/"
        }, 1000);
        </script>
`)
})

// Download
app.get("/download/:filename", (req, res) => {
    const filePath = `uploads/${req.params.filename}`;
    res.download(filePath);
})

// Delete
app.get("/delete/:filename", (req,res)=>{
    const filePath = `uploads/${req.params.filename}`;
    fs.unlinkSync(filePath);
    res.redirect("/");
})

// If No Upload Folder Exists
if(!fs.existsSync("uploads")){
    fs.mkdirSync("uploads", {recursive: true})
}

app.listen(port, () => {
    console.log(`App is running on http://localhost:${port}`);
})
