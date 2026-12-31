//manda um item pra apo sem sobrescrever os clientes nem o historico
export async function addUserOrderItem(clienteNome, item) {
    const response = await fetch("http://localhost:3000/user-order/item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clienteNome, item }),
    });

    if (!response.ok) {
        throw new Error("Falha ao adicionar item ao pedido.");
    }
    return response.json();
}

//remove 1 item pendente do pedido do cliente na api mantendo o restante dos pedidos
export async function removeUserOrderItem(clienteNome, itemId) {
    const response = await fetch("http://localhost:3000/user-order/item", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clienteNome, itemId }),
    });

    if (!response.ok) {
        throw new Error("Falha ao remover item do pedido.");
    }
    return response.json();
}

//troca o pedido dos clientes para entregue e move para historico na api
export async function entregarUserOrders(clienteNome) {
    const response = await fetch("http://localhost:3000/user-order/entregar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clienteNome }),
    });

    if (!response.ok) {
        throw new Error("Falha ao marcar pedido como entregue.");
    }
    return response.json();
}