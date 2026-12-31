import { useState } from "react";
import { useNavigate } from "react-router-dom";
import './Login.css';

export default function Register() {
    const [passMatch, setPassMatch] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const navigate = useNavigate();

    async function registUser(event) {
        event.preventDefault();
        setErrorMsg("");

        const formData = new FormData(event.target);
        const password = formData.get("password");
        const passwordConfirmation = formData.get("passwordConfirmation");

        if (password !== passwordConfirmation) {
            setPassMatch(false);
            return;
        }
        setPassMatch(true);

        const user = {
            name: formData.get("name"),
            email: formData.get("email"),
            password,
            termsAndConditions: formData.get("termsAndConditions") === "on",
            role: "consumidor",
        };

        try {
            const response = await fetch("http://localhost:3000/signup-restaurant", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(user),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.message || "Falha no registo");
            }

            navigate("/login", { state: { message: "User adicionado com sucesso!" } });
        } catch (error) {
            console.error(error.message);
            setErrorMsg(error.message);
        }
    }

    return (
        <div className="login-card">
            <h6>Registo de Users</h6>
            <form onSubmit={registUser}>
                <div className="mb-3">
                    <label htmlFor="signupName" className="form-label">
                        Nome
                    </label>
                    <input
                        name="name"
                        type="text"
                        className="form-control"
                        id="signupName"
                        required
                    />
                    <label htmlFor="signupEmail" className="form-label">
                        Email address
                    </label>
                    <input
                        name="email"
                        type="email"
                        className="form-control"
                        id="signupEmail"
                        required
                    />
                </div>
                <div className="mb-3">
                    <label htmlFor="signupPassword" className="form-label">
                        Password
                    </label>
                    <input
                        name="password"
                        type="password"
                        className="form-control"
                        id="signupPassword"
                        required
                    />
                </div>
                <div className="mb-3">
                    <label htmlFor="signupPasswordConfirmation" className="form-label">
                        Confirme a pass:
                    </label>
                    <input
                        name="passwordConfirmation"
                        type="password"
                        className="form-control"
                        id="signupPasswordConfirmation"
                        required
                    />
                </div>
                {!passMatch && (
                    <p className="text-danger text-start">
                        Atenção que as passwords não coincidem
                    </p>
                )}
                {errorMsg && (
                    <p className="text-danger text-start">{errorMsg}</p>
                )}
                <div className="mb-3 form-check">
                    <input
                        required
                        type="checkbox"
                        name="termsAndConditions"
                        className="form-check-input"
                        id="signupTerms"
                    />
                    <label className="form-check-label" htmlFor="signupTerms">
                        Aceito os termos e condições
                    </label>
                </div>
                <button type="submit" className="btn btn-primary">
                    Submit
                </button>
            </form>
        </div>
    );
}