import { useNavigate } from "react-router-dom";
import { useAuth } from '../../contexts/AuthContext';
import "./Login.css";

export default function LoginPage() {
    const navigate = useNavigate();
    const { login } = useAuth();

    async function handleSubmit(event) {
        event.preventDefault();

        const formData = new FormData(event.target);
        const { email, password } = Object.fromEntries(formData.entries());

        const success = await login({ email, password });

        if (success) {
            const savedUser = JSON.parse(localStorage.getItem("user") || "null");

            if (savedUser?.role === "consumidor") {
                navigate("/clientes");
            } else if (savedUser?.role === "cozinha") {
                navigate("/cozinha");
            } else if (savedUser?.role === "gestor") {
                navigate("/gestor");
            } else {
                navigate("/");
            }
        } else {
            alert("User com dados inválidos!");
        }


    }
    return (
        <div >
            <form className="login-card mx-auto my-4 p-4 p-sm-5"  onSubmit={handleSubmit}>
                <input type="email" name="email" placeholder="Email" required />
                <input type="password" name="password" placeholder="Password" required />
                <button type="submit" className="btn btn-primary">Entrar</button>
            </form>
        </div>
    );
}