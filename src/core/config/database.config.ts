export default () => ({
  databaseUrl:
    process.env.DATABASE_URL ||
    'postgresql://admin:admin123@localhost:5432/mil_mexicos?schema=public',
  directUrl:
    process.env.DIRECT_URL ||
    'postgresql://admin:admin123@localhost:5432/mil_mexicos?schema=public',
});
