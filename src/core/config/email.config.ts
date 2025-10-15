export default () => ({
  host: process.env.EMAIL_HOST || 'smtp.mailgun.org',
  port: parseInt(process.env.EMAIL_PORT || '', 10) || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER || 'alfredo.najerag@gmail.com',
    pass: process.env.EMAIL_PASS || 'PW5x9wRvBBF!fCG',
  },
  from: process.env.EMAIL_FROM || 'noreply@milmexicos.com',
});
