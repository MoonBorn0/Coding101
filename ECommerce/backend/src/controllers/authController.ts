import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db';
import { z } from 'zod';

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().optional(),
  role: z.enum(['ADMIN', 'CUSTOMER']).optional(),
});

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, role } = authSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ error: 'Kullanıcı zaten mevcut' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Varsayılan rol CUSTOMER, ancak endpoint'ten gönderilirse ADMIN de oluşturulabilir.
    // Gerçek bir senaryoda ADMIN oluşturma işlemi korumalı olmalıdır.
    const userRole = role || 'CUSTOMER';

    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, role: userRole },
    });

    res.status(201).json({ message: 'Kullanıcı başarıyla oluşturuldu' });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
    } else {
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = authSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      res.status(400).json({ error: 'Kullanıcı bulunamadı' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(400).json({ error: 'Geçersiz şifre' });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1d' }
    );

    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors });
    } else {
      res.status(500).json({ error: 'Sunucu hatası' });
    }
  }
};
