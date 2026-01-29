const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();
const PORT = 3000;

// Подключение к базе данных SQLite
const dbPath = path.resolve(__dirname, 'nextdenge.db'); // Путь к файлу базы данных
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Ошибка при открытии базы данных:', err.message);
    } else {
        console.log('Подключено к базе данных nextdenge.db');
        // Создание таблицы, если ее нет
        db.run(`CREATE TABLE IF NOT EXISTS loan_applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            phone TEXT NOT NULL,
            amount INTEGER NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Ошибка при создании таблицы:', err.message);
            } else {
                console.log('Таблица loan_applications готова.');
            }
        });
    }
});

// Middleware для обработки JSON и URL-кодированных данных
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware для обслуживания статических файлов (HTML, CSS, JS)
app.use(express.static(path.join(__dirname)));

// Роут для обработки отправки формы
app.post('/submit-loan-application', (req, res) => {
    const { name, phone, amount } = req.body;

    if (!name || !phone || !amount) {
        return res.status(400).json({ message: 'Пожалуйста, заполните все поля.' });
    }

    db.run(`INSERT INTO loan_applications (name, phone, amount) VALUES (?, ?, ?)`, 
        [name, phone, amount], 
        function(err) {
            if (err) {
                console.error('Ошибка при сохранении данных:', err.message);
                return res.status(500).json({ message: 'Ошибка при сохранении данных.' });
            }
            console.log(`Заявка сохранена с ID: ${this.lastID}`);
            res.status(200).json({ message: 'Ваша заявка успешно отправлена!', id: this.lastID });
        }
    );
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
});

// Обработка закрытия приложения для корректного закрытия базы данных
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Ошибка при закрытии базы данных:', err.message);
        } else {
            console.log('База данных закрыта.');
        }
        process.exit(0);
    });
});