import { useEffect, useState } from "react";
import PedidoCard from "../components/PedidoCard";
import { entregarUserOrders } from "../http";
import '../components/Pedido.css';

export default function Cozinha() {
    //guarda todos os pedidos ativos vindos da api (pendentes e em confecção)
    const [pedidosBrutos, setPedidosBrutos] = useState([]);

    useEffect(() => {
        fetch("http://localhost:3000/user-order")
            .then((res) => res.json())
            .then((data) => {
                setPedidosBrutos(Array.isArray(data) ? data : data.orders ?? []);
            })
            .catch((err) => console.warn(err.message));
    }, []);

    //fica só com os pedidos ativos na cozinha (pendentes ou em confecção)
    const pedidosAtivos = pedidosBrutos.filter((item) => {
        const estadoAtual = item.status ?? "pendente";
        return estadoAtual === "pendente" || estadoAtual === "em confecção";
    });

    //cria um objeto para agrupar os pratos pelo nome do cliente
    const gruposPorCliente = {};
    for (const item of pedidosAtivos) {
        //chave(keys)
        const nome = item.clienteNome ?? "Consumidor";
        //criar um array
        if (!gruposPorCliente[nome]) {
            gruposPorCliente[nome] = [];
        }
        //coloca o prato dentro do array
        gruposPorCliente[nome].push(item);
    }

    //cria um array com apenas os nomes(keys)
    const nomesClientes = Object.keys(gruposPorCliente);

    //muda o estado dos pedidos ativos do cliente para "em confecção" na api
    function handleEmConfeccaoCliente(clienteNome) {
        fetch("http://localhost:3000/user-order/status", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ clienteNome, status: "em confecção" }),
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Não foi possível atualizar para em confecção.");
                }
                return res.json();
            })
            .then((data) => {
                //atualiza a fila ativa com os pedidos retornados pela api
                setPedidosBrutos(Array.isArray(data?.orders) ? data.orders : []);
            })
            .catch((err) => {
                console.warn(err.message);
                //fallback local caso o backend não responda
                setPedidosBrutos((anterior) =>
                    anterior.map((item) => {
                        const mesmoCliente = (item.clienteNome ?? "Consumidor") === clienteNome;
                        const estadoAtual = item.status ?? "pendente";
                        if (
                            mesmoCliente &&
                            (estadoAtual === "pendente" || estadoAtual === "em confecção")
                        ) {
                            return { ...item, status: "em confecção" };
                        }
                        return item;
                    })
                );
            });
    }

    //quando clicar em entregar move os pedidos para historico na api
    function handleEntregarCliente(clienteNome) {
        entregarUserOrders(clienteNome)
            .then((data) => {
                //atualiza a fila ativa com os pedidos restantes devolvidos pela api
                setPedidosBrutos(Array.isArray(data?.orders) ? data.orders : []);
            })
            .catch((err) => {
                console.warn(err.message);
                //fallback
                setPedidosBrutos((anterior) =>
                    anterior.filter((item) => {
                        const mesmoCliente = (item.clienteNome ?? "Consumidor") === clienteNome;
                        const estadoAtual = item.status ?? "pendente";
                        return !(
                            mesmoCliente &&
                            (estadoAtual === "pendente" || estadoAtual === "em confecção")
                        );
                    })
                );
            });
    }

    return (
        <div className="container mt-3">
            <h6>Pedidos na cozinha</h6>

            {nomesClientes.length === 0 ? (
                <p>Não há pedidos pendentes.</p>
            ) : (
                <div className="cozinha-grid">
                    {nomesClientes.map((nome) => (
                        <PedidoCard
                            key={nome}
                            pedido={{ clienteNome: nome, itens: gruposPorCliente[nome] }}
                            onEmConfeccao={handleEmConfeccaoCliente}
                            onConcluir={handleEntregarCliente}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}