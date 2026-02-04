const { Sequelize } = require("sequelize");
require("dotenv").config();

// Initialize Sequelize with MySQL
const sequelize = new Sequelize(
  process.env.DB_NAME || "todo_app",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "root",
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    dialect: "mysql",
    logging: process.env.NODE_ENV === "development" ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("MySQL database connected successfully");
    
    // Sync all models with database
    await sequelize.sync({ alter: process.env.NODE_ENV === "development" });
    console.log("Database tables synchronized successfully");
  } catch (error) {
    console.error("MySQL connection error:", error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
