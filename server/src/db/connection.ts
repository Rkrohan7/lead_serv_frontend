import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'leadsarv_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection()
    .then(connection => {
        console.log('Successfully connected to the MySQL database.');
        connection.release();
    })
    .catch(error => {
        console.error('Error connecting to the MySQL database:');
        console.error(error);
        // FIX: Cast `process` to `any` to bypass a TypeScript error where the `exit` method is not found on the `Process` type.
        (process as any).exit(1);
    });


export default pool;