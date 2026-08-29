import side from '../home.module.css'
export default function Sidebar(){
    return(
                            <ul className={side.navLinks}>
                                <li className={side.active}>
                                    <a href="#"><i className="fas fa-home"></i> Dashboard</a>
                                </li>
                                <li><a href="/Users"><i className="fas fa-users"></i> All Users</a></li>
                                <li><a href="/Analytics"><i className="fas fa-chart-bar"></i> Analytics</a></li>
                                <li><a href="/Settings"><i className="fas fa-cog"></i> Settings</a></li>
                                <li><a href="/"><i className="fas fa-sign-out-alt"></i> Logout</a></li>
                            </ul>
    )
}