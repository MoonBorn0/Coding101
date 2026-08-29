import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db';
import { z } from 'zod';

// Zod kütüphanesi ile giriş/kayıt form verilerinin doğrulanması (validation) için bir şema belirliyoruz.
const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6), // Şifre en az 6 karakter olmalı
});

// Yeni kullanıcı kayıt işlemi
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    // İstekten gelen veriyi Zod şemasına göre doğrularız (doğrulanamazsa hata fırlatır)
    const { email, password } = authSchema.parse(req.body);

    // Veritabanında bu email adresi ile kayıtlı bir kullanıcı var mı kontrol ederiz
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: 'Kullanıcı zaten mevcut' });
      return;
    }

    // Şifreyi güvenlik açısından hashlleyerek (şifreleyerek) kaydederiz
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Prisma kullanarak yeni kullanıcıyı veritabanına ekleriz
    const user = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    res.status(201).json({ message: 'Kullanıcı başarıyla oluşturuldu' });
  } catch (error: any) {
    // Zod doğrulama hatasıysa özel bir şekilde döneriz, aksi takdirde sunucu hatası olarak döneriz
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
    } else {
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
};

// Kullanıcı giriş (login) işlemi
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = authSchema.parse(req.body);

    // Emaile göre veritabanından kullanıcıyı çekeriz
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(400).json({ error: 'Kullanıcı bulunamadı' });
      return;
    }

    // Girilen şifre ile veritabanındaki hash'lenmiş şifreyi karşılaştırırız
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(400).json({ error: 'Geçersiz şifre' });
      return;
    }

    // Şifre doğruysa, oturum yönetimi için JWT (JSON Web Token) üretiriz (geçerlilik süresi 1 gün)
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    );

    // Token ve kullanıcı bilgisini frontend'e geri göndeririz
    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
    } else {
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
};
