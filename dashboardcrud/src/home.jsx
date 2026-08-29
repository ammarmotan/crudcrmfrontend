import { useState, useEffect, useRef } from "react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import home from './home.module.css';
import Sidebar from './Components/sidebar';
import Table from './Components/table'

export default function Home() {
    const [users, setUsers] = useState([]);
    const [Name, setName] = useState("");
    const [Email, setEmail] = useState("");
    const [Role, setRole] = useState("");
    const [Password, setPassword] = useState("");
    const [editId, setEditId] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [filterRole, setFilterRole] = useState("All");
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [newNotification, setNewNotification] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);


    const [showInstruction, setShowInstruction] = useState(true);
    const [instructionStep, setInstructionStep] = useState(0);

    useEffect(() => {
        const saved = localStorage.getItem("theme") || "system";
        let effective = saved;
        if (saved === "system") {
            effective = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        }
        document.documentElement.setAttribute("data-theme", effective);
    }, []);

    const usersPerPage = 5;
    const audioRef = useRef(null);


    useEffect(() => {
        const unlockSound = () => {
            if (audioRef.current) {
                audioRef.current.volume = 1;
                audioRef.current.play().then(() => {
                    audioRef.current.pause();
                    audioRef.current.currentTime = 0;
                }).catch(() => { });
            }
            document.removeEventListener("click", unlockSound);
        };
        document.addEventListener("click", unlockSound);
    }, []);

    const submit = async (e) => {
        e.preventDefault();
        let url = "";
        let method = "";

        if (editId) {
            url = `http://localhost:5000/api/edit_user/${editId}`;
            method = "PUT";
        } else {
            url = 'http://localhost:5000/api/add_users';
            method = "POST";
        }

        const res = await fetch(url, {
            method: method,
            headers: { "Content-Type": "Application/json" },
            body: JSON.stringify({ Name, Email, Role, Password }),
        });

        await res.json();
        getdata();

        if (!editId) {
            const message = `${Name} has joined the Office Portal as a ${Role}`;
            const newNote = {
                id: Date.now(),
                message,
                time: new Date().toLocaleTimeString(),
                read: false,
            };

            setNotifications((prev) => [newNote, ...prev]);
            setNewNotification(true);
            setUnreadCount(prev => prev + 1);

            if (audioRef.current) {
                audioRef.current.volume = 1;
                const playPromise = audioRef.current.play();
                if (playPromise !== undefined) {
                    playPromise.catch(() => { });
                }
            }
        }

        handleCloseModal();
        setEditId(null);
        setName("");
        setEmail("");
        setRole("");
        setPassword("");
    };

    const getdata = async () => {
        await fetch('http://localhost:5000/api/users_data')
            .then((response) => response.json())
            .then((data) => {
                setUsers(data);
            })
            .catch((err) => console.error("Fetch error:", err));
    };

    const deletedata = async (id) => {
        const res = await fetch(`http://localhost:5000/api/delete_user/${id}`, {
            method: "DELETE",
        });
        if (res.ok) {
            alert("User Deleted");
            getdata();
        } else {
            alert("Error Deleting User");
        }
    };

    const handleOpenModal = () => setShowModal(true);
    const handleCloseModal = () => {
        setShowModal(false);
        setEditId(null);
        setName("");
        setEmail("");
        setRole("");
        setPassword("");
    };

    const handleEdit = (user) => {
        setEditId(user._id);
        setName(user.Name);
        setEmail(user.Email);
        setRole(user.Role);
        setPassword(user.Password);
        setShowModal(true);
    };

    const exportToExcel = () => {
        if (users.length === 0) {
            alert("No data to export!");
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(users.map(u => ({
            Name: u.Name,
            Email: u.Email,
            Role: u.Role,
            Password: u.Password,
            ID: u._id
        })));

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        const data = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(data, "UserData.xlsx");
    };

    useEffect(() => {
        getdata();
        handleCloseModal();
    }, []);

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.Name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.Email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.Role?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRole =
            filterRole === "All" ? true : user.Role === filterRole;

        return matchesSearch && matchesRole;
    });

    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);

    const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);
    const nextPage = () => currentPage < totalPages && setCurrentPage(prev => prev + 1);
    const prevPage = () => currentPage > 1 && setCurrentPage(prev => prev - 1);

    const toggleNotifications = () => {
        setShowNotifications(!showNotifications);

        if (!showNotifications) {
            const updatedNotes = notifications.map(n => ({ ...n, read: true }));
            setNotifications(updatedNotes);
            setUnreadCount(0);
            setNewNotification(false);
        }
    };


    const steps = [
        "Welcome to the User Management Dashboard! Here you can manage all users of your system.",
        "The sidebar contains navigation links for Dashboard, All Users, Add User, Analytics, and Settings.",
        "Use the top search bar to quickly find users by name, email, or role.",
        "Click on the bell icon to view notifications for new user joins.",
        "Add new users using the 'Add User' button and export data using 'Export Data'.",
        "Use the table to view, edit, or delete users. Admin users cannot be deleted.",
        "That’s it! Enjoy managing your users efficiently "
    ];

    const nextInstruction = () => {
        if (instructionStep < steps.length - 1) {
            setInstructionStep(prev => prev + 1);
        } else {
            setShowInstruction(false);
        }
    };

    const prevInstruction = () => {
        if (instructionStep > 0) {
            setInstructionStep(prev => prev - 1);
        }
    };

    return (
        <>
                 <audio ref={audioRef} src="/notification_sound.wav" preload="auto"></audio>

            <link
                rel="stylesheet"
                href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
            />

            {/* 🧭 Instruction Modal */}
            {/* {showInstruction && (
                <div className={home.instructionOverlay}>
                    <div className={home.instructionModal}>
                        <h2>Dashboard Guide</h2>
                        <p>{steps[instructionStep]}</p>
                        <div className={home.instructionButtons}>
                            <button onClick={() => setShowInstruction(false)} className={home.skipBtn}>Skip</button>
                            {instructionStep > 0 && (
                                <button onClick={prevInstruction} className={home.backBtn}>Back</button>
                            )}
                            <button onClick={nextInstruction} className={home.nextBtn}>
                                {instructionStep === steps.length - 1 ? "Finish" : "Next"}
                            </button>
                        </div>
                    </div>
                </div>
            )} */}

            {/*  Original Dashboard */}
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
                        <h1>User Management Dashboard</h1>
                        <div className={home.headerActions}>
                            <div className={home.searchContainer}>
                                <div className={home.searchBox}>
                                    <i className="fas fa-search"></i>
                                    <input
                                        type="text"
                                        placeholder="Search users, emails, roles..."
                                        value={searchTerm}
                                        onChange={(e) => {
                                            setSearchTerm(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                    />
                                </div>
                            </div>

                            {/*  Notification Bell */}
                            <div className={home.headerIcons}>
                                <div
                                    className={`${home.iconBtn} ${home.notificationBell}`}
                                    data-count={unreadCount}
                                    onClick={toggleNotifications}
                                >
                                    <i className="fas fa-bell"></i>
                                </div>

                                {/* Notification Dropdown */}
                                {showNotifications && (
                                    <div className={home.notificationDropdown}>
                                        <h4>Notifications</h4>
                                        {notifications.length === 0 ? (
                                            <p>No new notifications</p>
                                        ) : (
                                            notifications.map((note) => (
                                                <div key={note.id} className={home.notificationItem}>
                                                    <i className="fas fa-user-circle"></i>
                                                    <div>
                                                        <p>{note.message}</p>
                                                        <span>{note.time}</span>
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* User Info */}
                            <div className={home.userInfo}>
                                <img src="profile.png" alt="Admin" />
                                <div className={home.userDetails}>
                                    <div className={home.name}>Ammar Motan</div>
                                    <div className={home.role}>Super Administrator</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className={home.quickActions}>
                        <div className={home.actionCard} onClick={handleOpenModal}>
                            <i className="fas fa-user-plus"></i>
                            <h3>Add New User</h3>
                            <p>Add User From Here</p>
                        </div>
                        <div className={home.actionCard} onClick={exportToExcel}>
                            <i className="fas fa-file-export"></i>
                            <h3>Export Data</h3>
                            <p>Export Data in Excel Format</p>
                        </div>

                        {/* Filter */}
                        <div className={home.actionCard}>
                            <i className="fas fa-filter"></i>
                            <h3>Advanced Filter</h3>
                            <p>Filter Data By Role</p>
                            <select
                                value={filterRole}
                                onChange={(e) => {
                                    setFilterRole(e.target.value);
                                    setCurrentPage(1);
                                }}
                            >
                                <option value="All">All Roles</option>
                                <option value="Admin">Admin</option>
                                <option value="Manager">Manager</option>
                                <option value="Employee">Employee</option>
                            </select>
                        </div>

                        <div className={home.actionCard}>
                            <i className="fas fa-users"></i>
                            <h3>Total Users</h3>
                            <p>{users.length}</p>
                        </div>
                    </div>

                    {/* Table */}

                    <Table
                        users={currentUsers}
    currentPage={currentPage}
    totalPages={totalPages}
    prevPage={prevPage}
    nextPage={nextPage}
    handlePageChange={handlePageChange}
    handleEdit={handleEdit}
    deletedata={deletedata}
                    />
                    </div>
                </div>


            {/* Modal */}
            {showModal && (
                <div className={home.modalOverlay}>
                    <div className={home.modal}>
                        <div className={home.modalHeader}>
                            <h2>{editId ? "Edit User" : "Add New User"}</h2>
                            <button onClick={handleCloseModal} className={home.closeBtn}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        <form className={home.modalForm} onSubmit={submit}>
                            <div className={home.formGroup}>
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    value={Name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    placeholder="Enter Full Name"
                                />
                            </div>
                            <div className={home.formGroup}>
                                <label>Email</label>
                                <input
                                    type="email"
                                    value={Email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter Email"
                                />
                            </div>
                            <div className={home.formGroup}>
                                <label>Role</label>
                                <select
                                    value={Role}
                                    onChange={(e) => setRole(e.target.value)}
                                    required
                                >
                                    <option value="">Select Role</option>
                                    <option value="Admin">Admin</option>
                                    <option value="Manager">Manager</option>
                                    <option value="Employee">Employee</option>
                                </select>
                            </div>
                            <div className={home.formGroup}>
                                <label>Password</label>
                                <input
                                    type="password"
                                    value={Password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter Password"
                                />
                            </div>
                            <div className={home.modalActions}>
                                <button type="button" onClick={handleCloseModal} className={home.cancelBtn}>Cancel</button>
                                <button type="submit" className={home.submitBtn}>
                                    {editId ? "Update User" : "Add User"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
