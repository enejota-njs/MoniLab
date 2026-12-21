import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';

export interface SendCodeEmailParams {
  to: string;
  name: string;
  code: string;
  purpose: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET';
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  private readonly fromAddress: string;
  private readonly brevoApiKey: string | undefined;
  private readonly brevoSenderEmail: string | undefined;
  private readonly brevoSenderName: string;

  constructor(private readonly configService: ConfigService) {
    this.brevoApiKey = this.configService.get<string>('BREVO_API_KEY');
    this.brevoSenderEmail =
      this.configService.get<string>('BREVO_SENDER_EMAIL') ??
      this.configService.get<string>('SMTP_USER');
    this.brevoSenderName =
      this.configService.get<string>('BREVO_SENDER_NAME') ?? 'MoniLab UEFS';

    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT') ?? 587);
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');

    this.fromAddress =
      this.configService.get<string>('SMTP_FROM') ??
      user ??
      'MoniLab UEFS <no-reply@monilab.local>';

    if (this.brevoApiKey && this.brevoSenderEmail) {
      this.transporter = null;
      this.logger.log('Envio de e-mail configurado via API HTTPS do Brevo.');
    } else if (host && user && pass) {
      const ignoreTlsErrors =
        this.configService.get<string>('SMTP_IGNORE_TLS_ERRORS') === 'true';

      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
        ...(ignoreTlsErrors ? { tls: { rejectUnauthorized: false } } : {}),
      });
    } else {
      this.transporter = null;
      this.logger.warn(
        'Nenhum provedor de e-mail configurado — os códigos serão exibidos no terminal.',
      );
    }
  }

  async sendCodeEmail({ to, name, code, purpose }: SendCodeEmailParams) {
    const isVerification = purpose === 'EMAIL_VERIFICATION';
    const subject = isVerification
      ? 'MoniLab — Código de verificação de e-mail'
      : 'MoniLab — Código para recuperação de senha';

    const title = isVerification
      ? 'Confirme seu e-mail no MoniLab'
      : 'Recuperação de senha no MoniLab';

    const intro = isVerification
      ? 'Use o código abaixo para confirmar seu cadastro de monitor na UEFS:'
      : 'Recebemos um pedido para redefinir sua senha. Use o código abaixo:';

    const text = `${title}\n\nOlá, ${name}!\n${intro}\n\nCódigo: ${code}\n\nExpira em 15 minutos.`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #F4F1E9; border: 2px solid #1B2038; border-radius: 10px; color: #1B2038;">
        <h2 style="margin-top: 0;">${title}</h2>
        <p>Olá, <strong>${name}</strong>!</p>
        <p>${intro}</p>
        <div style="margin: 24px 0; padding: 16px; text-align: center; background: #F4C10F; border: 2px solid #1B2038; border-radius: 8px; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #4A3B00;">
          ${code}
        </div>
        <p style="font-size: 13px; color: #565C78;">
          Este código expira em <strong>15 minutos</strong>. Se você não solicitou isso, ignore este e-mail.
        </p>
      </div>
    `;

    if (this.brevoApiKey && this.brevoSenderEmail) {
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          'api-key': this.brevoApiKey,
        },
        body: JSON.stringify({
          sender: {
            name: this.brevoSenderName,
            email: this.brevoSenderEmail,
          },
          to: [{ email: to, name }],
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        this.logger.error(`Erro ao enviar e-mail via Brevo: ${errorBody}`);
        throw new Error('Não foi possível enviar o e-mail de verificação.');
      }

      return;
    }

    if (!this.transporter) {
      this.logger.log(`[DEV MAIL] Para: ${to} | ${subject} | CÓDIGO: ${code}`);
      return;
    }

    await this.transporter.sendMail({
      from: this.fromAddress,
      to,
      subject,
      text,
      html,
    });
  }
}