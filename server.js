const express = require("express");
const app = express();
const fs = require("fs");
const path = require("path");


const dataPath = path.join(__dirname, 'products.json');

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

app.get("/products", (req, res) => {
    fs.readFile(dataPath, 'utf-8', (err, data) => {
        if (err) return res.status(500).json([]);
        try {
            const products = JSON.parse(data);
            res.json(products);
        } catch {
            res.status(500).json([]);
        }
    });
});

app.get("/details/:name", (req, res) => {
    const name = decodeURIComponent(req.params.name);
    fs.readFile(dataPath, 'utf-8', (err, data) => {
        if (err) return res.status(500).send("Error reading products data.");

        let products = [];
        try {
            products = JSON.parse(data);
        } catch {
            return res.status(500).send("Failed to parse products data.");
        }

        const product = products.find(p => p.name === name);
        if (!product) return res.status(404).send("Product not found.");

        // Send full HTML with CSS styled table showing product details
        res.send(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>${product.name} Details</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                margin: 40px;
                background: #f9f9f9;
                color: #333;
              }
              h1 {
                text-align: center;
                margin-bottom: 30px;
              }
              table {
                width: 60%;
                margin: 0 auto;
                border-collapse: collapse;
                box-shadow: 0 0 10px rgba(0,0,0,0.1);
                background: #fff;
              }
              th, td {
                border: 1px solid #ccc;
                padding: 12px 20px;
                text-align: left;
              }
              th {
                background-color: #f0f0f0;
                width: 30%;
              }
              img {
                max-width: 300px;
                height: auto;
                display: block;
                margin: 10px 0;
              }
              a {
                display: block;
                text-align: center;
                margin-top: 30px;
                text-decoration: none;
                color: #007BFF;
                font-weight: bold;
              }
              a:hover {
                text-decoration: underline;
              }
              @media (max-width: 700px) {
                table {
                  width: 90%;
                }
                img {
                  max-width: 90%;
                }
              }
            </style>
          </head>
          <body>
            <h1>Product Details: ${product.name}</h1>
            <table>
              <tr>
                <th>Name</th>
                <td>${product.name}</td>
              </tr>
              <tr>
                <th>Price</th>
                <td>₹${product.price}</td>
              </tr>
              <tr>
                <th>Image</th>
                <td><img src="${product.image}" alt="${product.name}" /></td>
              </tr>
              <tr>
                <th>Description</th>
                <td>${product.description || "No description available."}</td>
              </tr>
            </table>
            <a href="/">&#8592; Back to products</a>
          </body>
          </html>
        `);
    });
});

// Start server
app.listen(3000, () => {
    console.log("Server running at 3000");
});
