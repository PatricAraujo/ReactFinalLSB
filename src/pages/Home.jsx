import { useNavigate } from "react-router-dom";
import ButtonComp from "../components/ButtonComp.jsx";
import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function Home() {
    // navegacao em rotas do react
    const navigate = useNavigate();

    // dados do user vindo do authcontext
    const { user } = useAuth();

    // estado do botao ativo
    const [botaoAtivo, setBotaoAtivo] = useState(false);

    // mostrar os pedidos pendentes ou em confecção do utilizador logado
    const [pedidosPendentes, setPedidosPendentes] = useState([]);

    // carrega o historico de pedidos do utilizador
    const [historicoPedidos, setHistoricoPedidos] = useState([]);

    // indica se os pedidos ainda estão a carregar da api
    const [carregandoPedidos, setCarregandoPedidos] = useState(false);

    // const com o nome do utilizador logado
    const nomeUsuario = user?.name ?? user?.username ?? null;

    // vai fazer uma busca toda vez q o utilizador mudar
    useEffect(() => {
        if (!nomeUsuario) {
            setPedidosPendentes([]);
            setHistoricoPedidos([]);
            setCarregandoPedidos(false);
            return;
        }

        setCarregandoPedidos(true);
        // aguarda receber as duas listas com os resultados juntas na ordem
        Promise.all([
            fetch("http://localhost:3000/user-order").then((resposta) => resposta.json()),
            fetch("http://localhost:3000/user-order-history").then((resposta) => resposta.json()),
        ])
            .then(([dadosPendentes, dadosHistorico]) => {
                // garante os arrays mesmo que a api devolva vazio
                const listaPendentes = Array.isArray(dadosPendentes?.orders)
                    ? dadosPendentes.orders : [];
                const listaHistorico = Array.isArray(dadosHistorico?.history)
                    ? dadosHistorico.history : [];

                // filtra só os pedidos do utilizador que estejam pendentes ou em confecção
                const pendentesFiltrados = listaPendentes.filter((item) => {
                    const mesmoCliente = (item.clienteNome ?? "Consumidor") === nomeUsuario;
                    const estadoAtual = item.status ?? "pendente";
                    return (
                        mesmoCliente &&
                        (estadoAtual === "pendente" || estadoAtual === "em confecção")
                    );
                });

                // filtra só o historico do utilizador logado
                const historicoFiltrado = listaHistorico.filter(
                    (item) => (item.clienteNome ?? "Consumidor") === nomeUsuario
                );

                setPedidosPendentes(pendentesFiltrados);
                setHistoricoPedidos(historicoFiltrado);
            })
            .catch((erro) => console.warn(erro.message))
            .finally(() => setCarregandoPedidos(false));
    }, [nomeUsuario]);

    // manda pra tela de login
    const aoClicarLogin = () => {
        setBotaoAtivo(true);
        navigate("/login");
    };

    // manda pra tela de registar
    const aoClicarRegistar = () => {
        setBotaoAtivo(true);
        navigate("/register");
    };

    // soma o valor total dos pedidos
    const totalPendentes = pedidosPendentes.reduce(
        (acumulador, item) => acumulador + Number(item.preco ?? 0),
        0
    );

    // define a tag do card: se houver pelo menos um item em confecção, mostra esse estado
    const statusCard = pedidosPendentes.some(
        (item) => (item.status ?? "pendente") === "em confecção"
    )
        ? "em confecção"
        : "pendente";

    return (
        <section className="py-4">
            <div className="text-center mb-4">
                <h1 className="fw-bold">Bem-vindo ao Restaurante React</h1>
                <p className="h6 fw-bold mb-3">
                    {nomeUsuario
                        ? `Sessão ativa: ${nomeUsuario}`
                        : "Faça login ou crie uma conta para ver os seus pedidos."}
                </p>
            </div>

            {!nomeUsuario ? (
                /* 1. LOGIN / REGISTRAR (só quando NÃO está logado) */
                <div className="row g-4 justify-content-center mb-5">
                    <div className="col-12 col-md-6">
                        <div className="card h-100 shadow-sm">
                            <div className="card-body d-flex flex-column justify-content-between p-4">
                                <div>
                                    <h2 className="h4 card-title fw-bold">Já é nosso cliente?</h2>
                                    <p className="card-text text-muted">
                                        Se já tem conta criada, entre com os seus dados para aceder à plataforma.
                                    </p>
                                </div>
                                <div className="mt-4 d-grid">
                                    <ButtonComp
                                        functionForClick={aoClicarLogin}
                                        isActive={botaoAtivo}
                                    >
                                        Login
                                    </ButtonComp>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-md-6">
                        <div className="card h-100 shadow-sm">
                            <div className="card-body d-flex flex-column justify-content-between p-4">
                                <div>
                                    <h2 className="h4 card-title fw-bold">Ainda não é cliente?</h2>
                                    <p className="card-text text-muted">
                                        Se não tem conta, registe-se agora em poucos passos para fazer os seus pedidos.
                                    </p>
                                </div>
                                <div className="mt-4 d-grid">
                                    <ButtonComp
                                        functionForClick={aoClicarRegistar}
                                        isActive={botaoAtivo}
                                    >
                                        Registre-se agora
                                    </ButtonComp>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* 2 e 3. PEDIDOS + HISTÓRICO (só quando ESTÁ logado) */
                <>
                    <div className="mb-5">
                        <h2 className="h4 fw-bold mb-3">Pedidos pendentes ou em confecção</h2>

                        {carregandoPedidos ? (
                            <p className="h6 fw-bold mb-3">A carregar pedidos pendentes...</p>
                        ) : pedidosPendentes.length === 0 ? (
                            <h6 className="h6 fw-bold mb-3">Não tem pedidos pendentes no momento. Vá ao menu.</h6>
                        ) : (
                            <div className="row g-3">
                                <div className="col-12 col-md-6 col-lg-4">
                                    <div className="card shadow-sm h-100" style={{ color: "#1f1d1a" }}>
                                        <div className="card-body">
                                            <h3 className="h5 fw-bold mb-3">{nomeUsuario}</h3>
                                            <ul className="list-unstyled mb-3">
                                                {pedidosPendentes.map((item, indice) => (
                                                    <li
                                                        key={`${item.id}-${indice}`}
                                                        className="d-flex justify-content-between border-bottom py-1"
                                                    >
                                                        <span style={{ color: "#1f1d1a" }}>{item.nome}</span>
                                                        <span style={{ color: "#1f1d1a" }}>
                                                            {Number(item.preco ?? 0).toFixed(2)} €
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <div className="d-flex justify-content-between fw-bold">
                                                <span style={{ color: "#1f1d1a" }}>
                                                    Total: {totalPendentes.toFixed(2)} €
                                                </span>
                                                <span
                                                    className={`badge ${
                                                        statusCard === "em confecção"
                                                            ? "bg-info text-dark"
                                                            : "bg-warning text-dark"
                                                    }`}
                                                >
                                                    {statusCard}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div>
                        <h2 className="h4 fw-bold mb-3">Histórico do usuário</h2>

                        {carregandoPedidos ? (
                            <p className="text-muted">A carregar histórico...</p>
                        ) : historicoPedidos.length === 0 ? (
                            <p className="text-muted">Ainda não há pedidos entregues.</p>
                        ) : (
                            <div className="table-responsive shadow-sm">
                                <table className="table table-bordered table-striped align-middle mb-0">
                                    <thead className="table-dark">
                                        <tr>
                                            <th>Nome</th>
                                            <th>Prato</th>
                                            <th>Preço</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {historicoPedidos.map((item, indice) => (
                                            <tr key={`${item.id}-${item.entregueEm ?? indice}`}>
                                                <td>{item.clienteNome ?? nomeUsuario}</td>
                                                <td>{item.nome}</td>
                                                <td>{Number(item.preco ?? 0).toFixed(2)} €</td>
                                                <td>{item.status ?? "entregue"}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </section>
    );
}