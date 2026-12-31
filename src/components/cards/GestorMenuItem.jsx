import './MenuItem.css'

export default function GestorMenuItem({ title,  menu= [], fallbackText, onSelectMenu }) {

    // console.log(menu)
    return (
        <section className="places-category">
            
            <h2>{title}</h2>
            {(!menu || menu.length === 0) && <p className="fallback-text">{fallbackText}</p>}
            {menu && menu.length > 0 && (
                <ul className="places">
                    {menu.map((m) => (
                        <li key={m.id} className="place-item">
                            <button onClick={() => onSelectMenu?.(m)}>
                                <img src={`http://localhost:3000/${m.imagem}`} alt={m.nome} />
                                <h3>{m.nome} - {Number(m.preco).toFixed(2)}</h3>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}