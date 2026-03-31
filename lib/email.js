import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

export async function sendEventReminder(event) {
  const eventDate = new Date(event.date);
  const formattedDate = eventDate.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER,
    subject: `Recordatorio: ${event.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f4f4;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 8px; padding: 20px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
          <h1 style="color: #1890ff;">Recordatorio de evento</h1>
          <p><strong>Evento:</strong> ${event.title}</p>
          ${event.description ? `<p><strong>Descripción:</strong> ${event.description}</p>` : ''}
          <p><strong>Fecha y hora:</strong> ${formattedDate}</p>
          <p style="margin-top: 20px; color: #666;">Este evento está programado para dentro de 24 horas.</p>
          <hr style="margin: 20px 0;" />
          <p style="font-size: 12px; color: #999;">Syncro - Tu organizador personal</p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error al enviar correo:', error);
    return false;
  }
}