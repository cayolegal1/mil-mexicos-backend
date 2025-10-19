import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import mailgun from 'mailgun-js';

@Injectable()
export class MailService {
  private mg: mailgun.Mailgun;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('MAILGUN_API_KEY') || 'abc';
    const domain =
      this.configService.get<string>('MAILGUN_DOMAIN') || 'example.com';

    if (!apiKey || !domain) {
      throw new Error('MAILGUN_API_KEY and MAILGUN_DOMAIN must be configured');
    }

    this.mg = mailgun({
      apiKey,
      domain,
    });
  }

  async sendWelcomeEmail(userEmail: string, userName: string): Promise<void> {
    const data = {
      from: 'MilMéxicos <noreply@milmexicos.com>',
      to: userEmail,
      subject: '¡Bienvenido a MilMéxicos! 🇲🇽',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2E7D32;">¡Bienvenido a MilMéxicos, ${userName}!</h1>
          <p>Estamos emocionados de tenerte en nuestra comunidad de exploradores mexicanos.</p>
          
          <h2>¿Qué puedes hacer ahora?</h2>
          <ul>
            <li>🎯 Completar tu primer reto</li>
            <li>🏆 Ganar tus primeras insignias</li>
            <li>🗺️ Explorar los Pueblos Mágicos</li>
            <li>📸 Compartir tus aventuras</li>
          </ul>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${this.configService.get<string>('FRONTEND_URL')}/app/dashboard" 
               style="background-color: #2E7D32; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Comenzar a Explorar
            </a>
          </div>

          <p>¡Que tengas increíbles aventuras!</p>
          <p>El equipo de MilMéxicos</p>
        </div>
      `,
    };

    try {
      await this.mg.messages().send(data);
    } catch (error) {
      console.error('Error sending welcome email:', error);
    }
  }

  async sendNewChallengeEmail(
    userEmail: string,
    userName: string,
    challengeTitle: string,
    challengeDescription: string,
  ): Promise<void> {
    const data = {
      from: 'MilMéxicos <noreply@milmexicos.com>',
      to: userEmail,
      subject: `🎯 Nuevo Reto Disponible: ${challengeTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2E7D32;">¡Nuevo Reto Disponible!</h1>
          <p>Hola ${userName},</p>
          <p>Tenemos un nuevo reto emocionante para ti:</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h2 style="color: #2E7D32; margin-top: 0;">${challengeTitle}</h2>
            <p>${challengeDescription}</p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${this.configService.get<string>('FRONTEND_URL')}/app/challenges" 
               style="background-color: #2E7D32; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Ver Reto
            </a>
          </div>

          <p>¡No te lo pierdas!</p>
          <p>El equipo de MilMéxicos</p>
        </div>
      `,
    };

    try {
      await this.mg.messages().send(data);
    } catch (error) {
      console.error('Error sending new challenge email:', error);
    }
  }

  async sendBadgeEarnedEmail(
    userEmail: string,
    userName: string,
    badgeName: string,
    badgeDescription: string,
    xpReward: number,
  ): Promise<void> {
    const data = {
      from: 'MilMéxicos <noreply@milmexicos.com>',
      to: userEmail,
      subject: `🏆 ¡Nueva Insignia Desbloqueada: ${badgeName}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2E7D32;">¡Felicidades, ${userName}!</h1>
          <p>Has desbloqueado una nueva insignia:</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
            <h2 style="color: #2E7D32; margin-top: 0;">🏆 ${badgeName}</h2>
            <p>${badgeDescription}</p>
            <p style="font-weight: bold; color: #2E7D32;">+${xpReward} XP</p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${this.configService.get<string>('FRONTEND_URL')}/app/profile" 
               style="background-color: #2E7D32; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Ver Mi Perfil
            </a>
          </div>

          <p>¡Sigue explorando para desbloquear más insignias!</p>
          <p>El equipo de MilMéxicos</p>
        </div>
      `,
    };

    try {
      await this.mg.messages().send(data);
    } catch (error) {
      console.error('Error sending badge earned email:', error);
    }
  }

  async sendSubscriptionActivatedEmail(
    userEmail: string,
    userName: string,
    tier: string,
  ): Promise<void> {
    const data = {
      from: 'MilMéxicos <noreply@milmexicos.com>',
      to: userEmail,
      subject: `✨ ¡Suscripción ${tier} Activada!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2E7D32;">¡Bienvenido a Premium, ${userName}!</h1>
          <p>Tu suscripción ${tier} ha sido activada exitosamente.</p>
          
          <h2>Nuevas características disponibles:</h2>
          <ul>
            ${
              tier === 'Tier 1'
                ? `
              <li>🎯 Acceso a pins locales</li>
              <li>🚫 Experiencia sin anuncios</li>
              <li>⚡ Soporte prioritario</li>
            `
                : `
              <li>🎯 Acceso completo a todos los retos</li>
              <li>📊 Analytics avanzados</li>
              <li>🏆 Insignias premium</li>
              <li>🚀 Acceso temprano a nuevas características</li>
            `
            }
          </ul>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${this.configService.get<string>('FRONTEND_URL')}/app/dashboard" 
               style="background-color: #2E7D32; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Explorar Características Premium
            </a>
          </div>

          <p>¡Disfruta de tu experiencia premium!</p>
          <p>El equipo de MilMéxicos</p>
        </div>
      `,
    };

    try {
      await this.mg.messages().send(data);
    } catch (error) {
      console.error('Error sending subscription activated email:', error);
    }
  }

  async sendPasswordResetEmail(
    userEmail: string,
    userName: string,
    resetToken: string,
  ): Promise<void> {
    const resetUrl = `${this.configService.get<string>('FRONTEND_URL')}/auth/reset-password?token=${resetToken}`;

    const data = {
      from: 'MilMéxicos <noreply@milmexicos.com>',
      to: userEmail,
      subject: '🔐 Restablecer Contraseña - MilMéxicos',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #2E7D32;">Restablecer Contraseña</h1>
          <p>Hola ${userName},</p>
          <p>Recibimos una solicitud para restablecer tu contraseña.</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #2E7D32; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px;">
              Restablecer Contraseña
            </a>
          </div>

          <p>Si no solicitaste este cambio, puedes ignorar este correo.</p>
          <p>Este enlace expirará en 1 hora.</p>
          
          <p>El equipo de MilMéxicos</p>
        </div>
      `,
    };

    try {
      await this.mg.messages().send(data);
    } catch (error) {
      console.error('Error sending password reset email:', error);
    }
  }
}
