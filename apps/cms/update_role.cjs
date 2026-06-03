const { Pool } = require('pg');
const { parse } = require('pg-connection-string');
const config = parse('postgresql://postgres.ypysgbrnlfxijjyaatov:Prasadmayya_1234@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres?sslmode=require');
config.ssl = { rejectUnauthorized: false };
const pool = new Pool(config);
pool.query("UPDATE users SET role = 'super_admin' WHERE email = 'akshaymayya2@gmail.com'").then(res => {
  console.log('Updated rows:', res.rowCount);
  pool.end();
}).catch(console.error);
