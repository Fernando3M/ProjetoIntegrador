import { Router } from "express";
import conexao from "../config/conexao.js";

const router = Router();

/*
  GET /api/usuarios
  Lista os usuários sem mostrar as senhas.
*/
router.get("/", async (req, res) => {
  try {
    const sql = `
      SELECT id_usuario, nome, email, telefone, data_cadastro
      FROM usuario
    `;

    const [usuarios] = await conexao.query(sql);

    return res.status(200).json(usuarios);
  } catch (erro) {
    console.error("Erro ao buscar usuários:", erro);

    return res.status(500).json({
      mensagem: "Erro ao buscar usuários"
    });
  }
});

/*
  POST /api/usuarios/cadastrar
  Cadastra um usuário.
*/
router.post("/cadastrar", async (req, res) => {
  const { nome, email, senha, telefone } = req.body;

  if (!nome || !email || !senha || !telefone) {
    return res.status(400).json({
      mensagem: "Nome, e-mail, senha e telefone são obrigatórios"
    });
  }

  try {
    const sql = `
      INSERT INTO usuario (nome, email, senha, telefone)
      VALUES (?, ?, ?, ?)
    `;

    const [resultado] = await conexao.query(sql, [
      nome,
      email,
      senha,
      telefone
    ]);

    return res.status(201).json({
      mensagem: "Usuário cadastrado com sucesso",
      usuario: {
        id: resultado.insertId,
        nome,
        email,
        telefone
      }
    });
  } catch (erro) {
    console.error("Erro ao cadastrar usuário:", erro);

    if (erro.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado"
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao cadastrar o usuário"
    });
  }
});

/*
  POST /api/usuarios/login
  Verifica o e-mail e a senha.
*/
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({
      mensagem: "E-mail e senha são obrigatórios"
    });
  }

  try {
    const sql = `
      SELECT id_usuario, nome, email, telefone
      FROM usuario
      WHERE email = ? AND senha = ?
    `;

    const [usuarios] = await conexao.query(sql, [
      email,
      senha
    ]);

    if (usuarios.length === 0) {
      return res.status(401).json({
        mensagem: "E-mail ou senha inválidos"
      });
    }

    return res.status(200).json({
      mensagem: "Login realizado com sucesso",
      usuario: usuarios[0]
    });
  } catch (erro) {
    console.error("Erro ao realizar login:", erro);

    return res.status(500).json({
      mensagem: "Erro ao realizar login"
    });
  }
});

/*
  PUT /api/usuarios/:id
  Atualiza um usuário.
*/
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { nome, email, senha, telefone } = req.body;

  if (!nome || !email || !senha || !telefone) {
    return res.status(400).json({
      mensagem: "Nome, e-mail, senha e telefone são obrigatórios"
    });
  }

  try {
    const sql = `
      UPDATE usuario
      SET nome = ?, email = ?, senha = ?, telefone = ?
      WHERE id_usuario = ?
    `;

    const [resultado] = await conexao.query(sql, [
      nome,
      email,
      senha,
      telefone,
      id
    ]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Usuário inexistente"
      });
    }

    return res.status(200).json({
      mensagem: "Usuário atualizado com sucesso"
    });
  } catch (erro) {
    console.error("Erro ao atualizar usuário:", erro);

    if (erro.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado"
      });
    }

    return res.status(500).json({
      mensagem: "Erro ao atualizar o usuário"
    });
  }
});

/*
  DELETE /api/usuarios/:id
  Exclui um usuário.
*/
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const sql = `
      DELETE FROM usuario
      WHERE id_usuario = ?
    `;

    const [resultado] = await conexao.query(sql, [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: "Usuário inexistente"
      });
    }

    return res.status(200).json({
      mensagem: "Usuário excluído com sucesso"
    });
  } catch (erro) {
    console.error("Erro ao excluir usuário:", erro);

    if (erro.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(409).json({
        mensagem:
          "O usuário não pode ser excluído porque possui dados relacionados"
      });
    }

    return res.status(500).json({
      mensagem: "Não foi possível excluir o usuário"
    });
  }
});

export default router;