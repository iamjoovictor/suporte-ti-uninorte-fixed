const bcrypt = require('bcryptjs');
const { User } = require('../models');

module.exports = {
  async list(req, res) {
    const users = await User.findAll({ order: [['id','ASC']] });
    res.render('users_list', { title: 'Usuários - Central de Suporte Técnico - UNINORTE', users });
  },

  newForm(req, res) {
    res.render('users_new', { title: 'Novo Usuário - Central de Suporte Técnico - UNINORTE', error: null, success: null });
  },

  async create(req, res) {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.render('users_new', { title: 'Novo Usuário - Central de Suporte Técnico - UNINORTE', error: 'Preencha nome, e-mail e senha', success: null });
    }
    try {
      const exists = await User.findOne({ where: { email } });
  if (exists) return res.render('users_new', { title: 'Novo Usuário - Central de Suporte Técnico - UNINORTE', error: 'E-mail já cadastrado', success: null });
      const password_hash = bcrypt.hashSync(password, 8);
      await User.create({ name, email, password_hash, role: role === 'admin' ? 'admin' : 'comum' });
  res.render('users_new', { title: 'Novo Usuário - Central de Suporte Técnico - UNINORTE', success: 'Usuário criado com sucesso', error: null });
    } catch (err) {
      console.error(err);
      res.render('users_new', { title: 'Novo Usuário - Central de Suporte Técnico - UNINORTE', error: 'Erro ao criar usuário', success: null });
    }
  },

  async editForm(req, res) {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).render('404', { title: 'Não encontrado - Central de Suporte Técnico - UNINORTE' });
    
    res.render('users_edit', { title: `Editar Usuário - Central de Suporte Técnico - UNINORTE`, user, error: null, success: null });
  },

  async update(req, res) {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).render('404', { title: 'Não encontrado - Central de Suporte Técnico - UNINORTE' });

    const { name, email, password, role } = req.body;
    if (!name || !email) {
      return res.render('users_edit', { title: 'Editar Usuário - Central de Suporte Técnico - UNINORTE', user, error: 'Preencha nome e e-mail', success: null });
    }

    try {
      // Verifica se o e-mail já existe em outro usuário
      const exists = await User.findOne({ where: { email } });
      if (exists && exists.id !== user.id) {
        return res.render('users_edit', { title: 'Editar Usuário - Central de Suporte Técnico - UNINORTE', user, error: 'E-mail já cadastrado', success: null });
      }

      user.name = name;
      user.email = email;
      user.role = role === 'admin' ? 'admin' : 'comum';
      
      // Só atualiza a senha se foi fornecida
      if (password && password.trim()) {
        user.password_hash = bcrypt.hashSync(password, 8);
      }

      await user.save();
      res.redirect('/users');
    } catch (err) {
      console.error(err);
      res.render('users_edit', { title: 'Editar Usuário - Central de Suporte Técnico - UNINORTE', user, error: 'Erro ao atualizar usuário', success: null });
    }
  }
};
