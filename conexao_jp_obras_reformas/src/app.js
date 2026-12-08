import express from "express";

import usuarioRoutes from "./routes/usuarios.routes.js";
import prestadorRoutes from "./routes/prestador.routes.js";
import servicoRoutes from "./routes/servicos.routes.js";
import vagaRoutes from "./routes/vagas.routes.js";
import prestadorServicoRoutes from "./routes/prestadorServico.routes.js";

const app = express();

app.use(express.json());

app.get("/api", (req, res) => {
  return res.json({
    mensagem: "API do JP Obras funcionando"
  });
});

app.use("/api/usuarios", usuarioRoutes);
app.use("/api/prestadores", prestadorRoutes);
app.use("/api/servicos", servicoRoutes);
app.use("/api/vagas", vagaRoutes);
app.use("/api/prestadores-servicos", prestadorServicoRoutes);

app.use((req, res) => {
  return res.status(404).json({
    mensagem: "Rota não encontrada",
    metodo: req.method,
    caminho: req.originalUrl
  });
});

export default app;