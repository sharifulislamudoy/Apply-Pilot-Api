import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendWelcomeEmail(to: string, type: 'new' | 'existing') {
    const subject = type === 'new' ? 'Welcome to Our App!' : 'Welcome Back!';
    const html =
      type === 'new'
        ? `<h2>Hello!</h2><p>Thank you for creating an account. We're glad to have you.</p>`
        : `<h2>Welcome back!</h2><p>Great to see you again.</p>`;

    await this.transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      html,
    });
  }
}