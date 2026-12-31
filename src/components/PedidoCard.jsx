import './Pedido.css'

// Recebe um grupo de pedidos de um cliente (pedido), a função para mudar para "em confecção" e a função que dispara ao entregar
export default function PedidoCard({ pedido, onEmConfeccao, onConcluir }) {

    const total = pedido.itens.reduce(
        // soma o preço de todos os itens daquele cliente; se algum preço vier inválido, trata como 0
        (acc, item) => acc + (Number(item.preco) || 0),
        0
    );

    return (
        <article className="pedido-card">
            <div className="pedido-card__body">
                {/* nome do cliente */}
                <h5 className="pedido-card__cliente">{pedido.clienteNome}</h5>

                {/* lista do pedido */}
                <ul className="pedido-card__itens">
                    {pedido.itens.map((item, index) => (
                        <li key={`${item.id ?? "item"}-${index}`}>{item.nome}</li>
                    ))}
                </ul>

                {/* total */}
                <div className="pedido-card__footer">
                    <strong className="pedido-card__total">Total: {total.toFixed(2)} €</strong>

                    {/* Botão para marcar como "em confecção": só aparece se o Cozinha.jsx passar onEmConfeccao */}
                    {onEmConfeccao && (
                        <button
                            type="button"
                            className="pedido-card__btn"
                            onClick={() => onEmConfeccao(pedido.clienteNome)}
                        >
                            Em confecção
                        </button>
                    )}

                    {/* Botão de entregar: só aparece se o Cozinha.jsx passar onConcluir */}
                    {onConcluir && (
                        <button
                            type="button"
                            className="pedido-card__btn"
                            onClick={() => onConcluir(pedido.clienteNome)}
                        >
                            Entregar
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}