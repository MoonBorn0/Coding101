import winston from 'winston';

// Winston: Profesyonel Hata ve Bilgi Kayıt (Logging) Sistemi
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console(), // Konsola renkli ve saatli basar
    // Gerçek hayatta buraya "new winston.transports.File({ filename: 'error.log' })" 
    // eklenerek hataların bir dosyaya yazılması sağlanır.
  ],
});

export default logger;
