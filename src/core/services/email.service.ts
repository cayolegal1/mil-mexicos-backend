import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('EMAIL_HOST'),
      port: this.configService.get<number>('EMAIL_PORT'),
      secure: this.configService.get<boolean>('EMAIL_SECURE'),
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASS'),
      },
    });
  }

  async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: this.configService.get<string>('EMAIL_FROM'),
        to,
        subject,
        html,
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully to ${to}: ${result.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}:`, error);
      return false;
    }
  }

  async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    const subject = 'Welcome to Mil México!';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #2c3e50;">¡Bienvenido a Mil México, ${name}!</h1>
        <p>Gracias por unirte a nuestra comunidad de viajeros. Estás a punto de embarcarte en una aventura increíble explorando los rincones más hermosos de México.</p>
        
        <h2 style="color: #e74c3c;">¿Qué puedes hacer ahora?</h2>
        <ul>
          <li>Explora los Pueblos Mágicos de México</li>
          <li>Completa desafíos y gana XP</li>
          <li>Conecta con otros viajeros</li>
          <li>Gana badges y sube de nivel</li>
        </ul>
        
        <p>¡Tu aventura de 7 días gratis ya comenzó! Aprovecha al máximo tu experiencia.</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${this.configService.get<string>('frontendUrl')}" 
             style="background-color: #e74c3c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
            Comenzar Aventura
          </a>
        </div>
        
        <p style="color: #7f8c8d; font-size: 12px;">
          Si tienes alguna pregunta, no dudes en contactarnos.
        </p>
      </div>
    `;

    return this.sendEmail(email, subject, html);
  }

  async sendBadgeEarnedEmail(
    email: string,
    name: string,
    badgeName: string,
  ): Promise<boolean> {
    const subject = '¡Felicidades! Has ganado una nueva insignia';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #f39c12;">¡Felicidades, ${name}!</h1>
        <p>Has ganado una nueva insignia: <strong>${badgeName}</strong></p>
        
        <div style="text-align: center; margin: 30px 0;">
          <div style="background-color: #f39c12; color: white; padding: 20px; border-radius: 10px; display: inline-block;">
            <h2 style="margin: 0;">🏆 ${badgeName}</h2>
          </div>
        </div>
        
        <p>¡Sigue explorando y ganando más insignias!</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${this.configService.get<string>('frontendUrl')}/badges" 
             style="background-color: #e74c3c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
            Ver Mis Insignias
          </a>
        </div>
      </div>
    `;

    return this.sendEmail(email, subject, html);
  }

  async sendChallengeCompletedEmail(
    email: string,
    name: string,
    challengeName: string,
    xpEarned: number,
  ): Promise<boolean> {
    const subject = '¡Desafío completado!';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #27ae60;">¡Excelente trabajo, ${name}!</h1>
        <p>Has completado el desafío: <strong>${challengeName}</strong></p>
        
        <div style="text-align: center; margin: 30px 0;">
          <div style="background-color: #27ae60; color: white; padding: 20px; border-radius: 10px; display: inline-block;">
            <h2 style="margin: 0;">+${xpEarned} XP</h2>
            <p style="margin: 5px 0 0 0;">¡Puntos ganados!</p>
          </div>
        </div>
        
        <p>¡Sigue explorando y completando más desafíos!</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${this.configService.get<string>('frontendUrl')}/challenges" 
             style="background-color: #e74c3c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
            Ver Más Desafíos
          </a>
        </div>
      </div>
    `;

    return this.sendEmail(email, subject, html);
  }

  async sendNewFollowerEmail(
    email: string,
    name: string,
    followerName: string,
  ): Promise<boolean> {
    const subject = '¡Tienes un nuevo seguidor!';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #3498db;">¡Hola ${name}!</h1>
        <p><strong>${followerName}</strong> ha comenzado a seguirte en Mil México.</p>
        
        <p>¡Conecta con tu nueva comunidad de viajeros!</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${this.configService.get<string>('frontendUrl')}/profile" 
             style="background-color: #e74c3c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
            Ver Mi Perfil
          </a>
        </div>
      </div>
    `;

    return this.sendEmail(email, subject, html);
  }
}
