const express = require('express');
const mongoose = require('mongoose');
const Produto = require('../model/Produto');

const router = express.Router();

const idInvalido = (id) => !mongoose.isValidObjectId(id);

function tratarErro(err, res) {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ erro: Object.values(err.errors).map((e) => e.message) });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ erro: `Valor inválido para o campo ${err.path}` });
  }
  console.error(err);
  return res.status(500).json({ erro: 'Erro interno do servidor' });
}

// CREATE - POST /produtos
router.post('/', async (req, res) => {
  try {
    const { nome, descricao, preco, imagem, disponivel } = req.body;
    const produto = await Produto.create({ nome, descricao, preco, imagem, disponivel });
    res.status(201).json(produto);
  } catch (err) {
    tratarErro(err, res);
  }
});

// READ (todos) - GET /produtos  (filtro opcional: ?nome=pão)
router.get('/', async (req, res) => {
  try {
    const filtro = {};
    if (req.query.nome) {
      const texto = String(req.query.nome).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filtro.nome = new RegExp(texto, 'i');
    }
    const produtos = await Produto.find(filtro).sort({ createdAt: -1 });
    res.json(produtos);
  } catch (err) {
    tratarErro(err, res);
  }
});

// READ (um) - GET /produtos/:id
router.get('/:id', async (req, res) => {
  try {
    if (idInvalido(req.params.id)) return res.status(400).json({ erro: 'ID inválido' });
    const produto = await Produto.findById(req.params.id);
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
    res.json(produto);
  } catch (err) {
    tratarErro(err, res);
  }
});

// UPDATE - PUT /produtos/:id
router.put('/:id', async (req, res) => {
  try {
    if (idInvalido(req.params.id)) return res.status(400).json({ erro: 'ID inválido' });
    const { nome, descricao, preco, imagem, disponivel } = req.body;
    const produto = await Produto.findByIdAndUpdate(
      req.params.id,
      { nome, descricao, preco, imagem, disponivel },
      { new: true, runValidators: true, omitUndefined: true }
    );
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
    res.json(produto);
  } catch (err) {
    tratarErro(err, res);
  }
});

// DELETE - DELETE /produtos/:id
router.delete('/:id', async (req, res) => {
  try {
    if (idInvalido(req.params.id)) return res.status(400).json({ erro: 'ID inválido' });
    const produto = await Produto.findByIdAndDelete(req.params.id);
    if (!produto) return res.status(404).json({ erro: 'Produto não encontrado' });
    res.json({ mensagem: 'Produto removido com sucesso', produto });
  } catch (err) {
    tratarErro(err, res);
  }
});

module.exports = router;
