
const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
    host: "127.0.0.1",
    port: 3306,
    user: "root",
    password: "",
    database: "woodwest_estates",
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool;
