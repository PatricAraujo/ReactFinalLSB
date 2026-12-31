import { useState } from "react";
import { useNavigate } from "react-router-dom";

// validação simples no padrão da aula: devolve erros por campo
function validate({ nome, descricao, preco, imagemFile }) {
    const errors = {};
    const precoNum = Number(preco);

    if (nome.trim().length < 2) errors.nome = "Informe o nome do prato.";
    if (descricao.trim().length < 5) errors.descricao = "Informe uma descrição.";
    if (!Number.isFinite(precoNum) || precoNum <= 0) errors.preco = "Preço tem de ser maior que 0.";
    if (imagemFile && !imagemFile.type.startsWith("image/")) {
        errors.imagem = "O ficheiro tem de ser uma imagem.";
    }
    return errors;
}

export default function Novo() {
    // navigate pra voltar a pagina do gestor
    const navigate = useNavigate();

    // recolho as informações do campo usando useState
    const [tipo, setTipo] = useState("entradas");
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [preco, setPreco] = useState("");
    const [imagemFile, setImagemFile] = useState(null);
    const [errors, setErrors] = useState({});

    // vou montar um objeto aqui, uso preventDefault pra nao recarregar a pagina
    // pego os dados que guardei no useState e faço um breve tratamento nos dados
    async function handleSubmit(e) {
        e.preventDefault();

        const validationErrors = validate({ nome, descricao, preco, imagemFile });
        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) return;

        // valida o objeto que vamos mandar para o backend
        const novoPrato = {
            categoria: tipo,
            nome: nome.trim(),
            descricao: descricao.trim(),
            preco: Number(preco),
            temImagem: Boolean(imagemFile),
        };

        // primeiro defino uma imagem padrao
        // se houver upload entao substituo pelo caminho gerado pelo multer em uploadData
        // e depois envio esse caminho no post /menu para bater com o menu.json
        try {
            let caminhoImagem = "images-menu/no-photo.png";

            if (imagemFile) {
                const formData = new FormData();
                formData.append("imagem", imagemFile); // confere o nome do campo no upload.single(...)

                const uploadRes = await fetch("http://localhost:3000/upload-menu-image", {
                    method: "POST",
                    body: formData,
                });

                if (!uploadRes.ok) {
                    throw new Error("Erro ao enviar a imagem");
                }

                const uploadData = await uploadRes.json();
                caminhoImagem = uploadData.imagem; // substitui o padrão pelo caminho real que o servidor acabou de criar
            }

            // grava o prato no JSON (categoria fora + resto em newItem)
            const menuRes = await fetch("http://localhost:3000/menu", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    categoria: novoPrato.categoria,
                    nome: novoPrato.nome,
                    descricao: novoPrato.descricao,
                    preco: novoPrato.preco,
                    imagem: caminhoImagem,
                }),
            });

            if (!menuRes.ok) {
                throw new Error("Erro ao guardar o prato");
            }

            // volta para o Gestor depois de concluir
            navigate("/gestor");
        } catch (err) {
            console.error("Falha no submit:", err);
            setErrors((prev) => ({ ...prev, submit: err.message || "Erro ao guardar o prato." }));
        }
    }

    return (
        <div className="container my-4" style={{ maxWidth: "36rem" }} data-bs-theme="light">
            <h2 className="mb-3 text-center text-white">Novo Prato</h2>

            {errors.submit && <div className="alert alert-danger py-2">{errors.submit}</div>}

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3" noValidate>
                <div>
                    <label htmlFor="tipo" className="form-label text-white">Tipo do prato</label>
                    <select
                        id="tipo"
                        className="form-select bg-white text-dark"
                        value={tipo}
                        onChange={(e) => setTipo(e.target.value)}
                    >
                        <option value="entradas" className="bg-white text-dark">Entradas</option>
                        <option value="pratosPrincipais" className="bg-white text-dark">Pratos principais</option>
                        <option value="sobremesas" className="bg-white text-dark">Sobremesas</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="nome" className="form-label text-white">Nome</label>
                    <input
                        id="nome"
                        type="text"
                        className="form-control bg-white text-dark"
                        placeholder="Ex.: Bruschetta al Pomodoro"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        required
                    />
                    {errors.nome && <p className="text-warning small mt-1 mb-0">{errors.nome}</p>}
                </div>

                <div>
                    <label htmlFor="descricao" className="form-label text-white">Descrição</label>
                    <textarea
                        id="descricao"
                        rows={3}
                        className="form-control bg-white text-dark"
                        placeholder="Ingredientes ou breve resumo do prato"
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                        required
                    />
                    {errors.descricao && <p className="text-warning small mt-1 mb-0">{errors.descricao}</p>}
                </div>

                <div>
                    <label htmlFor="preco" className="form-label text-white">Preço (€)</label>
                    <input
                        id="preco"
                        type="number"
                        step="0.01"
                        min="0"
                        className="form-control bg-white text-dark"
                        placeholder="Ex.: 8.50"
                        value={preco}
                        onChange={(e) => setPreco(e.target.value)}
                        required
                    />
                    {errors.preco && <p className="text-warning small mt-1 mb-0">{errors.preco}</p>}
                </div>

                <div>
                    <label htmlFor="imagem" className="form-label text-white">Imagem do prato</label>
                    <input
                        id="imagem"
                        type="file"
                        accept="image/*"
                        className="form-control bg-white text-dark"
                        onChange={(e) => setImagemFile(e.target.files?.[0] ?? null)}
                    />
                    {errors.imagem && <p className="text-warning small mt-1 mb-0">{errors.imagem}</p>}
                </div>

                <div className="d-flex justify-content-end gap-2 mt-2">
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => navigate("/gestor")}
                    >
                        Cancelar
                    </button>
                    <button type="submit" className="btn btn-primary">Guardar</button>
                </div>
            </form>
        </div>
    );
}