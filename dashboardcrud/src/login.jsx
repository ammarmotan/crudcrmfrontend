import login from './login.module.css'
import { useEffect } from "react"
import { useNavigate } from "react-router-dom"
export default function Login() {
        const navigate = useNavigate();

    useEffect(() => {
        const saved = localStorage.getItem("theme") || "system";
        let effective = saved;
        if (saved === "system") {
            effective = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        document.documentElement.setAttribute("data-theme", effective);
    }, []);


    function Home() {
        navigate('/home')
    }
    return (
        <div className={login["login-container"]}>
            <div className={login.logo}>
                <h2>UserManager Pro</h2>
            </div>

            <form>
                <div className={login["form-group"]}>
                    <div className={login["input-group"]}>
                        <div className={login["input-icon"]}>
                            <i className="fas fa-user"></i>
                        </div>
                        <input 
                            type="text" 
                            className={login["form-control"]} 
                            placeholder="Username"
                            value="ammar_portfolio"
                            required 
                        />
                    </div>
                </div>

                <div className={login["form-group"]}>
                    <div className={login["input-group"]}>
                        <div className={login["input-icon"]}>
                            <i className="fas fa-lock"></i>
                        </div>
                        <input 
                            type="password" 
                            className={login["form-control"]} 
                            placeholder="Password" 
                            required 
                            value="ammar123"
                        />
                    </div>
                </div>

                <button type="submit" onClick={Home} className={login["login-btn"]}>
                    Sign In
                </button>

                {/* <div className={login.links}>
                    <a href="/Home">Forgot Password?</a>
                </div> */}
            </form>
        </div>
    )
}
