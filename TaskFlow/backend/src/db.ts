import { PrismaClient } from '@prisma/client';

// Prisma ORM istemcisini (client) oluşturur.
// Uygulamanın diğer dosyalarında veritabanı sorguları yapmak için
// bu tekil (singleton) prisma örneği (instance) kullanılır.
export const prisma = new PrismaClient();
