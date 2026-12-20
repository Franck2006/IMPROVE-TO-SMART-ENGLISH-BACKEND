import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailSenderService {
  private transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  async sendEmail(to: string, subject: string, html: string, from?: string) {
    return this.transporter.sendMail({
      from: from ?? process.env.GMAIL_USER,
      to,
      subject,
      html,
    });
  }
}
