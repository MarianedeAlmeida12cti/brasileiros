const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
const port = 3333;

app.use(cors());
app.use(express.json());

// Database configuration
const dbConfig = {
    host: 'benserverplex.ddns.net',
    user: 'alunos',
    password: 'senhaAlunos',
    database: 'web_03mc'
};

// Initialize Database Table
async function initDB() {
    try {
        const connection = await mysql.createConnection(dbConfig);
        await connection.query(`
            CREATE TABLE IF NOT EXISTS mariane_music_products (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                artist VARCHAR(255) NOT NULL,
                price DECIMAL(10, 2) NOT NULL,
                image_url VARCHAR(500)
            )
        `);
        console.log('Database initialized successfully.');
        await connection.end();
    } catch (error) {
        console.error('Error initializing database:', error);
    }
}

// GET products
app.get('/api/products', async (req, res) => {
    try {
        const connection = await mysql.createConnection(dbConfig);
        const [rows] = await connection.query('SELECT * FROM mariane_music_products');
        await connection.end();
        res.json(rows);
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// POST product
app.post('/api/products', async (req, res) => {
    try {
        const { title, artist, price, image_url } = req.body;
        const connection = await mysql.createConnection(dbConfig);
        const [result] = await connection.query(
            'INSERT INTO mariane_music_products (title, artist, price, image_url) VALUES (?, ?, ?, ?)',
            [title, artist, price, image_url]
        );
        await connection.end();
        res.status(201).json({ id: result.insertId, title, artist, price, image_url });
    } catch (error) {
        console.error('Error saving product:', error);
        res.status(500).json({ error: 'Failed to save product' });
    }
});

// DELETE product
app.delete('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const connection = await mysql.createConnection(dbConfig);
        await connection.query('DELETE FROM mariane_music_products WHERE id = ?', [id]);
        await connection.end();
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
    initDB();
});
