import fs from "node:fs/promises";
import bodyParser from "body-parser";
import express from "express";
import multer from "multer";
import path from "path";

const app = express();

app.use(express.static("./images"));
app.use(bodyParser.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, PUT, POST, PATCH, DELETE");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

async function readJsonSafe(filePath, fallback = []) {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

app.get("/places", async (req, res) => {
  const fileContent = await fs.readFile("./data/places.json");
  const placesData = JSON.parse(fileContent);
  res.status(200).json({ places: placesData });
});

app.get("/user-places", async (req, res) => {
  const fileContent = await fs.readFile("./data/user-places.json");
  const places = JSON.parse(fileContent);
  res.status(200).json({ places });
});

app.get("/users", async (req, res) => {
  const fileContent = await fs.readFile("./data/users.json");
  const users = JSON.parse(fileContent);
  res.status(200).json({ users });
});

app.put("/user-places", async (req, res) => {
  const places = req.body.places;
  await fs.writeFile("./data/user-places.json", JSON.stringify(places));
  res.status(200).json({ message: "User places updated!" });
});

//--------------------------------------------------------------------------------//
// rota registo place
app.post("/signup-place", async (req, res) => {
  const fileContent = await fs.readFile("./data/places.json");
  const places = JSON.parse(fileContent);

  const { title, lat, lon } = req.body;

  // encontrar o maxId e depois somar + 1 para gerar o próximo ID
  let maxId = 0;

  for (const place of places) {
    // percorre todos, tira o "p" do id e transforma em número
    const num = Number(String(place.id).replace("p", ""));

    // se for um número válido e maior que maxId, atualiza maxId
    if (!Number.isNaN(num) && num > maxId) {
      maxId = num;
    }
  }

  // fora do loop, volta à lógica pID do JSON
  const nextId = `p${maxId + 1}`;

  const newPlace = {
    id: nextId,
    title,
    image: {
      src: "no-photo.png",
      alt: title || "Sem imagem",
    },
    lat: Number(lat),
    lon: Number(lon),
  };

  places.push(newPlace);

  await fs.writeFile("./data/places.json", JSON.stringify(places, null, 2));
  res.status(201).json({ message: "Place Inserted!", place: newPlace });
});

//--------------------------------------------------------------------------------//

// rota de registo
app.post("/signup", async (req, res) => {
  const fileContent = await fs.readFile("./data/users.json");
  const users = JSON.parse(fileContent);

  const newUser = req.body;
  users.push(newUser);

  await fs.writeFile("./data/users.json", JSON.stringify(users, null, 2));
  res.status(200).json({ message: "User Inserted!" });
});

// rota de login
app.post("/login", async (req, res) => {
  const fileContent = await fs.readFile("./data/users.json");
  const users = JSON.parse(fileContent);

  const email = req.body.email;
  const password = req.body.password;

  const login = users.find((u) => u.email === email && u.password === password);

  if (!login) {
    return res.status(422).json({
      message: "Invalid credentials.",
      errors: { credentials: "Invalid email or password entered." },
    });
  }

  const AuthUser = {
    name: login.name,
    role: login.role,
  };

  res.json(AuthUser);
});



//-------------------------------------------
// RESTAURANT
//-------------------------------------------
async function readJsonArray(filePath) {
  try {
    const content = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

app.get("/menu", async (req, res) => {
  const fileContent = await fs.readFile("./data/menu.json");
  const menuData = JSON.parse(fileContent);
  res.status(200).json({ menu: menuData });
});

app.get("/user-order", async (req, res) => {
  const orders = await readJsonArray("./data/user-order.json");
  res.status(200).json({ orders });
});

app.get("/user-order-history", async (req, res) => {
  const history = await readJsonArray("./data/user-order-history.json");
  res.status(200).json({ history });
});

app.get("/users-restaurant", async (req, res) => {
  const fileContent = await fs.readFile("./data/users-restaurant.json");
  const users = JSON.parse(fileContent);
  res.status(200).json({ users });
});

// Adiciona 1 prato pendente para um cliente (sem apagar outros clientes)
app.post("/user-order/item", async (req, res) => {
  const { clienteNome, item } = req.body;

  if (!clienteNome || !item?.id) {
    return res.status(400).json({ message: "clienteNome e item.id são obrigatórios." });
  }

  const orders = await readJsonArray("./data/user-order.json");
  const jaExiste = orders.some(
    (o) =>
      o.id === item.id &&
      o.clienteNome === clienteNome &&
      ["pendente", "em confecção"].includes(o.status ?? "pendente")
  );

  if (!jaExiste) {
    orders.unshift({
      ...item,
      clienteNome,
      status: "pendente",
    });
    await fs.writeFile("./data/user-order.json", JSON.stringify(orders, null, 2));
  }

  res.status(200).json({ orders });
});

// Atualiza o status dos pedidos ativos de um cliente ("pendente" <-> "em confecção")
app.patch("/user-order/status", async (req, res) => {
  const { clienteNome, itemId, status } = req.body;
  const estadosPermitidos = ["pendente", "em confecção"];

  if (!clienteNome || !estadosPermitidos.includes(status)) {
    return res.status(400).json({
      message: "clienteNome e status válido ('pendente' ou 'em confecção') são obrigatórios.",
    });
  }

  const orders = await readJsonArray("./data/user-order.json");
  let alterou = false;

  const atualizados = orders.map((o) => {
    const mesmoCliente = o.clienteNome === clienteNome;
    const mesmoItem = itemId !== undefined ? o.id === itemId : true;
    const estadoAtivo = estadosPermitidos.includes(o.status ?? "pendente");

    if (mesmoCliente && mesmoItem && estadoAtivo) {
      alterou = true;
      return { ...o, status };
    }
    return o;
  });

  if (!alterou) {
    return res.status(404).json({ message: "Pedido ativo não encontrado para o cliente." });
  }

  await fs.writeFile("./data/user-order.json", JSON.stringify(atualizados, null, 2));
  res.status(200).json({ orders: atualizados });
});

// Remove 1 prato ativo de um cliente (sem apagar outros clientes)
app.delete("/user-order/item", async (req, res) => {
  const { clienteNome, itemId } = req.body;

  if (!clienteNome || itemId === undefined) {
    return res.status(400).json({ message: "clienteNome e itemId são obrigatórios." });
  }

  const orders = await readJsonArray("./data/user-order.json");
  const filtered = orders.filter(
    (o) =>
      !(
        o.clienteNome === clienteNome &&
        o.id === itemId &&
        ["pendente", "em confecção"].includes(o.status ?? "pendente")
      )
  );

  await fs.writeFile("./data/user-order.json", JSON.stringify(filtered, null, 2));
  res.status(200).json({ orders: filtered });
});

// Cozinha marca como entregue: move pendentes ou em confecção para o histórico
app.post("/user-order/entregar", async (req, res) => {
  const { clienteNome } = req.body;

  if (!clienteNome) {
    return res.status(400).json({ message: "clienteNome é obrigatório." });
  }

  const orders = await readJsonArray("./data/user-order.json");
  const history = await readJsonArray("./data/user-order-history.json");
  const estadosAtivos = ["pendente", "em confecção"];

  const paraEntregar = orders
    .filter(
      (o) =>
        o.clienteNome === clienteNome &&
        estadosAtivos.includes(o.status ?? "pendente")
    )
    .map((o) => ({
      ...o,
      status: "entregue",
      entregueEm: new Date().toISOString(),
    }));

  const restantes = orders.filter(
    (o) =>
      !(
        o.clienteNome === clienteNome &&
        estadosAtivos.includes(o.status ?? "pendente")
      )
  );

  const novoHistorico = [...paraEntregar, ...history];

  await fs.writeFile("./data/user-order.json", JSON.stringify(restantes, null, 2));
  await fs.writeFile(
    "./data/user-order-history.json",
    JSON.stringify(novoHistorico, null, 2)
  );

  res.status(200).json({
    orders: restantes,
    history: novoHistorico,
  });
});

// rota de registo (restaurante)
app.post("/signup-restaurant", async (req, res) => {
  const fileContent = await fs.readFile("./data/users-restaurant.json");
  const users = JSON.parse(fileContent);

  const newUser = req.body;
  users.push(newUser);

  await fs.writeFile(
    "./data/users-restaurant.json",
    JSON.stringify(users, null, 2)
  );
  res.status(200).json({ message: "User Inserted!" });
});

// rota de login (restaurante)
app.post("/login-restaurant", async (req, res) => {
  const fileContent = await fs.readFile("./data/users-restaurant.json");
  const users = JSON.parse(fileContent);

  const email = req.body.email;
  const password = req.body.password;

  const login = users.find((u) => u.email === email && u.password === password);

  if (!login) {
    return res.status(422).json({
      message: "Invalid credentials.",
      errors: { credentials: "Invalid email or password entered." },
    });
  }

  const AuthUser = {
    name: login.name,
    role: login.role,
  };

  res.json(AuthUser);
});

// rota add menu(restaurante)
app.post("/menu", async (req, res) => {
  const fileContent = await fs.readFile("./data/menu.json", "utf-8");
  const menu = JSON.parse(fileContent);

  const { categoria, ...itemData } = req.body;

  const todosPratos = Object.values(menu).flat();

  let ultimoId = 0;
  todosPratos.forEach((item) => {
    if (item.id > ultimoId) {
      ultimoId = item.id;
    }
  });

  const newItem = {
    id: ultimoId + 1,
    ...itemData,
  };

  menu[categoria].push(newItem);

  await fs.writeFile("./data/menu.json", JSON.stringify(menu, null, 2));
  res.status(201).json({ message: "Menu Item Inserted!", item: newItem });
});

// rota PUT para editar um prato existente no menu pelo ID (atualiza dados e move de categoria se mudar)
app.put("/menu/:id", async (req, res) => {
  const itemId = Number(req.params.id);
  const { categoria, nome, preco, descricao, imagem } = req.body;

  if (Number.isNaN(itemId)) {
    return res.status(400).json({ message: "ID de prato inválido." });
  }

  const fileContent = await fs.readFile("./data/menu.json", "utf-8");
  const menu = JSON.parse(fileContent);

  let itemAtualizado = null;

  for (const catKey of Object.keys(menu)) {
    if (!Array.isArray(menu[catKey])) continue;

    const index = menu[catKey].findIndex((item) => item.id === itemId);
    if (index !== -1) {
      const atual = menu[catKey][index];
      itemAtualizado = {
        ...atual,
        ...(nome !== undefined ? { nome } : {}),
        ...(preco !== undefined ? { preco: Number(preco) } : {}),
        ...(descricao !== undefined ? { descricao } : {}),
        ...(imagem !== undefined ? { imagem } : {}),
      };

      // se a categoria mudou e a nova categoria existe, remove da antiga e coloca na nova
      if (categoria && categoria !== catKey && Array.isArray(menu[categoria])) {
        menu[catKey].splice(index, 1);
        menu[categoria].push(itemAtualizado);
      } else {
        menu[catKey][index] = itemAtualizado;
      }
      break;
    }
  }

  if (!itemAtualizado) {
    return res.status(404).json({ message: "Prato não encontrado no menu." });
  }

  await fs.writeFile("./data/menu.json", JSON.stringify(menu, null, 2));
  res.status(200).json({ message: "Menu Item Updated!", item: itemAtualizado });
});

//multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./images/images-menu");
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-");
    cb(null, `${Date.now()}-${base}${ext}`);
  },
});

//multer
const upload = multer({ storage });

app.post("/upload-menu-image", upload.single("imagem"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "Nenhuma imagem enviada." });
  }
  res.status(200).json({ imagem: `images-menu/${req.file.filename}` });
});

// 404
app.use((req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }
  res.status(404).json({ message: "404 - Not Found" });
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000/menu");
});