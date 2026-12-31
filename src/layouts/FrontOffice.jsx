import { Outlet } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"


//elementos a expandir para todas as rotas
export default function FrontOffice() {
    return (
        <>
            <Navbar/>

            {/* <p>conteudo</p> */}
            <Outlet />

            <p>Todos os direitos reservados a Restaurante React® 2027</p>
        </>
    )
}