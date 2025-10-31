require('dotenv').config();
const express = require('express');
const session = require('express-session');
const methodOverride = require('method-override');
const path = require('path');
const bcrypt = require('bcryptjs');
const expressLayouts = require('express-ejs-layouts');

const routes = require('./routes');
const { syncModels, User } = require('./models');

const app = express();

// EJS + Layouts
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout'); // usar views/layout.ejs

// Middlewares
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

app.use(session({
  secret: process.env.SESSION_SECRET || 'devsecret',
  resave: false,
  saveUninitialized: false
}));

// Expor usuário nas views
app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  // expose current path to views so we can mark active nav items
  res.locals.currentPath = req.path;
  next();
});

// Rotas
app.use(routes);

// 404
app.use((req, res) => res.status(404).render('404', { title: 'Não encontrado - Central de Suporte Técnico - UNINORTE' }));

const PORT = process.env.PORT || 3333;

async function bootstrap() {
  await syncModels();

  // Seed admin
  const emailAdmin = 'admin@helpdesk.local';
  const exists = await User.findOne({ where: { email: emailAdmin } });
  if (!exists) {
    const password_hash = bcrypt.hashSync('admin123', 10);
    await User.create({ name: 'Administrador', email: emailAdmin, password_hash, role: 'admin' });
    console.log('Admin criado:', emailAdmin, 'senha: admin123');
  }

  // Try to listen on PORT; if it's in use, try subsequent ports up to +5
  function listenWithRetry(startPort, maxAttempts = 5) {
    let port = Number(startPort) || 3333;
    const lastPort = port + (maxAttempts - 1);

    const tryListen = () => {
      const server = app.listen(port, () => console.log(`Servidor rodando em http://localhost:${port}`));

      server.on('error', (err) => {
        if (err && err.code === 'EADDRINUSE') {
          console.warn(`[WARN] Porta ${port} em uso. Tentando porta ${port + 1}...`);
          port++;
          if (port <= lastPort) {
            setTimeout(tryListen, 200);
          } else {
            console.error('[ERROR] Não foi possível abrir uma porta disponível entre', startPort, 'e', lastPort);
            process.exit(1);
          }
        } else {
          console.error('[SERVER ERROR]', err);
          process.exit(1);
        }
      });
    };

    tryListen();
  }

  listenWithRetry(PORT, 5);
}

process.on('unhandledRejection', (r) => console.error('[unhandledRejection]', r));
process.on('uncaughtException', (e) => console.error('[uncaughtException]', e));

bootstrap().catch((e) => {
  console.error('[BOOTSTRAP FALHOU]', e);
  console.error('O servidor não iniciou. Veja a mensagem acima e salve para o nodemon reiniciar.');
});
