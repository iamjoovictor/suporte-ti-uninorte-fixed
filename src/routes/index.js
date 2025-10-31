const { Router } = require('express');
const Auth = require('../controllers/AuthController');
const Ticket = require('../controllers/TicketController');
const Users = require('../controllers/UsersController');
const { ensureAuth, ensureAdmin } = require('../middlewares/auth');

const routes = Router();

routes.get('/', (req, res) => res.redirect('/dashboard'));

routes.get('/login', Auth.loginForm);
routes.post('/login', Auth.login);
routes.get('/logout', Auth.logout);

routes.get('/dashboard', ensureAuth, Ticket.dashboard);

routes.get('/tickets', ensureAuth, Ticket.list);
routes.get('/tickets/new', ensureAuth, Ticket.newForm);
routes.post('/tickets', ensureAuth, Ticket.create);
routes.get('/tickets/:id/edit', ensureAuth, Ticket.editForm);
routes.post('/tickets/:id/edit', ensureAuth, Ticket.update);
routes.get('/tickets/:id', ensureAuth, Ticket.show);
routes.post('/tickets/:id/status', ensureAuth, ensureAdmin, Ticket.updateStatus);
// Comments on tickets
routes.post('/tickets/:id/comments', ensureAuth, Ticket.addComment);

// Cadastro e listagem de usuários (restrito a administradores)
routes.get('/users', ensureAuth, ensureAdmin, Users.list);
routes.get('/users/new', ensureAuth, ensureAdmin, Users.newForm);
routes.post('/users/new', ensureAuth, ensureAdmin, Users.create);
routes.get('/users/:id/edit', ensureAuth, ensureAdmin, Users.editForm);
routes.post('/users/:id/edit', ensureAuth, ensureAdmin, Users.update);

module.exports = routes;
