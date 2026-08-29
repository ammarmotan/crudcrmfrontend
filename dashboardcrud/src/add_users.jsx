import home from './home.module.css';
import Sidebar from './Components/sidebar';
export default function Add_Users() {
    return (
        <>
            <link
                rel="stylesheet"
                href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
            />
<div className={home.container}>
                {/* Sidebar */}
                <div className={home.sidebar}>
                    <div className={home.logo}>
                        <h2>UserManager</h2>
                        <p>Enterprise User Management</p>
                    </div>
                    <Sidebar/>
                </div>

                {/* Main Content */}
                <div className={home.mainContent}>
                    <div className={home.header}>
                        <h1>Add Users</h1>
                        <div className={home.headerActions}>




                
                            </div>

                            {/* User Info */}
                            <div className={home.userInfo}>
                                <img src="Professional Pic.jpeg" alt="Admin" />
                                <div className={home.userDetails}>
                                    <div className={home.name}>Ammar Motan</div>
                                    <div className={home.role}>Super Administrator</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    </div>

        </>
    )
}